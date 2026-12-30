#!/usr/bin/env node
/**
 * Static site generator for the District AI Guidelines Starter Kit.
 * Run from the repository root: node tools/build-site.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";
import { buildStatePages } from "./build-states.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const KIT_NAME = "District AI Guidelines Starter Kit";

const JOURNEY_STEPS = [
  { num: 1, label: "Problem of practice" },
  { num: 2, label: "Cross-functional team" },
  { num: 3, label: "AI tool inventory" },
  { num: 4, label: "Prioritize use cases" },
  { num: 5, label: "Learning agenda" },
  { num: 6, label: "Explore solutions" },
  { num: 7, label: "Pilot and learn forward" },
  { num: 8, label: "Guidelines" },
  { num: 9, label: "Adopt" }
];

const JOURNEY_MAP = {
  "docs/problem-of-practice/index.md": { steps: [1], pill: "Step 1 of 9", tone: "primary" },
  "docs/problem-of-practice/frame-the-problem.md": { steps: [1, 2, 3, 4], pill: "Steps 1 to 4 of 9", tone: "primary" },
  "docs/problem-of-practice/template-problem-of-practice.md": { steps: [1], pill: "Step 1 of 9", tone: "primary" },
  "docs/problem-of-practice/template-use-case-prioritization.md": { steps: [4], pill: "Step 4 of 9", tone: "primary" },
  "docs/problem-of-practice/learning-agenda.md": { steps: [5], pill: "Step 5 of 9", tone: "primary" },
  "docs/problem-of-practice/template-learning-agenda.md": { steps: [5], pill: "Step 5 of 9", tone: "primary" },
  "docs/problem-of-practice/explore-solutions.md": { steps: [6], pill: "Step 6 of 9", tone: "primary" },
  "docs/problem-of-practice/learn-forward.md": { steps: [7], pill: "Step 7 of 9", tone: "primary" },
  "docs/problem-of-practice/template-pilot-plan.md": { steps: [7], pill: "Step 7 of 9", tone: "primary" },
  "docs/index.md": { steps: [8], pill: "Step 8 of 9", tone: "guidelines" },
  "docs/staff-guidelines.md": { steps: [8], pill: "Step 8 of 9", tone: "guidelines" },
  "docs/sample-staff-guidelines.md": { steps: [8], pill: "Step 8 of 9", tone: "guidelines" },
  "docs/student-guidelines.md": { steps: [8], pill: "Step 8 of 9", tone: "guidelines" },
  "docs/scope-and-sequence.md": { steps: [8], pill: "Step 8 of 9", tone: "guidelines" },
  "docs/teacher-classroom-checklist.md": { steps: [8], pill: "Step 8 of 9", tone: "guidelines" },
  "docs/family-faq.md": { steps: [8], pill: "Step 8 of 9", tone: "guidelines" },
  "docs/quick-reference-staff.md": { steps: [8], pill: "Step 8 of 9", tone: "guidelines" },
  "docs/quick-reference-students.md": { steps: [8], pill: "Step 8 of 9", tone: "guidelines" },
  "docs/quick-reference-families.md": { steps: [8], pill: "Step 8 of 9", tone: "guidelines" },
  "docs/sources.md": { steps: [8], pill: "Step 8 of 9", tone: "guidelines" },
  "docs/policy-adoption-template.md": { steps: [9], pill: "Step 9 of 9", tone: "guidelines" },
  "docs/board-memo-template.md": { steps: [9], pill: "Step 9 of 9", tone: "guidelines" },
  "CUSTOMIZE.md": { steps: [9], pill: "Step 9 of 9", tone: "guidelines" }
};

const WORKSHEET_PDF_MAP = {
  "docs/problem-of-practice/template-problem-of-practice.md": "worksheet-problem-of-practice",
  "docs/problem-of-practice/template-use-case-prioritization.md": "worksheet-use-case-prioritization",
  "docs/problem-of-practice/template-learning-agenda.md": "worksheet-learning-agenda",
  "docs/problem-of-practice/template-pilot-plan.md": "worksheet-pilot-plan",
  "docs/cosn-ai-readiness/self-assessment.md": "worksheet-self-assessment"
};

const QUICK_REF_MAP = {
  "docs/quick-reference-staff.md": {
    slug: "quick-reference-staff",
    audience: "Staff",
    alt: "Preview of the printable one-page Staff Quick Reference card covering the five domains, classroom AI permission levels, 30-second tool check, and incident contacts."
  },
  "docs/quick-reference-students.md": {
    slug: "quick-reference-students",
    audience: "Student",
    alt: "Preview of the printable one-page Student Quick Reference card covering five daily habits, four pre-AI questions, and the student AI disclosure note."
  },
  "docs/quick-reference-families.md": {
    slug: "quick-reference-families",
    audience: "Family",
    alt: "Preview of the printable one-page Family Quick Reference card explaining school expectations and five ways families can support healthy technology and AI habits at home."
  }
};

const CORE_DOWNLOAD_MAP = {
  "docs/staff-guidelines.md": "staff-guidelines",
  "docs/student-guidelines.md": "student-guidelines",
  "docs/family-faq.md": "family-faq",
  "docs/policy-adoption-template.md": "policy-adoption-template",
  "docs/board-memo-template.md": "board-memo-template",
  "docs/scope-and-sequence.md": "scope-and-sequence",
  "docs/teacher-classroom-checklist.md": "teacher-classroom-checklist",
  "docs/problem-of-practice/template-problem-of-practice.md": "template-problem-of-practice",
  "docs/problem-of-practice/template-use-case-prioritization.md": "template-use-case-prioritization",
  "docs/problem-of-practice/template-learning-agenda.md": "template-learning-agenda",
  "docs/problem-of-practice/template-pilot-plan.md": "template-pilot-plan"
};

const FRIENDLY_PLACEHOLDER_MAP = {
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
  "[Tool Name]": "[Name of approved AI tool]",
  "[target user]": "[Role, such as 5th grade teacher]",
  "[goal]": "[What you want AI to help with]",
  "[rationale tied to district learning goals]": "[How this supports district learning goals]"
};

const PRINTABLE_LABELS = {
  "getting-started-checklist.html": "Getting started checklist",
  "quick-reference-staff.html": "Staff quick reference card",
  "quick-reference-students.html": "Student quick reference card",
  "quick-reference-families.html": "Family quick reference card",
  "worksheet-problem-of-practice.html": "Problem statement worksheet",
  "worksheet-use-case-prioritization.html": "Use case matrix worksheet",
  "worksheet-learning-agenda.html": "Learning agenda worksheet",
  "worksheet-pilot-plan.html": "Pilot plan worksheet",
  "worksheet-self-assessment.html": "Readiness self-assessment worksheet"
};

const CALLOUT_ICONS = {
  "callout-note": '<svg class="callout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  "callout-warning": '<svg class="callout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  "callout-attribution": '<svg class="callout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Google Drive copies of the editable templates (data/google-drive-copies.json).
// Each entry maps a template slug to the native Google Doc or Sheet that backs its
// "Make a Google Docs copy" or "Make a Google Sheets copy" link.
const GOOGLE_DRIVE_COPIES = (() => {
  const file = path.join(ROOT, "data", "google-drive-copies.json");
  if (!fs.existsSync(file)) return { docs: {}, sheets: {} };
  return JSON.parse(fs.readFileSync(file, "utf8"));
})();

function googleDocsCopyButton(slug) {
  const entry = GOOGLE_DRIVE_COPIES.docs && GOOGLE_DRIVE_COPIES.docs[slug];
  if (!entry || !entry.id) return "";
  const href = "https://docs.google.com/document/d/" + entry.id + "/copy";
  return '<a class="btn btn-secondary" href="' + escapeAttr(href) + '" target="_blank" rel="noopener">Make a Google Docs copy</a>';
}

function appendGoogleDocsCopyLinks(html, mdRelPath) {
  // On the Start Here page, add a one-click Google Docs copy beside each mapped Word template.
  if (mdRelPath !== "start-here.md") return html;
  const docs = GOOGLE_DRIVE_COPIES.docs || {};
  let featured = false;
  let featuredLink = "";
  let featuredOffset = -1;
  const updated = html.replace(/<strong><a href="downloads\/word\/([a-z0-9-]+)\.docx">[^<]*<\/a><\/strong>|<a href="downloads\/word\/([a-z0-9-]+)\.docx">[^<]*<\/a>/gi, (match, boldSlug, plainSlug, offset) => {
    const slug = boldSlug || plainSlug;
    const entry = docs[slug];
    if (!entry || !entry.id) return match;
    const label = "Make a Google Docs copy of " + (entry.title || slug);
    const href = "https://docs.google.com/document/d/" + entry.id + "/copy";
    const common = ' href="' + escapeAttr(href) + '" target="_blank" rel="noopener" aria-label="' + escapeAttr(label) + '">Make a Google Docs copy</a>';
    if (!featured) {
      featured = true;
      featuredLink = '<a class="btn btn-secondary"' + common;
      featuredOffset = offset + match.length;
      return match;
    }
    return match + ' | <a' + common;
  });
  if (featuredLink) {
    const endOfItem = updated.indexOf("</li>", featuredOffset);
    if (endOfItem !== -1) {
      const insertAt = endOfItem + "</li>".length;
      return updated.slice(0, insertAt) + "<li>" + featuredLink + "</li>" + updated.slice(insertAt);
    }
    return updated.slice(0, featuredOffset) + " " + featuredLink + updated.slice(featuredOffset);
  }
  return updated;
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, "&#39;");
}

function stripHtml(html) {
  return String(html)
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function slugify(text) {
  const base = stripHtml(text)
    .toLowerCase()
    .replace(/\{\{|\}\}/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "section";
}

function toPosix(p) {
  return p.split(path.sep).join("/");
}

function fileExists(relPath) {
  return fs.existsSync(path.join(ROOT, ...relPath.split("/")));
}

function relHref(fromHtmlPath, targetPath) {
  const fromDir = path.posix.dirname(fromHtmlPath);
  const rel = path.posix.relative(fromDir, targetPath);
  return rel || path.posix.basename(targetPath);
}

function listMarkdownFiles() {
  const topLevel = ["start-here.md", "README.md", "CUSTOMIZE.md", "CONTRIBUTING.md", "AGENTS.md", "CHANGELOG.md", "LICENSE-CONTENT.md"];
  const found = [];

  for (const name of topLevel) {
    if (!fileExists(name)) {
      throw new Error(`Required Markdown file missing: ${name}`);
    }
    found.push(name);
  }

  function walk(dirRel) {
    const abs = path.join(ROOT, ...dirRel.split("/"));
    const entries = fs.readdirSync(abs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const childRel = `${dirRel}/${entry.name}`;
      if (entry.isDirectory()) {
        walk(childRel);
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
        found.push(childRel);
      }
    }
  }

  walk("docs");
  return found;
}

function discoverPrintables() {
  const dir = path.join(ROOT, "printables");
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const htmlFiles = entries
    .filter((e) => e.isFile() && e.name.endsWith(".html"))
    .map((e) => e.name);

  const preferredOrder = Object.keys(PRINTABLE_LABELS);
  htmlFiles.sort((a, b) => {
    const ia = preferredOrder.indexOf(a);
    const ib = preferredOrder.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });

  return htmlFiles.map((name) => ({
    label:
      PRINTABLE_LABELS[name] ||
      name
        .replace(/\.html$/, "")
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
    href: `printables/${name}`
  }));
}

function buildNavGroups(printableLinks) {
  const groups = [
    {
      title: "Start here",
      tone: "primary",
      items: [
        { label: "Home", href: "index.html" },
        { label: "Start here in 15 minutes", href: "start-here.html" },
        { label: "Completed sample (Staff)", href: "docs/sample-staff-guidelines.html" },
        { label: "About this kit", href: "README.html" },
        { label: "Customize", href: "CUSTOMIZE.html" },
        { label: "Use with AI assistants", href: "docs/using-with-ai-tools.html" }
      ]
    },
    {
      title: "1 to 5: Frame the problem",
      tone: "primary",
      items: [
        { label: "Problem-of-practice front door", href: "docs/problem-of-practice/index.html" },
        { label: "Frame the problem", href: "docs/problem-of-practice/frame-the-problem.html" },
        { label: "Learning agenda", href: "docs/problem-of-practice/learning-agenda.html" },
        {
          sublabel: "Templates",
          children: [
            { label: "Problem statement", href: "docs/problem-of-practice/template-problem-of-practice.html" },
            { label: "Use case matrix", href: "docs/problem-of-practice/template-use-case-prioritization.html" },
            { label: "Learning agenda worksheet", href: "docs/problem-of-practice/template-learning-agenda.html" }
          ]
        }
      ]
    },
    {
      title: "6: Explore solutions",
      tone: "primary",
      items: [{ label: "Explore AI solutions", href: "docs/problem-of-practice/explore-solutions.html" }]
    },
    {
      title: "7: Learn forward",
      tone: "primary",
      items: [
        { label: "Learn forward", href: "docs/problem-of-practice/learn-forward.html" },
        { label: "Pilot plan worksheet", href: "docs/problem-of-practice/template-pilot-plan.html" },
        { label: "Sources and attribution", href: "docs/problem-of-practice/sources.html" }
      ]
    },
    {
      title: "8: Guidelines",
      tone: "guidelines",
      items: [
        { label: "Kit overview", href: "docs/index.html" },
        { label: "Staff guidelines", href: "docs/staff-guidelines.html" },
        { label: "Student guidelines", href: "docs/student-guidelines.html" },
        { label: "Scope and sequence", href: "docs/scope-and-sequence.html" },
        { label: "Teacher checklist", href: "docs/teacher-classroom-checklist.html" },
        { label: "AI use-case triage helper", href: "docs/ai-triage-helper.html" },
        { label: "Family FAQ", href: "docs/family-faq.html" },
        {
          sublabel: "Quick reference cards",
          children: [
            { label: "Staff quick reference", href: "docs/quick-reference-staff.html" },
            { label: "Student quick reference", href: "docs/quick-reference-students.html" },
            { label: "Family quick reference", href: "docs/quick-reference-families.html" }
          ]
        },
        { label: "Research basis and sources", href: "docs/sources.html" }
      ]
    },
    {
      title: "9: Adopt",
      tone: "guidelines",
      items: [
        { label: "Policy template", href: "docs/policy-adoption-template.html" },
        { label: "Board memo", href: "docs/board-memo-template.html" }
      ]
    },
    {
      title: "Readiness track (CoSN)",
      tone: "readiness",
      items: [
        { label: "Readiness overview", href: "docs/cosn-ai-readiness/index.html" },
        { label: "Readiness domains", href: "docs/cosn-ai-readiness/readiness-domains.html" },
        { label: "Kit crosswalk", href: "docs/cosn-ai-readiness/crosswalk.html" },
        { label: "Self-assessment worksheet", href: "docs/cosn-ai-readiness/self-assessment.html" },
        { label: "Official sources", href: "docs/cosn-ai-readiness/sources.html" }
      ]
    },
    {
      title: "Literacy track (Common Sense Media)",
      tone: "literacy",
      items: [
        { label: "Literacy overview", href: "docs/common-sense-media-ai/index.html" },
        { label: "Summary by audience", href: "docs/common-sense-media-ai/summary.html" },
        { label: "Kit crosswalk", href: "docs/common-sense-media-ai/crosswalk.html" },
        { label: "Official sources", href: "docs/common-sense-media-ai/sources.html" }
      ]
    },
    {
      title: "Graduate outcomes (ISTE)",
      tone: "outcomes",
      items: [
        { label: "Graduate outcomes overview", href: "docs/iste-ai-ready-graduate/index.html" },
        { label: "Kit crosswalk", href: "docs/iste-ai-ready-graduate/crosswalk.html" },
        { label: "Official sources", href: "docs/iste-ai-ready-graduate/sources.html" }
      ]
    },
    {
      title: "State alignment",
      tone: "states",
      items: [
        { label: "All 50 states and DC", href: "docs/states/index.html" },
        { label: "Data refresh guide", href: "docs/states/README-data.html" },
        { label: "Sources and attribution", href: "docs/states/sources.html" }
      ]
    }
  ];

  if (printableLinks.length > 0) {
    groups.push({
      title: "Printables",
      tone: "neutral",
      items: printableLinks
    });
  }

  groups.push({
    title: "Project",
    tone: "neutral",
    items: [
      { label: "Contributing", href: "CONTRIBUTING.html" },
      { label: "Changelog", href: "CHANGELOG.html" },
      { label: "Content license", href: "LICENSE-CONTENT.html" }
    ]
  });

  return groups;
}

const PAGER_ORDER = [
  { href: "start-here.html", label: "Start here in 15 minutes" },
  { href: "README.html", label: "About this kit" },
  { href: "docs/problem-of-practice/index.html", label: "Problem-of-practice front door" },
  { href: "docs/problem-of-practice/frame-the-problem.html", label: "Frame the problem" },
  { href: "docs/problem-of-practice/template-problem-of-practice.html", label: "Problem statement worksheet" },
  { href: "docs/problem-of-practice/template-use-case-prioritization.html", label: "Use case matrix worksheet" },
  { href: "docs/problem-of-practice/learning-agenda.html", label: "Learning agenda" },
  { href: "docs/problem-of-practice/template-learning-agenda.html", label: "Learning agenda worksheet" },
  { href: "docs/problem-of-practice/explore-solutions.html", label: "Explore AI solutions" },
  { href: "docs/problem-of-practice/learn-forward.html", label: "Learn forward" },
  { href: "docs/problem-of-practice/template-pilot-plan.html", label: "Pilot plan worksheet" },
  { href: "docs/problem-of-practice/sources.html", label: "Problem-of-practice sources" },
  { href: "docs/index.html", label: "Kit overview" },
  { href: "docs/staff-guidelines.html", label: "Staff guidelines" },
  { href: "docs/sample-staff-guidelines.html", label: "Completed sample: Staff guidelines" },
  { href: "docs/student-guidelines.html", label: "Student guidelines" },
  { href: "docs/scope-and-sequence.html", label: "K-12 scope and sequence" },
  { href: "docs/teacher-classroom-checklist.html", label: "Teacher classroom checklist" },
  { href: "docs/ai-triage-helper.html", label: "AI use-case triage helper" },
  { href: "docs/family-faq.html", label: "Family FAQ" },
  { href: "docs/quick-reference-staff.html", label: "Staff quick reference" },
  { href: "docs/quick-reference-students.html", label: "Student quick reference" },
  { href: "docs/quick-reference-families.html", label: "Family quick reference" },
  { href: "docs/sources.html", label: "Research basis and sources" },
  { href: "docs/policy-adoption-template.html", label: "Policy adoption template" },
  { href: "docs/board-memo-template.html", label: "Board memo template" },
  { href: "CUSTOMIZE.html", label: "Customize this starter kit" },
  { href: "docs/using-with-ai-tools.html", label: "Using this kit with AI assistants" },
  { href: "docs/cosn-ai-readiness/index.html", label: "CoSN readiness overview" },
  { href: "docs/cosn-ai-readiness/readiness-domains.html", label: "CoSN readiness domains" },
  { href: "docs/cosn-ai-readiness/crosswalk.html", label: "CoSN kit crosswalk" },
  { href: "docs/cosn-ai-readiness/self-assessment.html", label: "Readiness self-assessment" },
  { href: "docs/cosn-ai-readiness/sources.html", label: "CoSN official sources" },
  { href: "docs/common-sense-media-ai/index.html", label: "Common Sense literacy overview" },
  { href: "docs/common-sense-media-ai/summary.html", label: "Common Sense summary" },
  { href: "docs/common-sense-media-ai/crosswalk.html", label: "Common Sense crosswalk" },
  { href: "docs/common-sense-media-ai/sources.html", label: "Common Sense sources" },
  { href: "docs/iste-ai-ready-graduate/index.html", label: "Graduate outcomes overview" },
  { href: "docs/iste-ai-ready-graduate/crosswalk.html", label: "Graduate outcomes crosswalk" },
  { href: "docs/iste-ai-ready-graduate/sources.html", label: "ISTE+ASCD official sources" },
  { href: "docs/states/index.html", label: "State alignment (all 50 states and DC)" },
  { href: "docs/states/README-data.html", label: "State alignment data refresh guide" },
  { href: "docs/states/sources.html", label: "State alignment sources" },
  { href: "CONTRIBUTING.html", label: "Contributing" },
  { href: "CHANGELOG.html", label: "Changelog" },
  { href: "LICENSE-CONTENT.html", label: "Content license" }
];

function findNavContext(navGroups, outHtmlPath) {
  for (const group of navGroups) {
    for (const item of group.items) {
      if (item.href === outHtmlPath) {
        return {
          groupTitle: group.title,
          groupHref: group.items[0]?.href || null,
          tone: group.tone,
          itemLabel: item.label,
          activeNavHref: item.href
        };
      }
      if (item.children) {
        for (const child of item.children) {
          if (child.href === outHtmlPath) {
            return {
              groupTitle: group.title,
              groupHref: group.items[0]?.href || null,
              tone: group.tone,
              itemLabel: child.label,
              activeNavHref: child.href
            };
          }
        }
      }
    }
  }
  if (outHtmlPath.startsWith("docs/states/")) {
    return {
      groupTitle: "State alignment",
      groupHref: "docs/states/index.html",
      tone: "states",
      itemLabel: null,
      activeNavHref: "docs/states/index.html"
    };
  }
  return { groupTitle: "Documentation", groupHref: null, tone: "neutral", itemLabel: outHtmlPath, activeNavHref: null };
}

function renderNavHtml(navGroups, currentHtmlPath, activeNavHref) {
  const effectiveCurrent = activeNavHref || currentHtmlPath;
  const parts = [];
  for (const group of navGroups) {
    parts.push(`<div class="nav-group nav-group--${group.tone}">`);
    parts.push(`<h2 class="nav-group-title">${escapeHtml(group.title)}</h2>`);
    parts.push('<ul class="nav-list">');
    for (const item of group.items) {
      if (item.children) {
        parts.push("<li>");
        parts.push(`<span class="nav-sublabel">${escapeHtml(item.sublabel)}</span>`);
        parts.push('<ul class="nav-sublist">');
        for (const child of item.children) {
          const href = relHref(currentHtmlPath, child.href);
          const current = child.href === effectiveCurrent ? ' aria-current="page"' : "";
          parts.push(`<li><a class="nav-link" href="${escapeAttr(href)}"${current}>${escapeHtml(child.label)}</a></li>`);
        }
        parts.push("</ul>");
        parts.push("</li>");
      } else {
        const href = relHref(currentHtmlPath, item.href);
        const current = item.href === effectiveCurrent ? ' aria-current="page"' : "";
        parts.push(`<li><a class="nav-link" href="${escapeAttr(href)}"${current}>${escapeHtml(item.label)}</a></li>`);
      }
    }
    parts.push("</ul>");
    parts.push("</div>");
  }
  return parts.join("\n");
}

function renderJourneyBlock(mdRelPath, navCtx) {
  const journey = JOURNEY_MAP[mdRelPath];
  if (journey) {
    const activeSet = new Set(journey.steps);
    const minStep = Math.min(...journey.steps);
    const maxStep = Math.max(...journey.steps);
    const firstLabel = JOURNEY_STEPS[minStep - 1].label;
    const lastLabel = JOURNEY_STEPS[maxStep - 1].label;
    const stepText = minStep === maxStep ? firstLabel : `${firstLabel} through ${lastLabel}`;
    const ariaLabel = `${journey.pill}: ${stepText}`;
    const pillClass = journey.tone === "guidelines" ? "step-pill step-pill--guidelines" : "step-pill";
    const barClass = journey.tone === "guidelines" ? "journey-bar journey-bar--guidelines" : "journey-bar";

    const segments = JOURNEY_STEPS.map((s) => {
      let cls = "journey-seg";
      if (activeSet.has(s.num)) cls += " is-current";
      else if (s.num < minStep) cls += " is-done";
      return `<span class="${cls}" title="Step ${s.num}: ${escapeAttr(s.label)}"></span>`;
    }).join("");

    return `<div class="journey-header">
  <div class="journey-meta">
    <span class="${pillClass}">${escapeHtml(journey.pill)}</span>
    <span class="journey-step-label">${escapeHtml(stepText)}</span>
  </div>
  <div class="${barClass}" role="img" aria-label="${escapeAttr(ariaLabel)}">${segments}</div>
</div>`;
  }

  const pillToneClass =
    navCtx.tone === "readiness"
      ? "step-pill step-pill--readiness"
      : navCtx.tone === "literacy"
        ? "step-pill step-pill--literacy"
        : navCtx.tone === "outcomes"
          ? "step-pill step-pill--outcomes"
          : navCtx.tone === "states"
            ? "step-pill step-pill--states"
            : navCtx.tone === "guidelines"
              ? "step-pill step-pill--guidelines"
              : "step-pill step-pill--neutral";

  return `<div class="journey-header">
  <div class="journey-meta">
    <span class="${pillToneClass}">${escapeHtml(navCtx.groupTitle)}</span>
  </div>
</div>`;
}

function renderBreadcrumbs(currentHtmlPath, navCtx, pageTitlePlain) {
  const homeHref = relHref(currentHtmlPath, "index.html");
  const middleCrumb =
    navCtx.groupHref && navCtx.groupHref !== currentHtmlPath
      ? `<li><a href="${escapeAttr(relHref(currentHtmlPath, navCtx.groupHref))}">${escapeHtml(navCtx.groupTitle)}</a></li>`
      : `<li><span>${escapeHtml(navCtx.groupTitle)}</span></li>`;
  const crumbs = [
    `<li><a href="${escapeAttr(homeHref)}">Home</a></li>`,
    middleCrumb,
    `<li aria-current="page"><span>${escapeHtml(navCtx.itemLabel || pageTitlePlain)}</span></li>`
  ];
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${crumbs.join("")}</ol></nav>`;
}

function loadStatePagerOrder() {
  const statesPath = path.join(ROOT, "data", "states.json");
  if (!fs.existsSync(statesPath)) return [];
  const data = JSON.parse(fs.readFileSync(statesPath, "utf8"));
  return [...data.states]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((s) => ({
      href: `docs/states/${s.code.toLowerCase()}.html`,
      label: `${s.name} (${s.code})`
    }));
}

function renderPager(currentHtmlPath, statePagerOrder) {
  const stateIdx = statePagerOrder.findIndex((p) => p.href === currentHtmlPath);
  if (stateIdx !== -1) {
    const prev =
      stateIdx > 0
        ? statePagerOrder[stateIdx - 1]
        : { href: "docs/states/index.html", label: "All 50 states and DC" };
    const next =
      stateIdx < statePagerOrder.length - 1
        ? statePagerOrder[stateIdx + 1]
        : { href: "docs/states/index.html", label: "All 50 states and DC" };

    const prevHtml = `<a class="pager-link pager-link--prev" href="${escapeAttr(relHref(currentHtmlPath, prev.href))}"><span class="pager-dir">Previous</span><span class="pager-title">${escapeHtml(prev.label)}</span></a>`;
    const nextHtml = `<a class="pager-link pager-link--next" href="${escapeAttr(relHref(currentHtmlPath, next.href))}"><span class="pager-dir">Next</span><span class="pager-title">${escapeHtml(next.label)}</span></a>`;
    return `<nav class="pager" aria-label="State pagination">\n${prevHtml}\n${nextHtml}\n</nav>`;
  }

  const idx = PAGER_ORDER.findIndex((p) => p.href === currentHtmlPath);
  if (idx === -1) return "";
  const prev = idx > 0 ? PAGER_ORDER[idx - 1] : null;
  const next = idx < PAGER_ORDER.length - 1 ? PAGER_ORDER[idx + 1] : null;
  if (!prev && !next) return "";

  const prevHtml = prev
    ? `<a class="pager-link pager-link--prev" href="${escapeAttr(relHref(currentHtmlPath, prev.href))}"><span class="pager-dir">Previous</span><span class="pager-title">${escapeHtml(prev.label)}</span></a>`
    : "<div></div>";

  const nextHtml = next
    ? `<a class="pager-link pager-link--next" href="${escapeAttr(relHref(currentHtmlPath, next.href))}"><span class="pager-dir">Next</span><span class="pager-title">${escapeHtml(next.label)}</span></a>`
    : "<div></div>";

  return `<nav class="pager" aria-label="Page pagination">\n${prevHtml}\n${nextHtml}\n</nav>`;
}

function toFriendlyPlainText(rawMd) {
  let out = String(rawMd)
    .replace(/\r\n/g, "\n")
    .replace(/\s+[\u2013\u2014]\s+/g, ": ")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/```mermaid[\s\S]*?```/gi, "[Visual diagram: see the online page or the diagram description below.]");

  for (const [token, friendly] of Object.entries(FRIENDLY_PLACEHOLDER_MAP)) {
    out = out.split(token).join(friendly);
  }
  out = out.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_m, key) => `[Your ${key.toLowerCase().replace(/_/g, " ")}]`);
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, url) =>
    /^https?:\/\//i.test(url) ? `${label} (${url})` : label
  );
  return out.trim() + "\n";
}

function renderDownloadActionBar(mdRelPath, currentHtmlPath, rawMd) {
  const slug = CORE_DOWNLOAD_MAP[mdRelPath];
  if (!slug) return "";

  const wordRel = `downloads/word/${slug}.docx`;
  const pdfRel = `downloads/pdf/${slug}.pdf`;
  const actions = [];

  if (fileExists(wordRel)) {
    actions.push(
      `<a class="btn btn-primary" href="${escapeAttr(relHref(currentHtmlPath, wordRel))}" download>Download Word (.docx)</a>`
    );
  }
  if (fileExists(pdfRel)) {
    actions.push(
      `<a class="btn btn-secondary" href="${escapeAttr(relHref(currentHtmlPath, pdfRel))}" download>Download PDF</a>`
    );
  }
  actions.push(
    googleDocsCopyButton(slug),
    '<button type="button" class="btn btn-secondary" data-copy-template>Copy text</button>'
  );

  const plainText = toFriendlyPlainText(rawMd);

  return `<section class="download-bar" aria-label="Get an editable copy">
  <div class="download-bar-header">
    <h2 class="download-bar-title">Get an editable copy</h2>
    <p class="download-bar-sub">Includes plain-language <strong>[Your ...]</strong> blanks ready to replace with your district's details.</p>
  </div>
  <div class="download-bar-actions">
    ${actions.filter(Boolean).join("\n    ")}
  </div>
  <details class="gdocs-disclosure">
    <summary>Open in Google Docs</summary>
    <ol>
      <li>Click <strong>Download Word (.docx)</strong> above.</li>
      <li>Upload the downloaded file to <strong>Google Drive</strong>.</li>
      <li>Right-click the file in Google Drive and choose <strong>Open with &gt; Google Docs</strong> to get your own editable copy.</li>
    </ol>
  </details>
  <textarea class="sr-only" aria-hidden="true" tabindex="-1" readonly data-template-plain-text>${escapeHtml(plainText)}</textarea>
</section>`;
}

function renderWorksheetActions(mdRelPath, currentHtmlPath) {
  const slug = WORKSHEET_PDF_MAP[mdRelPath];
  const links = [];

  links.push('<button type="button" class="btn btn-primary" data-print>Print this worksheet</button>');

  if (slug) {
    const pdfRel = `printables/${slug}.pdf`;
    const htmlRel = `printables/${slug}.html`;
    if (fileExists(pdfRel)) {
      links.push(
        `<a class="btn btn-secondary" href="${escapeAttr(relHref(currentHtmlPath, pdfRel))}">Download printable PDF</a>`
      );
    }
    if (fileExists(htmlRel)) {
      links.push(
        `<a class="btn btn-secondary" href="${escapeAttr(relHref(currentHtmlPath, htmlRel))}">Open print-ready layout</a>`
      );
    }
  }

  return `<div class="worksheet-actions">
  ${links.join("\n  ")}
  <noscript><p class="worksheet-actions-note">Use your browser Print menu to print this worksheet.</p></noscript>
</div>`;
}

function renderQuickReferencePanel(mdRelPath, currentHtmlPath) {
  const info = QUICK_REF_MAP[mdRelPath];
  if (!info) return "";

  const pngRel = `printables/${info.slug}.png`;
  const pdfRel = `printables/${info.slug}.pdf`;
  const htmlRel = `printables/${info.slug}.html`;
  const hasPng = fileExists(pngRel);
  const hasPdf = fileExists(pdfRel);
  const hasHtml = fileExists(htmlRel);

  if (!hasPng && !hasPdf && !hasHtml) return "";

  const thumb = hasPng
    ? `<a class="printable-card-thumb" href="${escapeAttr(relHref(currentHtmlPath, hasPdf ? pdfRel : hasHtml ? htmlRel : pngRel))}"><img src="${escapeAttr(relHref(currentHtmlPath, pngRel))}" alt="${escapeAttr(info.alt)}" loading="lazy"></a>`
    : "";

  const actions = [];
  if (hasPdf) {
    actions.push(
      `<a class="btn btn-green" href="${escapeAttr(relHref(currentHtmlPath, pdfRel))}">Download print-ready PDF</a>`
    );
  }
  if (hasHtml) {
    actions.push(
      `<a class="btn btn-secondary" href="${escapeAttr(relHref(currentHtmlPath, htmlRel))}">Open printable card (HTML)</a>`
    );
  }

  return `<section class="printable-card-panel" aria-label="Print-ready quick reference card">
  ${thumb}
  <div class="printable-card-info">
    <h2>Print-ready ${escapeHtml(info.audience)} quick reference card</h2>
    <p>Download or print this one-page formatted summary for classrooms, folders, family packets, or district web pages.</p>
    <div class="printable-card-actions">
      ${actions.join("\n      ")}
    </div>
  </div>
</section>`;
}

function renderPageToc(tocItems) {
  if (tocItems.length < 3) return "";
  const items = tocItems
    .map(
      (item) =>
        `<li><a class="page-toc-link" href="#${escapeAttr(item.id)}">${escapeHtml(item.text)}</a></li>`
    )
    .join("\n");
  return `<nav class="page-toc" aria-label="On this page">
  <h2 class="page-toc-title">On this page</h2>
  <ul class="page-toc-list">
    ${items}
  </ul>
</nav>`;
}

function classifyCallout(blockquoteInnerHtml) {
  const match = blockquoteInnerHtml.match(/^\s*<p>\s*<strong>([^<]+)<\/strong>/i);
  if (!match) return null;
  const lead = match[1].trim();
  if (/important|warning|caution|not legal advice|danger|alert/i.test(lead)) {
    return "callout-warning";
  }
  if (/attribution|copyright|independence|credit|completed sample/i.test(lead)) {
    return "callout-attribution";
  }
  if (/^(?:note|about this|district example|example|tip|ai note|reminder|key takeaway|reference page|start here)\b/i.test(lead)) {
    return "callout-note";
  }
  return null;
}

/**
 * Transform text nodes outside <code>, <pre>, <script>, and <style> blocks.
 */
function transformTextNodes(html, transformer) {
  const skipTags = new Set(["code", "pre", "script", "style"]);
  const tagRegex = /(<\/?[a-zA-Z][^>]*>|<!--[\s\S]*?-->)/g;
  const parts = html.split(tagRegex);
  let skipDepth = 0;

  for (let i = 0; i < parts.length; i++) {
    const token = parts[i];
    if (!token) continue;
    if (token.startsWith("<")) {
      const openMatch = token.match(/^<([a-zA-Z0-9-]+)(?:\s|>|\/)/);
      const closeMatch = token.match(/^<\/([a-zA-Z0-9-]+)\s*>/);
      if (openMatch && !token.endsWith("/>")) {
        const tag = openMatch[1].toLowerCase();
        if (skipTags.has(tag)) skipDepth++;
      } else if (closeMatch) {
        const tag = closeMatch[1].toLowerCase();
        if (skipTags.has(tag) && skipDepth > 0) skipDepth--;
      }
    } else if (skipDepth === 0) {
      parts[i] = transformer(token);
    }
  }
  return parts.join("");
}

function highlightPlaceholders(html) {
  return transformTextNodes(html, (text) =>
    text.replace(/\{\{[A-Z0-9_]+\}\}/g, (match) => `<mark class="ph">${match}</mark>`)
  );
}

function formatWorksheetFillLines(html) {
  return transformTextNodes(html, (text) =>
    text.replace(/_{10,}/g, (match) => {
      const cls = match.length <= 30 ? "fill-line fill-line--short" : "fill-line";
      return `<span class="${cls}" aria-label="Blank line for written response"></span>`;
    })
  );
}

function attachDiagramCaptions(html) {
  let out = html.replace(
    /(<figure class="diagram">[\s\S]*?<\/div>\s*)<\/figure>\s*<p>\s*(?:<em>\s*\(?(Diagram description:[\s\S]*?)\)?\s*<\/em>|<strong>\s*(Diagram description:)\s*<\/strong>([\s\S]*?))\s*<\/p>/gi,
    (_m, figStart, emText, strongLabel, strongRest) => {
      const captionHtml = emText
        ? emText.replace(/^Diagram description:/i, "<strong>Diagram description:</strong>")
        : `<strong>${strongLabel}</strong>${strongRest}`;
      return `${figStart}<figcaption class="diagram-caption">${captionHtml}</figcaption>\n</figure>`;
    }
  );

  // If any diagram does not have a figcaption, update its noscript fallback wording.
  out = out.replace(/<figure class="diagram">[\s\S]*?<\/figure>/g, (fig) => {
    if (!fig.includes("<figcaption")) {
      return fig.replace(
        "Interactive diagram requires JavaScript. See the diagram description below for a text version.",
        "Interactive diagram requires JavaScript."
      );
    }
    return fig;
  });

  return out;
}

function rewriteHref(href) {
  if (!href) return href;
  if (/^(?:https?:|mailto:|tel:|#)/i.test(href)) {
    return href;
  }
  const hashIdx = href.indexOf("#");
  const pathPart = hashIdx === -1 ? href : href.slice(0, hashIdx);
  const hashPart = hashIdx === -1 ? "" : href.slice(hashIdx);

  if (pathPart.endsWith(".md")) {
    return pathPart.slice(0, -3) + ".html" + hashPart;
  }
  return href;
}

function rewriteRawHtmlMdLinks(html) {
  return html.replace(/(<a\b[^>]*\bhref=")([^"]+)(")/gi, (_m, pre, href, post) => {
    return `${pre}${rewriteHref(href)}${post}`;
  });
}

function isWorksheetPath(mdRelPath) {
  return (
    (mdRelPath.startsWith("docs/problem-of-practice/template-") && mdRelPath.endsWith(".md")) ||
    mdRelPath === "docs/cosn-ai-readiness/self-assessment.md"
  );
}

function renderMermaidScripts(currentHtmlPath) {
  const mermaidSrc = relHref(currentHtmlPath, "assets/vendor/mermaid.min.js");
  return `<script src="${escapeAttr(mermaidSrc)}"></script>
<script>
if (window.mermaid) {
  window.mermaid.initialize({
    startOnLoad: true,
    securityLevel: "strict",
    theme: "base",
    themeVariables: {
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      fontSize: "15px",
      primaryColor: "#EEF2FF",
      primaryTextColor: "#1F2937",
      primaryBorderColor: "#4338CA",
      secondaryColor: "#F0FDF4",
      secondaryTextColor: "#1F2937",
      secondaryBorderColor: "#166534",
      tertiaryColor: "#FFFBEB",
      tertiaryTextColor: "#1F2937",
      tertiaryBorderColor: "#92400E",
      lineColor: "#4B5563",
      textColor: "#1F2937",
      mainBkg: "#FFFFFF",
      nodeBorder: "#4338CA",
      clusterBkg: "#F8FAFC",
      clusterBorder: "#CBD5E1",
      edgeLabelBackground: "#FFFFFF"
    },
    flowchart: {
      useMaxWidth: true
    }
  });
}
</script>`;
}

function convertMarkdownPage(mdRelPath, navGroups, statePagerOrder) {
  const mdAbsPath = path.join(ROOT, ...mdRelPath.split("/"));
  const outHtmlPath = mdRelPath.replace(/\.md$/, ".html");
  const outAbsPath = path.join(ROOT, ...outHtmlPath.split("/"));
  const rawMd = fs.readFileSync(mdAbsPath, "utf8");

  const usedIds = new Map();
  const tocItems = [];
  let firstH1Html = null;
  let firstH1Text = null;
  let hasMermaid = false;
  const isWorksheet = isWorksheetPath(mdRelPath);

  function uniqueId(text) {
    const base = slugify(text);
    const count = usedIds.get(base) || 0;
    usedIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  }

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      heading(text, level) {
        if (level === 1 && firstH1Html === null) {
          firstH1Html = text;
          firstH1Text = stripHtml(text);
          return "";
        }
        const effectiveLevel = level === 1 ? 2 : level;
        const plain = stripHtml(text);
        const id = uniqueId(plain);
        if (effectiveLevel === 2) {
          tocItems.push({ id, text: plain });
        }
        return `<h${effectiveLevel} id="${escapeAttr(id)}">${text}<a class="heading-anchor" href="#${escapeAttr(id)}" aria-label="Link to section: ${escapeAttr(plain)}">#</a></h${effectiveLevel}>\n`;
      },

      code(code, infostring, escaped) {
        const lang = (infostring || "").trim().split(/\s+/)[0]?.toLowerCase() || "";
        if (lang === "mermaid") {
          hasMermaid = true;
          const safe = escaped ? code : escapeHtml(code.replace(/\n$/, ""));
          return `<figure class="diagram">\n<div class="diagram-canvas">\n<pre class="mermaid">${safe}</pre>\n<noscript><p class="diagram-noscript">Interactive diagram requires JavaScript. See the diagram description below for a text version.</p></noscript>\n</div>\n</figure>\n`;
        }
        const safeCode = escaped ? code : escapeHtml(code.replace(/\n$/, "") + "\n");
        const cls = lang ? ` class="language-${escapeAttr(lang)}"` : "";
        if (mdRelPath === "docs/using-with-ai-tools.md") {
          return `<div class="prompt-block">\n<div class="prompt-block-bar"><span class="prompt-block-label">Ready-to-paste prompt</span><button type="button" class="prompt-copy-btn" data-copy-prompt>Copy prompt</button></div>\n<pre><code${cls}>${safeCode}</code></pre>\n</div>\n`;
        }
        return `<pre><code${cls}>${safeCode}</code></pre>\n`;
      },

      blockquote(quote) {
        const calloutClass = classifyCallout(quote);
        if (calloutClass) {
          const icon = CALLOUT_ICONS[calloutClass] || CALLOUT_ICONS["callout-note"];
          return `<div class="callout ${calloutClass}">\n${icon}<div class="callout-body">\n${quote}</div>\n</div>\n`;
        }
        return `<blockquote>\n${quote}</blockquote>\n`;
      },

      checkbox() {
        return "";
      },

      listitem(text, task, checked) {
        if (task) {
          const boxClass = checked ? "task-box is-checked" : "task-box";
          const mark = checked ? "&#10003;" : "";
          const sr = checked ? "Checked: " : "Unchecked: ";
          return `<li class="task-list-item"><span class="${boxClass}" aria-hidden="true">${mark}</span><span class="sr-only">${sr}</span><span class="task-text">${text.trim()}</span></li>\n`;
        }
        return `<li>${text}</li>\n`;
      },

      list(body, ordered, start) {
        const tag = ordered ? "ol" : "ul";
        const startAttr = ordered && start !== 1 ? ` start="${start}"` : "";
        const cls = !ordered && body.includes('class="task-list-item"') ? ' class="task-list"' : "";
        return `<${tag}${cls}${startAttr}>\n${body}</${tag}>\n`;
      },

      table(header, body) {
        const tbody = body ? `<tbody>\n${body}</tbody>\n` : "";
        return `<div class="table-wrap" role="region" aria-label="Scrollable table" tabindex="0">\n<table>\n<thead>\n${header}</thead>\n${tbody}</table>\n</div>\n`;
      },

      tablecell(content, flags) {
        const align = flags.align ? ` style="text-align:${escapeAttr(flags.align)}"` : "";
        if (flags.header) {
          return `<th scope="col"${align}>${content}</th>\n`;
        }
        const empty = content.trim() === "";
        const cls = empty ? ' class="fill-cell"' : "";
        return `<td${cls}${align}>${empty ? "" : content}</td>\n`;
      },

      link(href, title, text) {
        const rewritten = rewriteHref(href || "");
        const titleAttr = title ? ` title="${escapeAttr(title)}"` : "";
        if (/^https?:\/\//i.test(rewritten)) {
          return `<a href="${escapeAttr(rewritten)}"${titleAttr} rel="noopener">${text}<span class="external-indicator" aria-hidden="true">&#8599;</span><span class="sr-only"> (opens external site)</span></a>`;
        }
        return `<a href="${escapeAttr(rewritten)}"${titleAttr}>${text}</a>`;
      },

      image(href, title, text) {
        const alt = text && text.trim() ? text.trim() : "Illustration";
        const titleAttr = title ? ` title="${escapeAttr(title)}"` : "";
        return `<img src="${escapeAttr(href || "")}" alt="${escapeAttr(alt)}"${titleAttr} loading="lazy">`;
      }
    }
  });

  let bodyHtml = marked.parse(rawMd);
  bodyHtml = appendGoogleDocsCopyLinks(bodyHtml, mdRelPath);
  bodyHtml = rewriteRawHtmlMdLinks(bodyHtml);
  bodyHtml = attachDiagramCaptions(bodyHtml);
  bodyHtml = highlightPlaceholders(bodyHtml);
  if (isWorksheet) {
    bodyHtml = formatWorksheetFillLines(bodyHtml);
  }

  const navCtx = findNavContext(navGroups, outHtmlPath);
  const pageTitlePlain = firstH1Text || navCtx.itemLabel || KIT_NAME;
  const pageTitleHtml = highlightPlaceholders(firstH1Html || escapeHtml(pageTitlePlain));

  const cssHref = relHref(outHtmlPath, "assets/css/site.css");
  const jsHref = relHref(outHtmlPath, "assets/js/site.js");
  const iconHref = relHref(outHtmlPath, "assets/kit-icon.svg");
  const homeHref = relHref(outHtmlPath, "index.html");
  const startHereHref = relHref(outHtmlPath, "start-here.html");
  const licenseHref = relHref(outHtmlPath, "LICENSE");
  const contentLicenseHref = relHref(outHtmlPath, "LICENSE-CONTENT.html");

  const navHtml = renderNavHtml(navGroups, outHtmlPath, navCtx.activeNavHref);
  const breadcrumbsHtml = renderBreadcrumbs(outHtmlPath, navCtx, pageTitlePlain);
  const journeyHtml = renderJourneyBlock(mdRelPath, navCtx);
  const downloadBarHtml = renderDownloadActionBar(mdRelPath, outHtmlPath, rawMd);
  const worksheetActionsHtml = isWorksheet ? renderWorksheetActions(mdRelPath, outHtmlPath) : "";
  const quickRefPanelHtml = renderQuickReferencePanel(mdRelPath, outHtmlPath);
  const pageTocHtml = !isWorksheet ? renderPageToc(tocItems) : "";
  const pagerHtml = renderPager(outHtmlPath, statePagerOrder);
  const mermaidHtml = hasMermaid ? renderMermaidScripts(outHtmlPath) : "";
  const bodyClassAttr = isWorksheet ? ' class="worksheet"' : "";
  const docContentClass = mdRelPath.startsWith("docs/states/")
    ? "doc-content doc-content--states"
    : "doc-content";

  const fullTitle =
    pageTitlePlain === KIT_NAME ? KIT_NAME : `${pageTitlePlain} | ${KIT_NAME}`;

  const docHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeAttr(`${pageTitlePlain} - ${KIT_NAME}`)}">
  <link rel="icon" href="${escapeAttr(iconHref)}" type="image/svg+xml">
  <link rel="stylesheet" href="${escapeAttr(cssHref)}">
</head>
<body${bodyClassAttr}>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <header class="site-header">
    <div class="header-inner">
      <a class="site-brand" href="${escapeAttr(homeHref)}">
        <img class="site-brand-icon" src="${escapeAttr(iconHref)}" alt="District AI Guidelines Starter Kit emblem" width="34" height="34">
        <span>${escapeHtml(KIT_NAME)}</span>
      </a>
      <div class="header-nav">
        <a class="header-link" href="${escapeAttr(homeHref)}">Home</a>
        <a class="header-link header-link-primary" href="${escapeAttr(startHereHref)}">Start here in 15 min</a>
      </div>
    </div>
  </header>

  <div class="mobile-nav-wrap">
    <details class="mobile-nav-details">
      <summary class="mobile-nav-summary">Browse kit navigation</summary>
      <div class="mobile-nav-body">
        <nav aria-label="Site navigation (mobile)">
${navHtml}
        </nav>
      </div>
    </details>
  </div>

  <div class="site-shell">
    <aside class="sidebar-desktop" aria-label="Kit sections">
      <nav aria-label="Site navigation">
${navHtml}
      </nav>
    </aside>

    <main id="main-content" class="main-column">
      <article class="doc-card">
        ${breadcrumbsHtml}
        <div class="page-header">
          ${journeyHtml}
          <h1 class="page-title">${pageTitleHtml}</h1>
        </div>
        ${downloadBarHtml}
        ${worksheetActionsHtml}
        ${quickRefPanelHtml}
        ${pageTocHtml}
        <div class="${docContentClass}">
${bodyHtml}
        </div>
        ${pagerHtml}
      </article>
    </main>
  </div>

  <footer class="site-footer">
    <div class="footer-inner">
      <p>Content: CC BY 4.0. Code: MIT.</p>
      <div class="footer-links">
        <a href="${escapeAttr(licenseHref)}">Code License (MIT)</a>
        <a href="${escapeAttr(contentLicenseHref)}">Content License (CC BY 4.0)</a>
      </div>
    </div>
  </footer>

  <script src="${escapeAttr(jsHref)}" defer></script>
  ${mermaidHtml}
</body>
</html>
`;

  fs.writeFileSync(outAbsPath, docHtml, "utf8");
  return { outHtmlPath, hasMermaid };
}

// Show the same plain-language blanks as the Word downloads on every rendered page.
// Source Markdown keeps its customization tokens for maintainers.
const READER_TOKEN_LABELS = {
  "DISTRICT_NAME": "[Your district name]",
  "DISTRICT_SHORT_NAME": "[Short district name]",
  "SCHOOL_YEAR": "[School year]",
  "EFFECTIVE_DATE": "[Effective date]",
  "REVIEW_DATE": "[Annual review date]",
  "CONTACT_EMAIL": "[Contact email]",
  "PRIVACY_CONTACT_EMAIL": "[Privacy contact email]",
  "APPROVED_TOOLS_URL": "[Approved tools web address]",
  "BOARD_NAME": "[Board name]",
  "BOARD_POLICY_NUMBER": "[Policy number]",
  "BOARD_MEETING_DATE": "[Board meeting date]",
  "SUPERINTENDENT_NAME": "[Superintendent name]",
  "MEMO_AUTHOR_NAME": "[Memo author name and title]",
  "STUDENT_HANDBOOK_POLICY": "[Student handbook policy reference]",
  "EMPLOYEE_HANDBOOK_POLICY": "[Employee handbook policy reference]",
  "PROCUREMENT_CONTACT_EMAIL": "[Procurement contact email]",
  "BOARD_APPROVAL_THRESHOLD": "[Board approval dollar threshold]",
  "STATE_NAME": "[State name]"
};
const READER_BRACKET_LABELS = {
  "[Tool Name]": "[Name of approved AI tool]",
  "[target user]": "[Role, such as 5th grade teacher]",
  "[goal]": "[What you want AI to help with]",
  "[rationale tied to district learning goals]": "[How this supports district learning goals]"
};

function readerPlaceholderLabel(key) {
  if (Object.prototype.hasOwnProperty.call(READER_TOKEN_LABELS, key)) {
    return READER_TOKEN_LABELS[key];
  }
  return "[Your " + key.replace(/_/g, " ").toLowerCase() + "]";
}

function renderReaderPlaceholders(source) {
  let out = source
    .replace(/<code>\[District name\]<\/code>\s*\(<code>\{\{DISTRICT_NAME\}\}<\/code>\)/gi, "[Your district name]")
    .replace(/Search the repository for <code>\{\{<\/code> and <code>\[<\/code> placeholders in the templates/g,
      "Search for bracketed fill-in blanks in the templates")
    .replace(/([Ss]earch (?:the entire repository|the repository) for|run a quick search for) <code>\{\{<\/code>/g,
      "$1 any remaining bracketed fill-in blanks, such as [Your district name],")
    .replace(/(<code>\{\{(?:PLACEHOLDER|\.\.\.)\}\}<\/code>|\{\{(?:PLACEHOLDER|\.\.\.)\}\}) (tokens|token|placeholders|placeholder)\b/g,
      (_m, _token, noun) => noun.endsWith("s") ? "bracketed fill-in blanks" : "bracketed fill-in blank")
    .replace(/<code>\{\{(?:PLACEHOLDER|\.\.\.)\}\}<\/code>|\{\{(?:PLACEHOLDER|\.\.\.)\}\}/g, "[Your ...]");

  out = out.replace(/<code>(\[[^<>\n]+\])<\/code>/g, (whole, inner) =>
    Object.prototype.hasOwnProperty.call(READER_BRACKET_LABELS, inner)
      ? '<mark class="ph">' + READER_BRACKET_LABELS[inner] + "</mark>"
      : whole
  );
  out = out.replace(/<code>\s*\{\{([A-Z0-9_]+)\}\}\s*<\/code>/g,
    (_m, key) => '<mark class="ph">' + readerPlaceholderLabel(key) + "</mark>");

  const parts = out.split(/(<!--[\s\S]*?-->|<style\b[^>]*>[\s\S]*?<\/style>|<script\b(?![^>]*type="text\/plain")[^>]*>[\s\S]*?<\/script>|<\/?[a-zA-Z][^>]*>)/gi);
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part) continue;
    let next = part.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_m, key) => readerPlaceholderLabel(key));
    if (i % 2 === 0) {
      for (const [oldValue, newValue] of Object.entries(READER_BRACKET_LABELS)) {
        next = next.split(oldValue).join(newValue);
      }
    } else if (!/^<(?:style|script|!--)/i.test(part)) {
      next = next.replace(/\b((?:aria-label|title|alt|content)=")([^"]*)(")/g, (_m, start, value, end) => {
        let updated = value;
        for (const [oldValue, newValue] of Object.entries(READER_BRACKET_LABELS)) {
          updated = updated.split(oldValue).join(newValue);
        }
        return start + updated + end;
      });
    }
    parts[i] = next;
  }
  out = parts.join("");
  return out;
}

function renderAllReaderPlaceholders() {
  function visit(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === ".git" || entry.name === "node_modules") continue;
      const abs = path.join(dir, entry.name);
      const rel = path.relative(ROOT, abs).split(path.sep).join("/");
      if (rel === "assets/vendor") continue;
      if (entry.isDirectory()) {
        visit(abs);
      } else if (entry.isFile() && entry.name.endsWith(".html")) {
        const before = fs.readFileSync(abs, "utf8");
        const after = renderReaderPlaceholders(before);
        if (after !== before) fs.writeFileSync(abs, after, "utf8");
      }
    }
  }
  visit(ROOT);
}

function main() {
  buildStatePages();
  const mdFiles = listMarkdownFiles();
  const printableLinks = discoverPrintables();
  const navGroups = buildNavGroups(printableLinks);
  const statePagerOrder = loadStatePagerOrder();

  const results = [];
  for (const mdRelPath of mdFiles) {
    const res = convertMarkdownPage(toPosix(mdRelPath), navGroups, statePagerOrder);
    results.push(res);
  }

  renderAllReaderPlaceholders();

  console.log(`Generated ${results.length} HTML files:`);
  for (const r of results) {
    console.log(`  ${r.outHtmlPath}${r.hasMermaid ? " [mermaid]" : ""}`);
  }
}

try {
  main();
} catch (err) {
  console.error("Build failed:", err);
  process.exit(1);
}
