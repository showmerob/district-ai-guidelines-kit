# Using This Kit with AI Assistants

AI assistants can help a district team draft, adapt, summarize, and cross-check documents in this kit faster. Used well, they can turn planning notes into first drafts, tailor language for different audiences, and highlight gaps to discuss as a team. Throughout the process, **this kit stays the source of truth, and people make every decision**.

```mermaid
flowchart LR
    A["Kit Markdown files<br/>+ de-identified local notes"] --> B["District-approved<br/>AI assistant"]
    B --> C["First draft, summary,<br/>or gap list"]
    C --> D["Staff, leadership, and<br/>legal review"]
    D --> E["District-ready<br/>publication"]

    classDef source fill:#4338CA,stroke:#312E81,color:#FFFFFF
    classDef assist fill:#0E7490,stroke:#155E75,color:#FFFFFF
    classDef review fill:#92400E,stroke:#78350F,color:#FFFFFF
    classDef publish fill:#166534,stroke:#14532D,color:#FFFFFF

    class A source
    class B,C assist
    class D review
    class E publish
```

*Diagram description: A left-to-right five-step workflow showing how a district team uses an AI assistant with this kit: Kit Markdown files and de-identified local notes go into a district-approved AI assistant, which produces a first draft, summary, or gap list; district staff, leaders, and legal counsel review and edit that output before producing a district-ready publication.*

## Before You Start: Data Privacy Cautions

> **Caution: Protect student, staff, and district data before uploading or pasting anything**
>
> Use only district-approved AI tools and keep sensitive information out of every prompt and file upload.

Before you load any kit files or local notes into an AI assistant, follow these five safeguards:

- **Use district-approved accounts only:** Work inside district-approved enterprise or education accounts (for example, the education or enterprise tiers of these products), not personal consumer accounts.
- **Never upload sensitive or confidential records:** Never upload student personally identifiable information (PII), IEP or 504 records, staff personal data, HR records, or confidential vendor contracts, proposals, or data privacy agreements (DPAs) to consumer tools.
- **Verify data settings with your administrator:** Check the tool's data-use, model-training, and data-retention settings with your district technology or privacy administrator before uploading local working files.
- **Follow district guidelines and state privacy laws:** Follow your district's AI and acceptable use policies alongside federal student privacy laws (such as FERPA and COPPA) and your state's student data privacy laws.
- **Remove identifying details first:** Strip out student names, staff names, email addresses, ID numbers, school-specific incident details, and other identifying information from any notes or drafts before you paste or upload them.

## Humans Review All Output

> **Important: Humans review all output**
>
> AI assistants can misread templates, drop important guardrails, or state outdated rules with confidence. Every AI-generated draft, summary, or gap list must be reviewed and edited by district staff, checked against this kit's source files and your state's current requirements, and reviewed by the appropriate district leaders (and legal counsel where board policies, legal compliance, or contracts are involved) before adoption or sharing.

## Quick-Start Prompt Pack (5 Minutes)

> **Note: Prefer not to use AI?** You do not need an AI assistant to use this kit. Go to [Start Here in 15 Minutes](../start-here.md) to download ready-to-edit Word templates and fill in the blanks directly.

If you want to draft your first district document quickly with a district-approved AI assistant:

1. **Download the one-click [AI Prompt Bundle (.zip)](../downloads/district-ai-guidelines-kit-ai-prompt-bundle.zip)** (includes all 11 core Markdown templates, `CUSTOMIZE.md`, and `README-AI-PROMPTS.txt`).
2. **Upload only the 1 or 2 files you need** into your district-approved AI account (never include student or staff PII).
3. **Copy and paste one quick prompt below**, fill in the bracketed details, and review every line of the output with your team.

### Quick Prompt 1: Tailor Staff Guidelines for Your District

```text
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
```

### Quick Prompt 2: Create a Plain-Language Family FAQ

```text
Using ONLY the uploaded family-faq.md file, draft a clear, welcoming Family FAQ at an 8th-grade reading level that is easy to translate into multiple home languages.

Local context (no PII):
- Grade levels served: [e.g., PreK-12]
- Top family questions we are hearing: [e.g., student data privacy, homework AI rules, elementary screen time]

Rules:
1. Rely only on the uploaded file for privacy commitments, age rules, and classroom expectations.
2. Keep blanks like [Your district name] and [Contact email] intact so our team can fill them in.
3. Avoid jargon and legal fine print while keeping every safeguard accurate.
4. List any local questions that still need a district decision.
```

### Quick Prompt 3: Turn Team Notes into a Problem-of-Practice Draft

```text
Using ONLY the uploaded template-problem-of-practice.md file and the de-identified meeting notes below, draft a completed Problem-of-Practice Statement.

Rules:
1. Follow every section in order, including the "Should We" and "Could We" checks.
2. Mark missing details as [Needs team input] instead of guessing.
3. Do not recommend any AI vendor or software product.
4. Flag any assumptions or equity/privacy risks our team should verify.

De-identified team notes (no student or staff names):
[Paste cleaned notes here]
```

### Quick Prompt 4: Draft a Short Board Memo

```text
Using ONLY the uploaded board-memo-template.md and policy-adoption-template.md files, draft a one-page school board memo for [first reading / final adoption].

Local context (no PII):
- Groups consulted so far: [e.g., teachers, principals, students, families, legal counsel]
- Rollout highlights: [e.g., back-to-school staff training, one-page quick-reference cards, annual review]

Rules:
1. Keep the governance-focused tone and structure of board-memo-template.md.
2. Keep placeholders like [Board name], [Policy number], and [Effective date] clearly marked.
3. Flag where legal counsel or superintendent review is still needed.
4. Do not invent statutes, policy codes, or statistics.
```

Want assistant-specific setup steps (Google Gemini, ChatGPT, Claude, or Microsoft Copilot) and more specialized prompts? Continue reading below.

## Which Files to Load

Because every file in this kit is plain Markdown (`.md`), you can give an assistant clean source text without reformatting. You have three general options for providing files:

1. **Upload or attach Markdown files directly:** Save the `.md` files you need and upload them to your assistant's project, workspace, or chat.
2. **Download the repository as a ZIP file:** From the kit's GitHub page, download the repository as a ZIP archive, unzip it on your computer, and upload only the specific `.md` files needed for the task at hand.
3. **Copy and paste a single document:** For a quick review or when a tool works best with pasted text, open a single `.md` file and paste its contents directly into your prompt.

Load only the files relevant to your current task so the assistant stays focused. Use the table below to choose the right source files.

| Task | Kit Files to Load |
| :--- | :--- |
| **Customize placeholders and local decisions** | [CUSTOMIZE.md](../CUSTOMIZE.md), [docs/index.md](index.md) |
| **Draft staff and student guidelines** | [docs/staff-guidelines.md](staff-guidelines.md), [docs/student-guidelines.md](student-guidelines.md), [CUSTOMIZE.md](../CUSTOMIZE.md) |
| **Adapt student guidance by grade band** | [docs/student-guidelines.md](student-guidelines.md), [docs/quick-reference-students.md](quick-reference-students.md), [docs/scope-and-sequence.md](scope-and-sequence.md) |
| **Draft family communications** | [docs/family-faq.md](family-faq.md), [docs/quick-reference-families.md](quick-reference-families.md) |
| **Complete problem-of-practice worksheets** | [docs/problem-of-practice/index.md](problem-of-practice/index.md), [docs/problem-of-practice/template-problem-of-practice.md](problem-of-practice/template-problem-of-practice.md), [docs/problem-of-practice/template-use-case-prioritization.md](problem-of-practice/template-use-case-prioritization.md), [docs/problem-of-practice/template-learning-agenda.md](problem-of-practice/template-learning-agenda.md), [docs/problem-of-practice/template-pilot-plan.md](problem-of-practice/template-pilot-plan.md) |
| **Summarize CoSN readiness self-assessment results** | [docs/cosn-ai-readiness/self-assessment.md](cosn-ai-readiness/self-assessment.md), [docs/cosn-ai-readiness/readiness-domains.md](cosn-ai-readiness/readiness-domains.md), [docs/cosn-ai-readiness/crosswalk.md](cosn-ai-readiness/crosswalk.md) |
| **Prepare board policy and board memo** | [docs/policy-adoption-template.md](policy-adoption-template.md), [docs/board-memo-template.md](board-memo-template.md), [CUSTOMIZE.md](../CUSTOMIZE.md) |
| **Check a local draft against state alignment** | Your state's page in [docs/states/index.md](states/index.md) (for example, `docs/states/<state-code>.md`), plus [docs/staff-guidelines.md](staff-guidelines.md), [docs/student-guidelines.md](student-guidelines.md), and [docs/scope-and-sequence.md](scope-and-sequence.md) |
| **Connect to literacy or graduate outcomes** | [docs/common-sense-media-ai/index.md](common-sense-media-ai/index.md), [docs/iste-ai-ready-graduate/index.md](iste-ai-ready-graduate/index.md), [docs/teacher-classroom-checklist.md](teacher-classroom-checklist.md) |

## Setting Up Your AI Assistant

> **Note: Vendor-neutral examples**
>
> The assistant families below are listed as common examples used by K-12 teams. This starter kit is independent and does not endorse any specific vendor, product, or tier. Product menus and labels change frequently, so the steps below are written in general terms.

### Google Gemini

Districts using Google tools often work with this kit in two ways: a **Gem** in Gemini for reusable drafting instructions, or **NotebookLM** for source-grounded reading and synthesis.

**Option 1: Create a Gem in Gemini**

1. Sign in with your district-approved Google account and open Gemini.
2. Look for the option to create a new **Gem** (a custom assistant with saved instructions and reference files).
3. Give the Gem a clear name (for example, "District AI Guidelines Drafting Helper") and add short instructions telling it to rely only on the uploaded kit files, keep `{{PLACEHOLDER}}` tokens intact, flag uncertainties, and avoid inventing laws or citations.
4. Look for the option to attach or upload reference files and add the kit `.md` files needed for your task.
5. Save the Gem and start a conversation using one of the starter prompts below.

**Option 2: Use NotebookLM**

1. Sign in with your district-approved Google account and open NotebookLM.
2. Create a new notebook for your district guidelines project.
3. Look for the option to add sources and upload the relevant kit `.md` files (or paste text from specific kit pages if needed).
4. Ask questions, request theme summaries, or compare kit sections using only those uploaded sources.
5. Check the inline source references NotebookLM provides against the kit pages before copying text into a district document.

### ChatGPT

Where a district has **ChatGPT Edu** or **ChatGPT for Teachers**, prefer those district-managed options over personal consumer accounts. Within ChatGPT, you can organize the kit in a **Project** or build a reusable **Custom GPT**.

**Option 1: Create a Project**

1. Sign in with your district-approved account and look for the option to create a new **Project**.
2. Name the project for your district's guidelines work and open the project's files or knowledge area.
3. Upload the kit `.md` files relevant to the documents you are drafting or checking.
4. If the project supports custom instructions, add a short rule to use only the uploaded kit files, keep `{{PLACEHOLDER}}` tokens intact, flag uncertainties, and never invent laws, citations, or statistics.
5. Start separate chats inside the project for each document or task.

**Option 2: Create a Custom GPT**

1. In your district-approved account, look for the option to create or configure a **Custom GPT** (availability depends on your district's workspace settings).
2. Add clear instructions describing your drafting rules (use only uploaded kit files, preserve `{{PLACEHOLDER}}` tokens, list open questions, and do not invent legal citations).
3. Look for the option to upload knowledge files and attach the kit `.md` files.
4. Keep sharing settings restricted to your district team as directed by your administrator, then test the GPT with one starter prompt at a time.

### Claude

In Claude, a **Project** lets your team keep the kit files attached across multiple drafting conversations.

1. Sign in with your district-approved Claude account and look for the option to create a new **Project**.
2. Give the project a descriptive title (for example, "District AI Guidelines Kit") and open the project knowledge section.
3. Upload the kit `.md` files needed for your current phase of work.
4. Add brief project instructions telling Claude to rely only on the uploaded project files, keep all `{{PLACEHOLDER}}` tokens intact, flag anything uncertain or needing a local policy decision, and never invent laws, citations, or statistics.
5. Open a new chat inside the project for each document you want to draft, adapt, or check.

### Microsoft Copilot

Districts using Microsoft 365 can keep the kit files inside their own tenant and ground **Microsoft 365 Copilot** on those files.

1. Upload the kit `.md` files (or only the files for your current task) into a controlled folder in your district's Microsoft 365 environment, such as SharePoint or OneDrive, with permissions limited to your planning team.
2. Sign in to **Microsoft 365 Copilot** with your district work account.
3. Where available in your district's Microsoft 365 setup, look for the option to create a Copilot **agent** or **notebook** grounded on that SharePoint or OneDrive folder (or reference the specific kit files directly in your Copilot prompt).
4. Add instructions telling Copilot to use only the grounded kit files, keep `{{PLACEHOLDER}}` tokens intact, flag gaps or uncertainties, and avoid inventing laws, citations, or statistics.
5. Review all generated drafts inside your district documents and verify every section against the original kit files.

## Starter Prompts

Copy and paste a prompt below into your configured assistant. Replace the bracketed notes (such as `[describe grade span]`) with brief, **de-identified** local context before sending.

### 1. Draft district staff and student AI guidelines from the kit templates

**When to use:** You want a tailored first draft of `docs/staff-guidelines.md` or `docs/student-guidelines.md` aligned to your local decisions while keeping the kit's five-domain structure intact.

```text
Using ONLY the uploaded kit files (specifically docs/staff-guidelines.md, docs/student-guidelines.md, and CUSTOMIZE.md), help me create a first draft of our district's [Staff Guidelines / Student Guidelines].

Local context (no PII):
- Grade levels served: [e.g., K-12]
- Device model: [e.g., 1:1 Chromebooks in grades 3-12, shared classroom carts in K-2]
- Key local priorities to reflect: [e.g., strong privacy guardrails, clear classroom AI permission levels, no standalone AI detectors]

Rules:
1. Base all structure, five-domain categories, and core guardrails strictly on the uploaded kit files.
2. Keep all {{PLACEHOLDER}} tokens intact exactly as written in the kit. Do not invent district names, emails, URLs, or dates.
3. Flag any section where our team needs to make a local policy decision or where you are unsure how to adapt the template.
4. Do not invent laws, regulations, citations, or statistics.
5. End with a short bulleted list of open questions for our district planning team and legal counsel.
```

### 2. Adapt student guidelines and quick-reference cards by grade band

**When to use:** You need age-appropriate versions of student rules and one-page quick references for K to 2, 3 to 5, 6 to 8, or 9 to 12.

```text
Using ONLY the uploaded kit files (specifically docs/student-guidelines.md, docs/quick-reference-students.md, and docs/scope-and-sequence.md), adapt the Student Quick Reference and key student expectations for the [K-2 / 3-5 / 6-8 / 9-12] grade band.

Rules:
1. Match the reading level, tone, and developmental expectations shown for that grade band in docs/scope-and-sequence.md and docs/student-guidelines.md.
2. Keep the adapted quick reference short enough to fit on a single printed page.
3. Keep all {{PLACEHOLDER}} tokens intact exactly as written in the kit.
4. Flag anything you are unsure about, including any age-based account rule or consent requirement that the district must confirm locally.
5. Do not invent laws, citations, or statistics, and do not add rules that contradict the uploaded kit files.
```

### 3. Draft a Family FAQ in plain language

**When to use:** You want a parent- and caregiver-friendly FAQ adapted from `docs/family-faq.md` for your district website, newsletter, or translation packet.

```text
Using ONLY the uploaded kit files (specifically docs/family-faq.md and docs/quick-reference-families.md), draft a plain-language Family FAQ tailored to our district context below.

Local context (no PII):
- Grade levels served: [e.g., PreK-12]
- Top questions families have been asking locally: [e.g., student privacy, homework expectations, screen time in elementary grades]
- Reading level goal: Clear, everyday language suitable for translation into multiple home languages.

Rules:
1. Rely only on the uploaded kit files for policy principles, safeguards, and answers.
2. Keep all {{PLACEHOLDER}} tokens intact exactly as written in the kit.
3. Avoid technical jargon and legalistic phrasing while keeping every privacy and safety commitment accurate.
4. Flag any family question that cannot be answered from the uploaded kit files and needs a local district decision.
5. Do not invent laws, citations, vendor names, or statistics.
```

### 4. Turn problem-of-practice templates into a filled draft from team notes (no PII)

**When to use:** Your cross-functional team held a planning meeting and wants to turn de-identified rough notes into a structured draft of a problem-of-practice worksheet.

```text
Using ONLY the uploaded kit files (specifically docs/problem-of-practice/template-problem-of-practice.md and docs/problem-of-practice/frame-the-problem.md) and the de-identified team notes pasted below, fill out a first draft of the Problem-of-Practice Statement Template.

Rules:
1. Follow every section and table in the uploaded template in order, including the "should we" and "could we" checks.
2. Keep all {{PLACEHOLDER}} tokens intact and leave any blank line or field marked "[Needs team input]" if the notes do not provide that information.
3. Do not recommend specific AI vendors or jump to a software solution in the problem statement.
4. Flag anything you are unsure about, any missing evidence, and any assumptions that the team should verify.
5. Do not invent laws, citations, data points, or statistics.

De-identified team notes (no student or staff names):
[Paste cleaned meeting notes here]
```

### 5. Summarize CoSN readiness self-assessment results into themes

**When to use:** Your team completed the CoSN readiness self-assessment worksheet (with no personal data) and wants a clear theme summary and prioritized next steps for leadership.

```text
Using ONLY the uploaded kit files (specifically docs/cosn-ai-readiness/self-assessment.md, docs/cosn-ai-readiness/readiness-domains.md, and docs/cosn-ai-readiness/crosswalk.md) and our team's de-identified self-assessment ratings below, synthesize our results into an executive summary.

Please organize the summary into:
1. Top strengths across the seven readiness domains.
2. Highest-priority gaps (especially items rated Unknown or Emerging).
3. Suggested near-term focus areas mapped to the matching sections of this starter kit using docs/cosn-ai-readiness/crosswalk.md.
4. Open questions and owners our leadership team needs to confirm.

Rules:
1. Use only the uploaded kit files and the ratings I provide below.
2. Keep any {{PLACEHOLDER}} tokens intact.
3. Flag any rating, domain, or dependency you are unsure about rather than guessing.
4. Do not invent CoSN checklist items, benchmark scores, laws, citations, or statistics.

De-identified self-assessment summary (no individual names):
[Paste domain ratings and high-level team notes here]
```

### 6. Draft a school board memo from the board memo template

**When to use:** You are preparing a first-reading or adoption packet for your governing board using `docs/board-memo-template.md`.

```text
Using ONLY the uploaded kit files (specifically docs/board-memo-template.md, docs/policy-adoption-template.md, and CUSTOMIZE.md), draft a concise school board memo for [first reading / final adoption] based on the local rollout context below.

Local context (no PII):
- Stakeholder groups consulted so far: [e.g., elementary and secondary teachers, principals, library media specialists, student advisory group, parent council]
- Key operational highlights to mention: [e.g., staff training timeline, one-page quick-reference cards, annual review schedule]
- Action requested: [e.g., first reading with feedback / adoption effective next school year]

Rules:
1. Follow the structure and neutral, governance-focused tone of docs/board-memo-template.md.
2. Keep all {{PLACEHOLDER}} tokens (such as {{BOARD_NAME}}, {{BOARD_POLICY_NUMBER}}, {{DISTRICT_NAME}}, {{EFFECTIVE_DATE}}, and {{REVIEW_DATE}}) intact.
3. Note clearly where legal counsel or superintendent review is still required before board submission.
4. Flag anything you are unsure about or any attachment that still needs to be finalized.
5. Do not invent laws, statutory citations, board policy numbers, or statistics.
```

### 7. Check a district draft against the kit and your state's page in `docs/states/`

**When to use:** You already have a draft district AI guideline or policy (de-identified) and want a structured gap list comparing it to this kit and your state's alignment page.

```text
Using ONLY the uploaded kit files (specifically our state's alignment page docs/states/[state-code].md, docs/staff-guidelines.md, docs/student-guidelines.md, docs/scope-and-sequence.md, and docs/policy-adoption-template.md), review the de-identified district draft pasted below and produce a gap-analysis table.

Include columns for:
- Topic or requirement
- What the kit or docs/states/[state-code].md highlights
- What our draft currently covers (or omits)
- Suggested follow-up question for our district team or legal counsel

Rules:
1. Check only against the uploaded kit files and our state's uploaded page in docs/states/.
2. Keep all {{PLACEHOLDER}} tokens intact if you suggest sample edits.
3. Flag any state guidance, law, or standard that needs direct verification against the state education agency's official website and legal counsel.
4. Explicitly state when you are unsure whether a requirement applies or whether the draft satisfies it.
5. Do not invent laws, statutory references, citations, or statistics that are not in the uploaded files.

De-identified district draft:
[Paste draft text here with no personal data]
```

## Tips for Better Results

- **Work on one document at a time:** Asking an assistant to draft one focused document or section produces cleaner structure and makes human verification much easier than requesting an entire handbook in one prompt.
- **Share local context without PII:** Give helpful background such as grade span, device setup, instructional goals, or rollout timeline, while keeping names, emails, student records, and vendor contract terms out of the prompt.
- **Ask for open questions and decision lists:** End prompts by asking for a list of local policy decisions, missing inputs, and items for legal review so nothing slips past your team unnoticed.
- **Compare side by side against the kit:** Place the AI draft next to the original kit Markdown file and check that core guardrails (privacy rules, age thresholds, human judgment, and avoidance of standalone AI detectors) were not watered down or removed.
- **Verify state and legal references directly:** Treat AI gap lists as a starting checklist only. Confirm state guidance, statutes, and standards directly from official state agency links and with district legal counsel.

## Related

- [Customizing This Starter Kit](../CUSTOMIZE.md): Complete placeholder table, local policy decisions, stakeholder review, and annual review cycle.
- [Kit Overview](index.md): The five technology domains and how every document in the kit fits together.
- [Problem-of-Practice Front Door](problem-of-practice/index.md): Framing the problem, team setup, tool inventory, learning agenda, and pilot templates.
- [Staff Guidelines](staff-guidelines.md) and [Student Guidelines](student-guidelines.md): Full audience-specific guidelines across all five domains.
- [Family and Parent FAQ](family-faq.md): Plain-language answers for parents and caregivers.
- [Board Memo Template](board-memo-template.md) and [Policy Adoption Template](policy-adoption-template.md): School board governance and adoption templates.
- [CoSN Readiness Self-Assessment Worksheet](cosn-ai-readiness/self-assessment.md): Seven-domain team readiness worksheet.
- [State Alignment: All 50 States and DC](states/index.md): State K-12 AI guidance, CS standards, and Learning Commons standards crosswalks.
