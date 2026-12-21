# Customizing This Starter Kit

This guide walks a K-12 district through adapting the starter kit into local guidelines and board policy. Plan for a realistic review timeline before publishing so teachers, students, families, and legal counsel can weigh in.

## Start Here: Define Your Problem of Practice First

Before customizing policy templates or approving new software, start with the **[Problem-of-Practice Front Door](docs/problem-of-practice/index.md)**. Asking "should we" and "could we" before "how" helps your cross-functional team inventory existing AI tools, prioritize two or three real teaching and learning use cases, and build a focused [District AI Learning Agenda](docs/problem-of-practice/learning-agenda.md). Once you know what problems you are trying to solve and how you plan to pilot solutions, use the steps below to put clear guardrails around those pilots and any broader rollout.

## Step 1: Replace All Placeholders

Search the entire repository for `{{` and replace each placeholder with your district's information. Every placeholder used in this kit is listed below.

| Placeholder | What to Put Here | Example |
| :--- | :--- | :--- |
| `{{DISTRICT_NAME}}` | Official legal name of your school district | Oak Valley Unified School District |
| `{{DISTRICT_SHORT_NAME}}` | Short name or acronym used in everyday communication | Oak Valley USD |
| `{{SCHOOL_YEAR}}` | Current or upcoming school year | 2026-2027 |
| `{{EFFECTIVE_DATE}}` | Date the guidelines or policy take effect | August 1, 2026 |
| `{{REVIEW_DATE}}` | Target date for the next scheduled annual review | May 1, 2027 |
| `{{CONTACT_EMAIL}}` | General email for technology and AI guidelines questions | edtech@example.k12.us |
| `{{PRIVACY_CONTACT_EMAIL}}` | Email for student data privacy questions and tool approval requests | privacy@example.k12.us |
| `{{APPROVED_TOOLS_URL}}` | Web address of your district's approved software and AI tools list | https://example.k12.us/approved-tools |
| `{{BOARD_NAME}}` | Official name of your governing board | Board of Education |
| `{{BOARD_POLICY_NUMBER}}` | Local policy code assigned to the technology and AI policy | Policy 6163.4 |
| `{{BOARD_MEETING_DATE}}` | Date of the board meeting where the item is presented | June 15, 2026 |
| `{{SUPERINTENDENT_NAME}}` | Name of the Superintendent | Jordan Patel |
| `{{MEMO_AUTHOR_NAME}}` | Name and title of the person submitting the board memo | Samira Lee, Director of Instructional Technology |
| `{{STUDENT_HANDBOOK_POLICY}}` | Reference to your student code of conduct and academic integrity policy | Student Handbook, Section 4 (Academic Integrity) |
| `{{EMPLOYEE_HANDBOOK_POLICY}}` | Reference to your employee acceptable use and personnel policy | Employee Handbook, Policy 4118 |

After replacing placeholders, run a quick search for `{{` across all files to make sure none were missed.

## Step 2: Make Local Policy Decisions

Before sharing drafts for review, decide where your district stands on the items below. These choices vary by state law, union agreements, device programs, and community norms.

### 1. Approved Tools List
- Publish and maintain a single list of district-approved digital tools and AI platforms at `{{APPROVED_TOOLS_URL}}`.
- Clearly separate tools approved for **staff use only** from tools approved for **student use**, noting grade-level restrictions on each tool.
- Decide how staff request a new tool and how long privacy review normally takes (for example, 10 to 15 school days).

### 2. Age-Based Rules
- Set clear thresholds for direct student access to generative AI accounts. Many districts prohibit direct student accounts below age 13 (or require teacher-mediated use in K to 5 and supervised district-managed accounts in 6 to 12).
- Align account rules with federal laws (COPPA, FERPA, CIPA), state student privacy statutes, and vendor terms of service.
- Decide how parent or guardian consent will be collected where required.

> **Note: Google Search without AI for K-5 and under-13 accounts**  
> Following the December 16, 2026 FTC settlement with Google, districts will be able to turn on Google Search without AI Overviews, AI Mode, or Lens for K-12 accounts once Google rolls out the admin controls ([EdTech Current](https://edtechcurrent.com/articles/google-ftc-settlement-schools-search-without-ai)). Until the control is available in your Google Admin console, confirm the current setting with your Google admin and document it in your approved-tools list.

### 3. Privacy Review Process
- Define who signs off on data privacy agreements (DPAs), security reviews, and accessibility checks (such as WCAG 2.1 AA / VPAT review) before a tool is approved.
- Specify what data is never allowed in any external AI tool (student personally identifiable information, IEP and 504 records, discipline records, health data, HR records, and confidential assessments) unless covered by a signed district enterprise agreement that prohibits model training and data retention.

### 4. Assessment Integrity and Consequences
- Decide whether your district uses a shared classroom transparency scale (for example, levels from "no AI allowed" to "AI allowed with disclosure") so students see consistent expectations across classes.
- Clarify your stance on AI detection software. Most districts caution against treating AI detector scores as standalone proof of misconduct because of false positives, especially for multilingual learners.
- Align consequences for misuse with existing academic integrity and employee conduct policies rather than creating an unrelated penalty system. Focus first on re-teaching and restorative responses for students.

### 5. Devices and Screen Time
- Document local rules for personal devices (such as bell-to-bell phone expectations), take-home device hours, and content filtering off campus.
- Set realistic guidance for elementary screen time and offline alternatives.

## Reference Check: National Readiness and Classroom Guidance

Before moving to stakeholder review, your district planning team can cross-check its draft decisions against two national reference sections included in this kit:

- Use the [CoSN/CGCS Readiness Self-Assessment Worksheet](docs/cosn-ai-readiness/self-assessment.md) and [CoSN Readiness Reference](docs/cosn-ai-readiness/index.md) to spot operational, procurement, data governance, technical, security, or legal gaps that sit outside these guideline templates.
- Review the [Common Sense Media AI Guidance Reference](docs/common-sense-media-ai/index.md) (including the [crosswalk](docs/common-sense-media-ai/crosswalk.md)) to pair your local guidelines and scope and sequence with free K-12 AI literacy lessons, teacher courses, independent AI risk assessments, and family outreach guides.

## Step 3: Conduct Stakeholder Review

Guidelines fail when written by one office in isolation. Plan a short, structured review cycle with five groups:

1. **Teachers and instructional staff:** Test the staff guidelines, checklist, and scope and sequence with elementary, middle, high school, special education, and multilingual learner educators. Ask what feels unclear or unrealistic in a normal school day.
2. **Students:** Ask a small group of middle and high school students to read `docs/student-guidelines.md` and `docs/quick-reference-students.md`. Cut jargon and fix anything that reads like legal fine print.
3. **Families:** Share `docs/family-faq.md` and `docs/quick-reference-families.md` with parent groups, including multilingual families. Translate the final family materials into your district's primary home languages.
4. **Legal counsel and bargaining units:** Have legal counsel review `docs/policy-adoption-template.md` for alignment with state law and existing board policies. Consult employee associations where guidelines touch staff evaluation, workload, or working conditions.
5. **School board:** Use `docs/board-memo-template.md` and `docs/policy-adoption-template.md` for first reading, public comment, and adoption. Keep operational procedures (such as tool lists and checklists) in administrative guidelines rather than board policy so they can be updated without a formal board vote each time a tool changes.

## Step 4: Rollout and Training

- **Before school starts:** Publish the adapted guidelines on your district website and distribute the one-page quick references to staff, students, and families.
- **Staff professional learning:** Dedicate time during back-to-school in-service or department meetings to walk through the five technology domains, the classroom checklist, and local privacy rules.
- **Classroom launch:** Have teachers review the student quick reference with students during the first two weeks of school and teach the grade-band lessons from `docs/scope-and-sequence.md`.
- **Ongoing support:** Publicize `{{CONTACT_EMAIL}}` and `{{PRIVACY_CONTACT_EMAIL}}` so staff and families have a clear place to ask questions.

## Step 5: Annual Review Cycle

Technology and state laws change quickly. Build a standing annual review into your district calendar:

- **Winter (January to February):** Collect feedback from teachers, principals, students, and families on what worked and where confusion came up.
- **Spring (March to April):** Review privacy incidents, tool approval requests, and updates to state or federal guidance. Revise the administrative guidelines and scope and sequence as needed.
- **Late Spring (May to June):** Present a brief annual update to the board (and policy revisions only if needed) before `{{REVIEW_DATE}}`. Publish updated materials ahead of the next school year.
