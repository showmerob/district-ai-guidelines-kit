# Contributing

Contributions from K-12 educators, administrators, librarians, technology staff, parents, students, and policy practitioners are welcome.

## How to Suggest Changes

- **Small fixes:** Open a pull request for typos, broken links, unclear phrasing, or formatting fixes.
- **Substantive updates:** Open an issue first to describe the gap or proposed change, such as a missing classroom scenario, an accessibility improvement, or a scope and sequence adjustment.
- **District adaptations:** If you adapted the kit for your own district, keep district-specific details in your own fork. Share back only improvements that work for any K-12 district.

## What Good Contributions Look Like

- Grounded in real K-12 school practice (classroom workflows, family communication, board adoption, student support).
- Practical and concrete rather than theoretical.
- Easy to print, skim, and adapt without special software.
- Consistent across related documents (for example, if you add a domain expectation in `docs/staff-guidelines.md`, check whether `docs/quick-reference-staff.md` or `docs/scope-and-sequence.md` needs a matching update).

## Style Rules

Follow these rules in every file:

1. **Plain, practitioner voice.** Write like a clear colleague. Use short paragraphs and everyday words.
2. **No hype or marketing language.** Avoid buzzwords, sales phrasing, or predictions about the future of technology.
3. **Keep everything district-neutral.** Never include the name of a real school district, real school, real employee, vendor endorsement, or state-specific mandate unless clearly marked as an optional placeholder. Use standard placeholders like `{{DISTRICT_NAME}}` and `{{EFFECTIVE_DATE}}`.
4. **No em dashes or en dashes.** Do not use the em dash or en dash characters anywhere. Use commas, periods, or parentheses instead. Use "to" for ranges (for example, "K to 2") or standard hyphens where appropriate (for example, "K-12" or "one-page").
5. **Static Markdown only.** Do not add build tools, JavaScript frameworks, or external dependencies.
6. **Keep one-page references to one page.** If you add a line to a quick-reference file, trim or tighten elsewhere so it still fits on one printed page.

## Google Docs and Google Sheets Copies

Template pages include a "Make a Google Docs copy" button. Each button opens the matching native Google Doc in the shared Google Drive folder [K-12 Toolkits Editable Templates](https://drive.google.com/drive/folders/1jZ1i-xzju28hl9Fc5HghKKdTjDM1gt_P), where a visitor can save a personal copy.

The mapping from each template to its Drive file ID lives in `data/google-drive-copies.json`, and `tools/build-site.mjs` reads it when it builds the pages.

Keep the Drive copies in sync: whenever a template changes, update the matching Google Doc or Google Sheet in that folder (for example, upload the rebuilt Word or Excel file and replace the contents, keeping the same file so its ID and link stay the same). If a Drive file is replaced with a new ID, update `data/google-drive-copies.json` and rebuild the site with `node tools/build-site.mjs`.

Coding agents should follow the same rule in AGENTS.md. `tools/build_downloads.py` warns when a downloadable template has no Drive ID mapped.

If a change alters the steps, buttons, page layout, or wording shown in the walkthrough video, flag that the walkthrough video needs a refresh. The refreshed video must be approved before it replaces the published one.

## License Agreement

By submitting a contribution to this repository, you agree that your written content is licensed under CC BY 4.0 (see [LICENSE-CONTENT.md](LICENSE-CONTENT.md)) and any code or HTML is licensed under the MIT License (see [LICENSE](LICENSE)).
