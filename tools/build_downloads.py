#!/usr/bin/env python3
"""
Builds editable Word (.docx), print-ready PDF (.pdf), Starter Word Kit (.zip),
and AI Prompt Bundle (.zip) downloads for the District AI Guidelines Starter Kit.

Run from the repository root:
  uv run --with python-docx --with openpyxl python3 tools/build_downloads.py
"""

from __future__ import annotations

import csv
import html
import os
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Inches, Pt, RGBColor
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill

ROOT = Path(__file__).resolve().parent.parent
DOWNLOADS_DIR = ROOT / "downloads"
WORD_DIR = DOWNLOADS_DIR / "word"
PDF_DIR = DOWNLOADS_DIR / "pdf"
EXCEL_DIR = DOWNLOADS_DIR / "excel"

REPO_SLUG = "district-ai-guidelines-kit"
KIT_TITLE = "District AI Guidelines Starter Kit"

CORE_TEMPLATES = [
    ("docs/staff-guidelines.md", "staff-guidelines"),
    ("docs/student-guidelines.md", "student-guidelines"),
    ("docs/family-faq.md", "family-faq"),
    ("docs/policy-adoption-template.md", "policy-adoption-template"),
    ("docs/board-memo-template.md", "board-memo-template"),
    ("docs/scope-and-sequence.md", "scope-and-sequence"),
    ("docs/teacher-classroom-checklist.md", "teacher-classroom-checklist"),
    ("docs/problem-of-practice/template-problem-of-practice.md", "template-problem-of-practice"),
    (
        "docs/problem-of-practice/template-use-case-prioritization.md",
        "template-use-case-prioritization",
    ),
    ("docs/problem-of-practice/template-learning-agenda.md", "template-learning-agenda"),
    ("docs/problem-of-practice/template-pilot-plan.md", "template-pilot-plan"),
]

SAMPLE_DOCS = [
    ("docs/sample-staff-guidelines.md", "sample-staff-guidelines"),
]

PLACEHOLDER_MAP = {
    "{{DISTRICT_NAME}}": "[Your district name]",
    "{{DISTRICT_SHORT_NAME}}": "[Short district name]",
    "{{SCHOOL_YEAR}}": "[School year]",
    "{{EFFECTIVE_DATE}}": "[Effective date]",
    "{{REVIEW_DATE}}": "[Annual review date]",
    "{{CONTACT_EMAIL}}": "[Contact email]",
    "{{PRIVACY_CONTACT_EMAIL}}": "[Privacy contact email]",
    "{{APPROVED_TOOLS_URL}}": "[Approved tools web address]",
    "{{BOARD_NAME}}": "[Board name]",
    "{{BOARD_POLICY_NUMBER}}": "[Policy number]",
    "{{BOARD_MEETING_DATE}}": "[Board meeting date]",
    "{{SUPERINTENDENT_NAME}}": "[Superintendent name]",
    "{{MEMO_AUTHOR_NAME}}": "[Memo author name and title]",
    "{{STUDENT_HANDBOOK_POLICY}}": "[Student handbook policy reference]",
    "{{EMPLOYEE_HANDBOOK_POLICY}}": "[Employee handbook policy reference]",
    "{{PROCUREMENT_CONTACT_EMAIL}}": "[Procurement contact email]",
    "{{BOARD_APPROVAL_THRESHOLD}}": "[Board approval dollar threshold]",
    "{{STATE_NAME}}": "[State name]",
}

BRACKET_PLACEHOLDER_MAP = {
    "[Tool Name]": "[Name of approved AI tool]",
    "[target user]": "[Role, such as 5th grade teacher]",
    "[goal]": "[What you want AI to help with]",
    "[rationale tied to district learning goals]": "[How this supports district learning goals]",
}

EDGE_CANDIDATES = [
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    shutil.which("microsoft-edge") or "",
    shutil.which("msedge") or "",
    shutil.which("google-chrome") or "",
    shutil.which("chromium") or "",
]


def find_browser() -> str:
    for candidate in EDGE_CANDIDATES:
        if candidate and Path(candidate).exists():
            return candidate
    raise RuntimeError(
        "Microsoft Edge (or Chromium) was not found. Install Microsoft Edge to render PDFs."
    )


def sanitize_dashes(text: str) -> str:
    text = re.sub(r"\s+[\u2013\u2014]\s+", ": ", text)
    text = text.replace("\u2014", "-").replace("\u2013", "-")
    return text


def replace_placeholders(text: str) -> str:
    out = sanitize_dashes(text)
    for token, friendly in PLACEHOLDER_MAP.items():
        out = out.replace(token, friendly)
    for token, friendly in BRACKET_PLACEHOLDER_MAP.items():
        out = out.replace(token, friendly)

    def fallback_ph(match: re.Match[str]) -> str:
        raw = match.group(1).lower().replace("_", " ")
        return f"[Your {raw}]"

    out = re.sub(r"\{\{([A-Z0-9_]+)\}\}", fallback_ph, out)
    return out


def strip_markdown_links_for_plain(text: str) -> str:
    def _repl(match: re.Match[str]) -> str:
        label = match.group(1)
        url = match.group(2).strip()
        if url.startswith("http://") or url.startswith("https://"):
            return f"{label} ({url})"
        return label

    return re.sub(r"\[([^\]]+)\]\(([^)]+)\)", _repl, text)


def parse_markdown_blocks(md_text: str) -> list[dict]:
    """Lightweight block parser for Markdown documents (headings, lists, tables, callouts, hr, paragraphs)."""
    lines = md_text.replace("\r\n", "\n").split("\n")
    blocks: list[dict] = []
    i = 0
    n = len(lines)

    while i < n:
        line = lines[i]
        stripped = line.strip()

        if not stripped:
            i += 1
            continue

        # Fenced code block (handle mermaid specially)
        if stripped.startswith("```"):
            lang = stripped[3:].strip().lower()
            code_lines = []
            i += 1
            while i < n and not lines[i].strip().startswith("```"):
                code_lines.append(lines[i])
                i += 1
            if i < n:
                i += 1
            if lang == "mermaid":
                blocks.append(
                    {
                        "type": "callout",
                        "lines": [
                            "**Visual diagram:** An interactive diagram appears here in the online version of this template. See the diagram description below."
                        ],
                    }
                )
            else:
                blocks.append({"type": "code", "text": "\n".join(code_lines)})
            continue

        # Horizontal rule
        if re.match(r"^([-*_])\1{2,}$", stripped):
            blocks.append({"type": "hr"})
            i += 1
            continue

        # Heading
        m_head = re.match(r"^(#{1,4})\s+(.*)$", stripped)
        if m_head:
            blocks.append(
                {
                    "type": "heading",
                    "level": len(m_head.group(1)),
                    "text": m_head.group(2).strip(),
                }
            )
            i += 1
            continue

        # Blockquote / callout
        if stripped.startswith(">"):
            q_lines = []
            while i < n and lines[i].strip().startswith(">"):
                q_lines.append(re.sub(r"^>\s?", "", lines[i].strip()))
                i += 1
            blocks.append({"type": "callout", "lines": q_lines})
            continue

        # Table (header line with | followed by separator line with ---)
        if "|" in stripped and i + 1 < n and re.match(r"^\|?[\s:|-]+\|[\s:|-]*$", lines[i + 1].strip()):
            def split_row(row_str: str) -> list[str]:
                s = row_str.strip()
                if s.startswith("|"):
                    s = s[1:]
                if s.endswith("|"):
                    s = s[:-1]
                return [cell.strip() for cell in re.split(r"(?<!\\)\|", s)]

            headers = split_row(lines[i])
            i += 2
            rows = []
            while i < n and "|" in lines[i].strip() and lines[i].strip():
                row_cells = split_row(lines[i])
                while len(row_cells) < len(headers):
                    row_cells.append("")
                rows.append(row_cells[: len(headers)])
                i += 1
            blocks.append({"type": "table", "headers": headers, "rows": rows})
            continue

        # Unordered or task list
        if re.match(r"^[-*]\s+", stripped):
            items = []
            while i < n:
                cur = lines[i]
                cur_s = cur.strip()
                if not cur_s:
                    break
                m_item = re.match(r"^(\s*)[-*]\s+(.*)$", cur)
                if m_item:
                    indent = len(m_item.group(1))
                    item_txt = m_item.group(2).strip()
                    is_task = False
                    checked = False
                    m_task = re.match(r"^\[([ xX])\]\s+(.*)$", item_txt)
                    if m_task:
                        is_task = True
                        checked = m_task.group(1).lower() == "x"
                        item_txt = m_task.group(2).strip()
                    items.append(
                        {
                            "text": item_txt,
                            "task": is_task,
                            "checked": checked,
                            "level": 1 if indent >= 2 else 0,
                        }
                    )
                    i += 1
                elif cur.startswith("  ") and items:
                    items[-1]["text"] += " " + cur_s
                    i += 1
                else:
                    break
            blocks.append({"type": "ul", "items": items})
            continue

        # Ordered list
        if re.match(r"^\d+\.\s+", stripped):
            items = []
            while i < n:
                cur = lines[i]
                cur_s = cur.strip()
                if not cur_s:
                    break
                m_item = re.match(r"^(\s*)\d+\.\s+(.*)$", cur)
                if m_item:
                    items.append(m_item.group(2).strip())
                    i += 1
                elif cur.startswith("  ") and items:
                    items[-1] += " " + cur_s
                    i += 1
                else:
                    break
            blocks.append({"type": "ol", "items": items})
            continue

        # Paragraph (collect consecutive non-special lines)
        para_lines = []
        while i < n:
            cur_s = lines[i].strip()
            if not cur_s:
                break
            if (
                cur_s.startswith("#")
                or cur_s.startswith(">")
                or cur_s.startswith("```")
                or re.match(r"^([-*_])\1{2,}$", cur_s)
                or re.match(r"^[-*]\s+", cur_s)
                or re.match(r"^\d+\.\s+", cur_s)
            ):
                break
            if "|" in cur_s and i + 1 < n and re.match(r"^\|?[\s:|-]+\|[\s:|-]*$", lines[i + 1].strip()):
                break
            para_lines.append(lines[i].rstrip())
            i += 1

        # Preserve intentional Markdown double-space line breaks as separate lines
        segments: list[str] = []
        buf: list[str] = []
        for pl in para_lines:
            if pl.endswith("  "):
                buf.append(pl.strip())
                segments.append(" ".join(buf))
                buf = []
            else:
                buf.append(pl.strip())
        if buf:
            segments.append(" ".join(buf))
        blocks.append({"type": "paragraph", "lines": segments})

    return blocks


def tokenize_inline(text: str) -> list[tuple[str, str]]:
    """
    Tokenize inline Markdown into typed spans:
      ('blank', '[Your ...]')
      ('bold', '...')
      ('italic', '...')
      ('code', '...')
      ('text', '...')
    Links are flattened cleanly first so standalone Word/PDF documents stay readable.
    """
    cleaned = strip_markdown_links_for_plain(text)
    cleaned = re.sub(r"_{10,}", "______________________________", cleaned)
    cleaned = cleaned.replace("\\|", "|")

    pattern = re.compile(
        r"(\[[^\]]+\]|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)"
    )
    tokens: list[tuple[str, str]] = []
    pos = 0
    for m in pattern.finditer(cleaned):
        if m.start() > pos:
            tokens.append(("text", cleaned[pos : m.start()]))
        tok = m.group(0)
        if tok.startswith("[") and tok.endswith("]"):
            # Treat friendly blanks like [Your ...] or [Contact email] as highlighted blanks
            tokens.append(("blank", tok))
        elif tok.startswith("**") and tok.endswith("**"):
            inner = tok[2:-2]
            # Check for blanks nested inside bold
            for sub_kind, sub_val in _split_blanks(inner, default_kind="bold"):
                tokens.append((sub_kind, sub_val))
        elif tok.startswith("*") and tok.endswith("*"):
            inner = tok[1:-1]
            for sub_kind, sub_val in _split_blanks(inner, default_kind="italic"):
                tokens.append((sub_kind, sub_val))
        elif tok.startswith("`") and tok.endswith("`"):
            tokens.append(("code", tok[1:-1]))
        pos = m.end()
    if pos < len(cleaned):
        tokens.append(("text", cleaned[pos:]))
    return tokens


def _split_blanks(text: str, default_kind: str) -> list[tuple[str, str]]:
    out: list[tuple[str, str]] = []
    pos = 0
    for m in re.finditer(r"\[[^\]]+\]", text):
        if m.start() > pos:
            out.append((default_kind, text[pos : m.start()]))
        out.append(("blank", m.group(0)))
        pos = m.end()
    if pos < len(text):
        out.append((default_kind, text[pos:]))
    return out


# ---------------- DOCX Helpers ----------------

def set_cell_shading(cell, fill_hex: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tc_pr.append(shd)


def set_cell_margins(cell, top=80, bottom=80, left=120, right=120) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = OxmlElement("w:tcMar")
    for side, val in (("top", top), ("bottom", bottom), ("left", left), ("right", right)):
        node = OxmlElement(f"w:{side}")
        node.set(qn("w:w"), str(val))
        node.set(qn("w:type"), "dxa")
        tc_mar.append(node)
    tc_pr.append(tc_mar)


def set_table_borders(table, border_color="CBD5E1") -> None:
    tbl_pr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="6" w:space="0" w:color="{border_color}"/>'
        f'<w:bottom w:val="single" w:sz="6" w:space="0" w:color="{border_color}"/>'
        f'<w:left w:val="single" w:sz="6" w:space="0" w:color="{border_color}"/>'
        f'<w:right w:val="single" w:sz="6" w:space="0" w:color="{border_color}"/>'
        f'<w:insideH w:val="single" w:sz="4" w:space="0" w:color="{border_color}"/>'
        f'<w:insideV w:val="single" w:sz="4" w:space="0" w:color="{border_color}"/>'
        f"</w:tblBorders>"
    )
    tbl_pr.append(borders)


def set_callout_borders(cell, accent_hex="4338CA", border_hex="C7D2FE") -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    borders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="4" w:space="0" w:color="{border_hex}"/>'
        f'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="{border_hex}"/>'
        f'<w:left w:val="single" w:sz="24" w:space="0" w:color="{accent_hex}"/>'
        f'<w:right w:val="single" w:sz="4" w:space="0" w:color="{border_hex}"/>'
        f"</w:tcBorders>"
    )
    tc_pr.append(borders)


def set_row_repeat_header(row) -> None:
    tr_pr = row._tr.get_or_add_trPr()
    tr_pr.append(OxmlElement("w:tblHeader"))


def set_row_cant_split(row) -> None:
    tr_pr = row._tr.get_or_add_trPr()
    tr_pr.append(OxmlElement("w:cantSplit"))


def add_run_shading(run, fill_hex: str) -> None:
    r_pr = run._r.get_or_add_rPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:val="clear" w:color="auto" w:fill="{fill_hex}"/>')
    r_pr.append(shd)


def add_paragraph_bottom_border(paragraph, color_hex="CBD5E1") -> None:
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = parse_xml(
        f'<w:pBdr {nsdecls("w")}>'
        f'<w:bottom w:val="single" w:sz="6" w:space="4" w:color="{color_hex}"/>'
        f"</w:pBdr>"
    )
    p_pr.append(p_bdr)


def append_inline_runs(
    paragraph, text: str, base_size_pt: float = 10.5, base_color: RGBColor = RGBColor(0x1F, 0x29, 0x37), base_bold: bool = False
) -> None:
    for kind, val in tokenize_inline(text):
        run = paragraph.add_run(val)
        run.font.name = "Calibri"
        run.font.size = Pt(base_size_pt)
        if kind == "blank":
            run.bold = True
            run.font.color.rgb = RGBColor(0x92, 0x40, 0x0E)
            add_run_shading(run, "FEF3C7")
        elif kind == "bold":
            run.bold = True
            run.font.color.rgb = base_color
        elif kind == "italic":
            run.italic = True
            run.bold = base_bold
            run.font.color.rgb = base_color
        elif kind == "code":
            run.font.name = "Consolas"
            run.font.size = Pt(max(9.0, base_size_pt - 1.0))
            run.font.color.rgb = RGBColor(0x31, 0x2E, 0x81)
            add_run_shading(run, "F1F5F9")
        else:
            run.bold = base_bold
            run.font.color.rgb = base_color


def build_docx(md_text: str, out_path: Path, is_sample: bool = False) -> None:
    friendly_md = replace_placeholders(md_text)
    blocks = parse_markdown_blocks(friendly_md)

    doc = Document()
    for section in doc.sections:
        section.page_width = Inches(8.5)
        section.page_height = Inches(11.0)
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(0.75)
        section.right_margin = Inches(0.75)

        footer = section.footer
        fp = footer.paragraphs[0]
        fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        frun = fp.add_run(
            f"Adapted from the {KIT_TITLE} (CC BY 4.0) | Editable District Template"
            if not is_sample
            else f"Completed Fictional Sample (Oak Valley USD) | {KIT_TITLE} (CC BY 4.0)"
        )
        frun.font.name = "Calibri"
        frun.font.size = Pt(8.5)
        frun.font.color.rgb = RGBColor(0x64, 0x74, 0x8B)

    normal_style = doc.styles["Normal"]
    normal_style.font.name = "Calibri"
    normal_style.font.size = Pt(10.5)
    normal_style.font.color.rgb = RGBColor(0x1F, 0x29, 0x37)

    # Top instruction note box
    note_tbl = doc.add_table(rows=1, cols=1)
    note_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    note_cell = note_tbl.cell(0, 0)
    note_cell.width = Inches(7.0)
    if is_sample:
        set_cell_shading(note_cell, "FEF3C7")
        set_callout_borders(note_cell, accent_hex="B45309", border_hex="FDE68A")
        np = note_cell.paragraphs[0]
        np.paragraph_format.space_before = Pt(2)
        np.paragraph_format.space_after = Pt(2)
        r1 = np.add_run("Completed Sample (Fictional District): ")
        r1.bold = True
        r1.font.name = "Calibri"
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = RGBColor(0x92, 0x40, 0x0E)
        r2 = np.add_run(
            "This is a filled-in example for Oak Valley Unified School District showing what a finished document looks like. Do not adopt it as-is; use the blank editable Staff Guidelines template for your district."
        )
        r2.font.name = "Calibri"
        r2.font.size = Pt(9.5)
        r2.font.color.rgb = RGBColor(0x1F, 0x29, 0x37)
    else:
        set_cell_shading(note_cell, "EEF2FF")
        set_callout_borders(note_cell, accent_hex="4338CA", border_hex="C7D2FE")
        np = note_cell.paragraphs[0]
        np.paragraph_format.space_before = Pt(2)
        np.paragraph_format.space_after = Pt(2)
        r1 = np.add_run("How to use this editable template: ")
        r1.bold = True
        r1.font.name = "Calibri"
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = RGBColor(0x31, 0x2E, 0x81)
        r2 = np.add_run(
            "Replace every highlighted blank like [Your district name] with your district's information, review with your team and legal counsel, then delete this box and save your final copy. Using Google Docs? Upload this file to Google Drive, right-click it, and choose Open with > Google Docs."
        )
        r2.font.name = "Calibri"
        r2.font.size = Pt(9.5)
        r2.font.color.rgb = RGBColor(0x1F, 0x29, 0x37)
    set_cell_margins(note_cell, top=100, bottom=100, left=140, right=140)

    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_before = Pt(0)
    spacer.paragraph_format.space_after = Pt(4)

    for block in blocks:
        btype = block["type"]

        if btype == "heading":
            lvl = block["level"]
            p = doc.add_paragraph()
            p.paragraph_format.keep_with_next = True
            if lvl == 1:
                p.paragraph_format.space_before = Pt(4)
                p.paragraph_format.space_after = Pt(6)
                append_inline_runs(
                    p, block["text"], base_size_pt=17.5, base_color=RGBColor(0x1E, 0x1B, 0x4B), base_bold=True
                )
            elif lvl == 2:
                p.paragraph_format.space_before = Pt(12)
                p.paragraph_format.space_after = Pt(5)
                add_paragraph_bottom_border(p, "CBD5E1")
                append_inline_runs(
                    p, block["text"], base_size_pt=13.5, base_color=RGBColor(0x31, 0x2E, 0x81), base_bold=True
                )
            elif lvl == 3:
                p.paragraph_format.space_before = Pt(9)
                p.paragraph_format.space_after = Pt(3)
                append_inline_runs(
                    p, block["text"], base_size_pt=11.5, base_color=RGBColor(0x1F, 0x29, 0x37), base_bold=True
                )
            else:
                p.paragraph_format.space_before = Pt(7)
                p.paragraph_format.space_after = Pt(2)
                append_inline_runs(
                    p, block["text"], base_size_pt=10.5, base_color=RGBColor(0x37, 0x41, 0x51), base_bold=True
                )

        elif btype == "paragraph":
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(6)
            p.paragraph_format.line_spacing = 1.18
            for idx, line_txt in enumerate(block["lines"]):
                if idx > 0:
                    p.add_run("\n")
                append_inline_runs(p, line_txt, base_size_pt=10.5)

        elif btype == "ul":
            for item in block["items"]:
                if item["task"]:
                    p = doc.add_paragraph()
                    p.paragraph_format.left_indent = Inches(0.25 + item["level"] * 0.25)
                    p.paragraph_format.first_line_indent = Inches(-0.2)
                    p.paragraph_format.space_before = Pt(1)
                    p.paragraph_format.space_after = Pt(4)
                    box = "\u2611 " if item["checked"] else "\u2610 "
                    brun = p.add_run(box)
                    brun.font.name = "Calibri"
                    brun.font.size = Pt(11)
                    brun.font.color.rgb = RGBColor(0x43, 0x38, 0xCA)
                    append_inline_runs(p, item["text"], base_size_pt=10.5)
                else:
                    style_name = "List Bullet 2" if item["level"] > 0 else "List Bullet"
                    p = doc.add_paragraph(style=style_name)
                    p.paragraph_format.space_before = Pt(1)
                    p.paragraph_format.space_after = Pt(3)
                    p.paragraph_format.line_spacing = 1.15
                    append_inline_runs(p, item["text"], base_size_pt=10.5)

        elif btype == "ol":
            for idx, item_txt in enumerate(block["items"], start=1):
                p = doc.add_paragraph()
                p.paragraph_format.left_indent = Inches(0.28)
                p.paragraph_format.first_line_indent = Inches(-0.22)
                p.paragraph_format.space_before = Pt(1)
                p.paragraph_format.space_after = Pt(4)
                p.paragraph_format.line_spacing = 1.15
                nrun = p.add_run(f"{idx}. ")
                nrun.bold = True
                nrun.font.name = "Calibri"
                nrun.font.size = Pt(10.5)
                nrun.font.color.rgb = RGBColor(0x31, 0x2E, 0x81)
                append_inline_runs(p, item_txt, base_size_pt=10.5)

        elif btype == "callout":
            ctbl = doc.add_table(rows=1, cols=1)
            ctbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            ccell = ctbl.cell(0, 0)
            ccell.width = Inches(7.0)
            set_cell_shading(ccell, "F8FAFC")
            set_callout_borders(ccell, accent_hex="4338CA", border_hex="CBD5E1")
            set_cell_margins(ccell, top=80, bottom=80, left=130, right=120)
            first = True
            for ql in block["lines"]:
                if not ql.strip():
                    continue
                cp = ccell.paragraphs[0] if first else ccell.add_paragraph()
                first = False
                cp.paragraph_format.space_before = Pt(1)
                cp.paragraph_format.space_after = Pt(3)
                cp.paragraph_format.line_spacing = 1.15
                append_inline_runs(cp, ql, base_size_pt=9.8)
            sp = doc.add_paragraph()
            sp.paragraph_format.space_before = Pt(0)
            sp.paragraph_format.space_after = Pt(4)

        elif btype == "table":
            headers = block["headers"]
            rows = block["rows"]
            ncols = len(headers)
            if ncols == 0:
                continue
            tbl = doc.add_table(rows=1 + len(rows), cols=ncols)
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            set_table_borders(tbl, "CBD5E1")
            col_width = Inches(7.0 / ncols)

            # Header row
            hdr_row = tbl.rows[0]
            set_row_repeat_header(hdr_row)
            set_row_cant_split(hdr_row)
            for c_idx, h_txt in enumerate(headers):
                cell = hdr_row.cells[c_idx]
                cell.width = col_width
                set_cell_shading(cell, "EEF2FF")
                set_cell_margins(cell, top=75, bottom=75, left=90, right=90)
                hp = cell.paragraphs[0]
                hp.paragraph_format.space_before = Pt(1)
                hp.paragraph_format.space_after = Pt(1)
                append_inline_runs(
                    hp,
                    h_txt,
                    base_size_pt=9.5 if ncols <= 5 else 8.5,
                    base_color=RGBColor(0x1E, 0x1B, 0x4B),
                    base_bold=True,
                )

            # Body rows
            for r_idx, row_vals in enumerate(rows):
                row = tbl.rows[r_idx + 1]
                set_row_cant_split(row)
                bg = "FAFBFD" if r_idx % 2 == 1 else "FFFFFF"
                for c_idx, val in enumerate(row_vals):
                    cell = row.cells[c_idx]
                    cell.width = col_width
                    if bg != "FFFFFF":
                        set_cell_shading(cell, bg)
                    set_cell_margins(cell, top=65, bottom=65, left=90, right=90)
                    bp = cell.paragraphs[0]
                    bp.paragraph_format.space_before = Pt(1)
                    bp.paragraph_format.space_after = Pt(1)
                    bp.paragraph_format.line_spacing = 1.12
                    if val.strip():
                        append_inline_runs(
                            bp, val, base_size_pt=9.5 if ncols <= 5 else 8.5
                        )
                    else:
                        # Give empty worksheet cells generous writing height
                        er = bp.add_run(" ")
                        er.font.size = Pt(14)

            sp = doc.add_paragraph()
            sp.paragraph_format.space_before = Pt(0)
            sp.paragraph_format.space_after = Pt(5)

        elif btype == "code":
            ctbl = doc.add_table(rows=1, cols=1)
            ctbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            ccell = ctbl.cell(0, 0)
            ccell.width = Inches(7.0)
            set_cell_shading(ccell, "F8FAFC")
            set_callout_borders(ccell, accent_hex="94A3B8", border_hex="CBD5E1")
            set_cell_margins(ccell, top=70, bottom=70, left=100, right=100)
            cp = ccell.paragraphs[0]
            cp.paragraph_format.space_before = Pt(1)
            cp.paragraph_format.space_after = Pt(1)
            crun = cp.add_run(block["text"])
            crun.font.name = "Consolas"
            crun.font.size = Pt(8.8)
            crun.font.color.rgb = RGBColor(0x1F, 0x29, 0x37)

        elif btype == "hr":
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(6)
            add_paragraph_bottom_border(p, "E2E8F0")

    out_path.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(out_path))


# ---------------- HTML -> PDF Helpers ----------------

def render_inline_html(text: str) -> str:
    parts = []
    for kind, val in tokenize_inline(text):
        esc = html.escape(val)
        if kind == "blank":
            parts.append(f'<span class="blank">{esc}</span>')
        elif kind == "bold":
            parts.append(f"<strong>{esc}</strong>")
        elif kind == "italic":
            parts.append(f"<em>{esc}</em>")
        elif kind == "code":
            parts.append(f"<code>{esc}</code>")
        else:
            parts.append(esc)
    return "".join(parts)


def build_pdf_html(md_text: str, is_sample: bool = False) -> str:
    friendly_md = replace_placeholders(md_text)
    blocks = parse_markdown_blocks(friendly_md)
    title_text = KIT_TITLE
    for b in blocks:
        if b["type"] == "heading" and b["level"] == 1:
            title_text = strip_markdown_links_for_plain(b["text"])
            break

    body_parts: list[str] = []
    if is_sample:
        body_parts.append(
            '<div class="top-note top-note--sample">'
            "<strong>Completed Sample (Fictional District):</strong> This is a filled-in example for Oak Valley Unified School District showing what a finished document looks like. Do not adopt it as-is; use the blank editable Staff Guidelines template for your district."
            "</div>"
        )
    else:
        body_parts.append(
            '<div class="top-note">'
            "<strong>How to use this editable template:</strong> Download the Word (.docx) version to edit in Microsoft Word or Google Docs. Replace every highlighted blank like <span class=\"blank\">[Your district name]</span> with your district's information, review with stakeholders and legal counsel, then remove this box before publishing."
            "</div>"
        )

    for block in blocks:
        btype = block["type"]
        if btype == "heading":
            lvl = min(max(block["level"], 1), 4)
            body_parts.append(f"<h{lvl}>{render_inline_html(block['text'])}</h{lvl}>")
        elif btype == "paragraph":
            joined = "<br>\n".join(render_inline_html(l) for l in block["lines"])
            body_parts.append(f"<p>{joined}</p>")
        elif btype == "ul":
            lis = []
            for item in block["items"]:
                if item["task"]:
                    box = "&#9745;" if item["checked"] else "&#9744;"
                    lis.append(
                        f'<li class="task-item"><span class="task-box">{box}</span> {render_inline_html(item["text"])}</li>'
                    )
                else:
                    cls = ' class="sub-item"' if item["level"] > 0 else ""
                    lis.append(f"<li{cls}>{render_inline_html(item['text'])}</li>")
            has_task = any(it["task"] for it in block["items"])
            ul_cls = ' class="task-list"' if has_task else ""
            body_parts.append(f"<ul{ul_cls}>{''.join(lis)}</ul>")
        elif btype == "ol":
            lis = [f"<li>{render_inline_html(it)}</li>" for it in block["items"]]
            body_parts.append(f"<ol>{''.join(lis)}</ol>")
        elif btype == "callout":
            inner = "".join(
                f"<p>{render_inline_html(l)}</p>" for l in block["lines"] if l.strip()
            )
            body_parts.append(f'<div class="callout">{inner}</div>')
        elif btype == "table":
            ths = "".join(f"<th>{render_inline_html(h)}</th>" for h in block["headers"])
            trs = []
            for r in block["rows"]:
                tds = []
                for cell in r:
                    if cell.strip():
                        tds.append(f"<td>{render_inline_html(cell)}</td>")
                    else:
                        tds.append('<td class="empty-cell">&nbsp;</td>')
                trs.append(f"<tr>{''.join(tds)}</tr>")
            wide_cls = ' class="wide-table"' if len(block["headers"]) >= 6 else ""
            body_parts.append(
                f"<table{wide_cls}><thead><tr>{ths}</tr></thead><tbody>{''.join(trs)}</tbody></table>"
            )
        elif btype == "code":
            body_parts.append(f"<pre><code>{html.escape(block['text'])}</code></pre>")
        elif btype == "hr":
            body_parts.append("<hr>")

    footer_text = (
        f"Completed Fictional Sample (Oak Valley USD) | {KIT_TITLE} (CC BY 4.0)"
        if is_sample
        else f"Adapted from the {KIT_TITLE} (CC BY 4.0) | Editable District Template"
    )

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{html.escape(title_text)}</title>
  <style>
    @page {{
      size: letter portrait;
      margin: 0.6in 0.65in 0.65in;
    }}
    * {{
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }}
    body {{
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 10pt;
      line-height: 1.48;
      color: #1F2937;
      margin: 0;
    }}
    .top-note {{
      background: #EEF2FF;
      border: 1px solid #C7D2FE;
      border-left: 4px solid #4338CA;
      border-radius: 5px;
      padding: 8px 12px;
      font-size: 9pt;
      line-height: 1.4;
      margin-bottom: 14px;
    }}
    .top-note--sample {{
      background: #FEF3C7;
      border-color: #FDE68A;
      border-left-color: #B45309;
    }}
    h1 {{
      font-size: 16.5pt;
      color: #1E1B4B;
      margin: 0 0 8px;
      line-height: 1.2;
      break-after: avoid;
    }}
    h2 {{
      font-size: 12.5pt;
      color: #312E81;
      margin: 15px 0 6px;
      padding-bottom: 3px;
      border-bottom: 1.5px solid #CBD5E1;
      break-after: avoid;
    }}
    h3 {{
      font-size: 10.8pt;
      color: #1F2937;
      margin: 11px 0 4px;
      break-after: avoid;
    }}
    h4 {{
      font-size: 10pt;
      color: #374151;
      margin: 8px 0 3px;
      break-after: avoid;
    }}
    p {{
      margin: 0 0 7px;
    }}
    ul, ol {{
      margin: 0 0 8px;
      padding-left: 1.35rem;
    }}
    li {{
      margin-bottom: 3px;
    }}
    ul.task-list {{
      list-style: none;
      padding-left: 0.2rem;
    }}
    li.task-item {{
      padding-left: 1.2rem;
      text-indent: -1.2rem;
    }}
    .task-box {{
      color: #4338CA;
      font-weight: 700;
    }}
    li.sub-item {{
      margin-left: 1rem;
    }}
    .blank {{
      background: #FEF3C7;
      color: #92400E;
      font-weight: 700;
      padding: 0 3px;
      border-radius: 3px;
    }}
    code {{
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 8.8pt;
      background: #F1F5F9;
      padding: 1px 4px;
      border-radius: 3px;
      color: #312E81;
    }}
    pre {{
      background: #F8FAFC;
      border: 1px solid #CBD5E1;
      border-radius: 4px;
      padding: 8px 10px;
      font-size: 8.5pt;
      white-space: pre-wrap;
      word-break: break-word;
    }}
    .callout {{
      background: #F8FAFC;
      border: 1px solid #CBD5E1;
      border-left: 4px solid #4338CA;
      border-radius: 4px;
      padding: 8px 11px;
      margin: 10px 0;
      font-size: 9.4pt;
      break-inside: avoid;
    }}
    .callout p:last-child {{
      margin-bottom: 0;
    }}
    table {{
      width: 100%;
      border-collapse: collapse;
      margin: 9px 0 11px;
      font-size: 9pt;
      line-height: 1.35;
    }}
    table.wide-table {{
      font-size: 7.8pt;
    }}
    thead {{
      display: table-header-group;
    }}
    tr {{
      break-inside: avoid;
    }}
    th, td {{
      border: 1px solid #CBD5E1;
      padding: 5px 7px;
      text-align: left;
      vertical-align: top;
    }}
    th {{
      background: #EEF2FF;
      color: #1E1B4B;
      font-weight: 700;
    }}
    tbody tr:nth-child(even) {{
      background: #FAFBFD;
    }}
    td.empty-cell {{
      height: 24px;
    }}
    hr {{
      border: 0;
      border-top: 1px solid #E2E8F0;
      margin: 10px 0;
    }}
    .doc-footer {{
      margin-top: 18px;
      padding-top: 6px;
      border-top: 1px solid #CBD5E1;
      font-size: 8pt;
      color: #64748B;
      text-align: center;
    }}
  </style>
</head>
<body>
  {''.join(body_parts)}
  <div class="doc-footer">{html.escape(footer_text)}</div>
</body>
</html>
"""


def render_pdf(browser_path: str, html_content: str, out_pdf: Path, tmp_dir: Path, slug: str) -> None:
    tmp_html = tmp_dir / f"{slug}.html"
    tmp_html.write_text(html_content, encoding="utf-8")
    out_pdf.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        browser_path,
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--no-pdf-header-footer",
        "--print-to-pdf-no-header",
        f"--print-to-pdf={out_pdf}",
        tmp_html.as_uri(),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0 or not out_pdf.exists() or out_pdf.stat().st_size == 0:
        raise RuntimeError(f"Failed to render PDF for {slug}: {res.stderr}")


def build_excel_from_csvs() -> list[Path]:
    templates_dir = ROOT / "templates"
    if not templates_dir.exists():
        return []
    csv_files = sorted(templates_dir.glob("*.csv"))
    generated: list[Path] = []
    if not csv_files:
        return generated

    EXCEL_DIR.mkdir(parents=True, exist_ok=True)
    header_fill = PatternFill(start_color="EEF2FF", end_color="EEF2FF", fill_type="solid")
    header_font = Font(name="Calibri", size=11, bold=True, color="1E1B4B")
    body_font = Font(name="Calibri", size=10.5, color="1F2937")

    for csv_path in csv_files:
        wb = Workbook()
        ws = wb.active
        ws.title = csv_path.stem[:31]
        with csv_path.open("r", encoding="utf-8-sig", newline="") as f:
            reader = csv.reader(f)
            for r_idx, row in enumerate(reader, start=1):
                clean_row = [replace_placeholders(c) for c in row]
                ws.append(clean_row)
                for c_idx in range(1, len(clean_row) + 1):
                    cell = ws.cell(row=r_idx, column=c_idx)
                    cell.alignment = Alignment(wrap_text=True, vertical="top")
                    if r_idx == 1:
                        cell.fill = header_fill
                        cell.font = header_font
                    else:
                        cell.font = body_font
        ws.freeze_panes = "A2"
        for col in ws.columns:
            col_letter = col[0].column_letter
            max_len = max((len(str(c.value or "")) for c in col), default=10)
            ws.column_dimensions[col_letter].width = min(max(max_len + 4, 14), 48)
        out_xlsx = EXCEL_DIR / f"{csv_path.stem}.xlsx"
        wb.save(str(out_xlsx))
        generated.append(out_xlsx)
    return generated


def build_starter_word_zip(docx_paths: list[Path]) -> Path:
    zip_path = DOWNLOADS_DIR / f"{REPO_SLUG}-starter-word-kit.zip"
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for p in docx_paths:
            zf.write(p, arcname=p.name)
    return zip_path


def build_ai_prompt_bundle_zip() -> Path:
    zip_path = DOWNLOADS_DIR / f"{REPO_SLUG}-ai-prompt-bundle.zip"
    readme_txt = sanitize_dashes(
        """DISTRICT AI GUIDELINES STARTER KIT - AI PROMPT BUNDLE

WHAT IS IN THIS ZIP
This folder contains the 11 core Markdown (.md) templates from the District AI Guidelines Starter Kit plus CUSTOMIZE.md so you can upload only the 1 or 2 files you need into a district-approved AI assistant (such as Google Gemini, ChatGPT Edu, Claude, or Microsoft 365 Copilot).

BEFORE YOU START: DATA PRIVACY CAUTIONS
1. Use district-approved education or enterprise accounts only (never personal consumer accounts).
2. Never upload or paste student personally identifiable information (PII), IEP/504 records, staff HR data, or confidential contracts/DPAs.
3. Strip out student names, staff names, email addresses, ID numbers, and school-specific incident details before pasting notes.
4. Check data-retention and model-training settings with your technology or privacy administrator.

HUMANS REVIEW ALL OUTPUT
AI assistants can misread templates, drop guardrails, or state outdated rules with confidence. District staff, leadership, and legal counsel must review and edit every AI-generated draft before sharing or adopting it.

QUICK-START COPY-PASTE PROMPTS

--- PROMPT 1: TAILOR STAFF GUIDELINES ---
Using ONLY the uploaded staff-guidelines.md file, create a tailored first draft of Staff Technology and AI Guidelines for our K-12 school district.

Local context (no student or staff PII):
- Grade levels served: [e.g., K-12]
- Device model: [e.g., shared carts in K-2, 1:1 Chromebooks in 3-12]
- Key local rules to include: [e.g., no direct student AI accounts under age 13, bell-to-bell phone policy, 15-day tool privacy review]

Rules:
1. Keep the five technology domains and all core privacy and assessment integrity guardrails intact.
2. Replace technical placeholders with friendly blanks like [Your district name] where local details are not provided.
3. Do not invent laws, policy numbers, citations, or vendor names.
4. End with a short list of 3 to 5 decisions our leadership team should confirm before sharing this draft.

--- PROMPT 2: PLAIN-LANGUAGE FAMILY FAQ ---
Using ONLY the uploaded family-faq.md file, draft a clear, welcoming Family FAQ at an 8th-grade reading level that is easy to translate into multiple home languages.

Local context (no PII):
- Grade levels served: [e.g., PreK-12]
- Top family questions we are hearing: [e.g., student data privacy, homework AI rules, elementary screen time]

Rules:
1. Rely only on the uploaded file for privacy commitments, age rules, and classroom expectations.
2. Keep blanks like [Your district name] and [Contact email] intact so our team can fill them in.
3. Avoid jargon and legal fine print while keeping every safeguard accurate.
4. List any local questions that still need a district decision.

--- PROMPT 3: PROBLEM-OF-PRACTICE DRAFT FROM TEAM NOTES ---
Using ONLY the uploaded template-problem-of-practice.md file and the de-identified meeting notes below, draft a completed Problem-of-Practice Statement.

Rules:
1. Follow every section in order, including the "Should We" and "Could We" checks.
2. Mark missing details as [Needs team input] instead of guessing.
3. Do not recommend any AI vendor or software product.
4. Flag any assumptions or equity/privacy risks our team should verify.

De-identified team notes (no student or staff names):
[Paste cleaned notes here]

--- PROMPT 4: SHORT SCHOOL BOARD MEMO ---
Using ONLY the uploaded board-memo-template.md and policy-adoption-template.md files, draft a one-page school board memo for [first reading / final adoption].

Local context (no PII):
- Groups consulted so far: [e.g., teachers, principals, students, families, legal counsel]
- Rollout highlights: [e.g., back-to-school staff training, one-page quick-reference cards, annual review]

Rules:
1. Keep the governance-focused tone and structure of board-memo-template.md.
2. Keep placeholders like [Board name], [Policy number], and [Effective date] clearly marked.
3. Flag where legal counsel or superintendent review is still needed.
4. Do not invent statutes, policy codes, or statistics.

PREFER NOT TO USE AI?
You do not need an AI assistant to use this kit. Download the Starter Word Kit (.zip) to edit every template directly in Microsoft Word or Google Docs.

LICENSE
Written guides and templates are licensed under Creative Commons Attribution 4.0 International (CC BY 4.0).
"""
    )

    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("README-AI-PROMPTS.txt", readme_txt)
        customize_path = ROOT / "CUSTOMIZE.md"
        if customize_path.exists():
            zf.write(customize_path, arcname="CUSTOMIZE.md")
        for rel_md, slug in CORE_TEMPLATES:
            src = ROOT / rel_md
            zf.write(src, arcname=f"{slug}.md")
    return zip_path


def main() -> int:
    browser_path = find_browser()
    DOWNLOADS_DIR.mkdir(parents=True, exist_ok=True)
    WORD_DIR.mkdir(parents=True, exist_ok=True)
    PDF_DIR.mkdir(parents=True, exist_ok=True)

    core_docx_paths: list[Path] = []
    with tempfile.TemporaryDirectory(prefix="kit-pdf-") as tmp_str:
        tmp_dir = Path(tmp_str)

        for rel_md, slug in CORE_TEMPLATES:
            src = ROOT / rel_md
            if not src.exists():
                raise FileNotFoundError(f"Missing core template: {rel_md}")
            md_text = src.read_text(encoding="utf-8")

            docx_out = WORD_DIR / f"{slug}.docx"
            build_docx(md_text, docx_out, is_sample=False)
            core_docx_paths.append(docx_out)

            pdf_html = build_pdf_html(md_text, is_sample=False)
            pdf_out = PDF_DIR / f"{slug}.pdf"
            render_pdf(browser_path, pdf_html, pdf_out, tmp_dir, slug)
            print(f"Built {slug}: .docx + .pdf")

        for rel_md, slug in SAMPLE_DOCS:
            src = ROOT / rel_md
            if not src.exists():
                continue
            md_text = src.read_text(encoding="utf-8")
            pdf_html = build_pdf_html(md_text, is_sample=True)
            pdf_out = PDF_DIR / f"{slug}.pdf"
            render_pdf(browser_path, pdf_html, pdf_out, tmp_dir, slug)
            print(f"Built sample {slug}: .pdf")

    excel_files = build_excel_from_csvs()
    if excel_files:
        print(f"Built {len(excel_files)} Excel workbooks in downloads/excel/.")

    starter_zip = build_starter_word_zip(core_docx_paths)
    prompt_zip = build_ai_prompt_bundle_zip()
    print(f"Built Starter Word ZIP: {starter_zip.relative_to(ROOT)} ({len(core_docx_paths)} .docx files)")
    print(f"Built AI Prompt Bundle ZIP: {prompt_zip.relative_to(ROOT)}")
    return 0



def check_drive_copy_mapping() -> None:
    """Warn when a downloadable template has no Google Drive copy mapped.

    The Google Docs and Google Sheets copy links come from
    data/google-drive-copies.json. Completed sample documents are not hosted in Drive.
    """
    import json

    mapping_path = ROOT / "data" / "google-drive-copies.json"
    if not mapping_path.exists():
        print("WARNING: data/google-drive-copies.json is missing; no Google Drive copy links can be built.")
        return
    mapping = json.loads(mapping_path.read_text(encoding="utf-8"))
    docs = set((mapping.get("docs") or {}).keys())
    sheets = set((mapping.get("sheets") or {}).keys())
    word_dir = DOWNLOADS_DIR / "word"
    excel_dir = DOWNLOADS_DIR / "excel"
    word = {p.stem for p in word_dir.glob("*.docx") if not p.stem.startswith("sample-")} if word_dir.exists() else set()
    excel = {p.stem for p in excel_dir.glob("*.xlsx")} if excel_dir.exists() else set()
    problems = []
    for slug in sorted(word - docs):
        problems.append(f"Word template '{slug}' has no Google Doc ID in data/google-drive-copies.json")
    for slug in sorted(excel - sheets):
        problems.append(f"Excel tracker '{slug}' has no Google Sheet ID in data/google-drive-copies.json")
    for slug in sorted(docs - word):
        problems.append(f"Google Doc mapping '{slug}' has no matching downloads/word/{slug}.docx")
    for slug in sorted(sheets - excel):
        problems.append(f"Google Sheet mapping '{slug}' has no matching downloads/excel/{slug}.xlsx")
    for kind in ("docs", "sheets"):
        for slug, entry in (mapping.get(kind) or {}).items():
            if not (entry or {}).get("id"):
                problems.append(f"Mapping '{slug}' has an empty Drive ID")
    if problems:
        for p in problems:
            print(f"WARNING: {p}")
        print("WARNING: Update the Drive copies and data/google-drive-copies.json (see AGENTS.md).")
    else:
        print(f"Google Drive copy mapping OK: {len(docs)} Docs and {len(sheets)} Sheets mapped.")

if __name__ == "__main__":
    code = main()
    check_drive_copy_mapping()
    sys.exit(code)
