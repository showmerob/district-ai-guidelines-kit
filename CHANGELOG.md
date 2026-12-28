# Changelog

All notable changes to the District AI Guidelines Starter Kit are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### December 28, 2026

#### Added
- **How current is this data?:** Added a plain-language data currency section to `docs/states/index.md` (via `tools/build-states.mjs`) and `docs/states/README-data.md` documenting quarterly full refreshes, immediate rechecks when state bills or rules change, and per-state last-verified dates.
- **Nebraska LB 937 (2026):** Added a data-driven "Related state law" subsection to `docs/states/ne.md` summarizing LB 937 (2026) and the LB 599 K-12 Education Cybersecurity Act provisions from the Nebraska Legislature Unicameral Update (April 13, 2026), keeping Nebraska's AI guidance status as "none found".
- **Florida Rule 6A-1.0957 rule development notice:** Added a data-driven note on `docs/states/fl.md` for the December 18, 2026 Florida Administrative Register Notice of Rule Development (notice 31734634), noting that the October 29, 2026 adopted rule and July 1, 2027 adoption deadline still stand.
- **Google Search without AI notes (PR #1):** Added notes in `CUSTOMIZE.md`, `docs/staff-guidelines.md`, and `docs/scope-and-sequence.md` about upcoming Google Admin controls for Google Search without AI Overviews, AI Mode, or Lens following the December 16, 2026 FTC settlement.

#### Changed
- **Learning Commons v1.18.0 and Florida 18 requirements (PR #1):** Refreshed Learning Commons Knowledge Graph data to v1.18.0 (data updated 2026-12-17), updated K-12 AI Policy Tracker metadata to 2026-12-17, and expanded Florida Rule 6A-1.0957 details (final rule ID 31488060, 18 minimum policy requirements, and summary).
- **Minnesota AI guidance date:** Updated Minnesota Department of Education AI guidance publication date to June 2026 (`2026-06`) and `last_verified` to `2026-12-22`.

#### Fixed
- **Maryland AI guidance link:** Replaced the broken MSDE PDF link (404) with the verified working MSDE PDF URL `https://msde.maryland.gov/media/17968`.

## [1.3.0] - 2026-12-16

### Added
- New guide for using the kit with AI assistants (`docs/using-with-ai-tools.md`), covering data privacy cautions, mandatory human and legal review, which kit files to load, general setup steps for Google Gemini (Gems and NotebookLM), ChatGPT (Projects, Custom GPTs, ChatGPT Edu, and ChatGPT for Teachers), Claude (Projects), and Microsoft Copilot (Microsoft 365 Copilot, agents, and notebooks), plus seven kit-specific starter prompts and drafting tips.
- Navigation and index links to `docs/using-with-ai-tools.md` across `README.md`, `docs/index.md`, `index.html`, and site navigation (`tools/build-site.mjs`).

### Fixed
- State alignment pages: replaced about 500 dead standards links (CASE records on the bare satchelcommons.com host now return 404). Each record now points to a verified working CASE record (the state's own Satchel Commons or CommonGood host where it still exists, otherwise the public OpenSALT CASE resolver). Where a record no longer exists anywhere, the link goes to the state education agency's official standards page.
- tools/refresh-learning-commons.mjs now applies data/case-link-map.json so a data refresh does not bring the dead links back.

## [1.2.0] - 2026-12-13

### Added
- New State alignment section (`docs/states/`) covering all 50 U.S. states and the District of Columbia (`docs/states/index.md` plus 51 individual jurisdiction pages `docs/states/<code>.md`).
- Interactive color-coded 51-jurisdiction tile grid map, national summary table, and sortable, filterable jurisdiction table on `docs/states/index.md`, paired with a plain-language "How this alignment works" explanation noting that Learning Commons Knowledge Graph covers ELA, Math, Science, and Social Studies only and does not include computer science, technology, digital literacy, or AI standards.
- Hand-authored kit crosswalk (`data/state-crosswalk.json`) mapping the five Learning Commons alignment categories (emphasizing explicit AI references and each state's K-12 AI guidance) to Student Guidelines, Staff Guidelines, K-12 Scope and Sequence, quick-reference cards, Teacher Classroom-Use Checklist, Family FAQ, Common Sense Media AI Literacy, CoSN K-12 AI Readiness, ISTE+ASCD AI-Ready Graduate Outcomes, and Policy Adoption Template.
- State page generator (`tools/build-states.mjs`) integrated into `tools/build-site.mjs`, streaming Learning Commons refresh script (`tools/refresh-learning-commons.mjs`), data refresh documentation (`docs/states/README-data.md`), and state alignment sources and attribution page (`docs/states/sources.md`).
- State alignment navigation links and credits for Learning Commons Knowledge Graph (CC BY 4.0), K-12 AI Policy Tracker (`k12aipolicy.org`), and the CSTA and IACE K-12 Computer Science Standards Comparison Report across `index.html`, `README.md`, `docs/index.md`, and site navigation.

## [1.1.0] - 2026-12-13

### Added
- New Graduate Outcomes section (`docs/iste-ai-ready-graduate/`) anchored in the ISTE+ASCD Profile of an AI-Ready Graduate, including an overview page, kit crosswalk with suggested K-12 grade-band alignment, and official sources page.
- Original accessible SVG graphic (`assets/iste-profile.svg`) and Mermaid diagrams connecting the six student roles to the kit's K-12 progression and core documents.
- Graduate outcomes anchor links in `README.md`, `docs/index.md`, `docs/scope-and-sequence.md`, `docs/student-guidelines.md`, the landing page (`index.html`), and site navigation, plus ISTE+ASCD and Britebound attribution and independence notices.

### Fixed
- Replaced literal `sources.md` link labels across the CoSN readiness, Common Sense Media literacy, and problem-of-practice sections with descriptive page labels.

## [1.0.0] - 2026-12-13

### Added
- First public release of the district-neutral District AI Guidelines Starter Kit.
- Problem-of-practice front door (`docs/problem-of-practice/`), framing guide, learning agenda guide, vendor due diligence guide, pilot guide, and fillable planning templates.
- Core staff and student guidelines, K-12 scope and sequence, teacher classroom checklist, family FAQ, school board policy and memo templates, and one-page quick-reference cards and worksheets.
- Supporting reference sections for CoSN and CGCS K-12 Generative AI Readiness and Common Sense Media AI literacy resources.
- Visual roadmap, five-domains graphic, diagrams, and published static site.
