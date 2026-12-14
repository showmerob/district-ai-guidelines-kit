# Phase 1: Frame the Problem

**District:** {{DISTRICT_NAME}}  
**School Year:** {{SCHOOL_YEAR}}

Before evaluating software demos or writing pilot plans, district leaders need shared agreement on what problem they are trying to solve. Framing the problem keeps AI work anchored to classroom priorities instead of vendor pitches.

This guide covers writing a problem-of-practice statement and the first three steps of Phase 1: assembling a cross-functional team, conducting a current-state AI tool inventory, and defining and prioritizing use cases. The fourth step, building your district AI learning agenda, is covered in [learning-agenda.md](learning-agenda.md).

## At a Glance: Four Steps to Frame the Problem

```mermaid
flowchart LR
    S1["1. Cross-functional team"] --> S2["2. AI tool inventory"]
    S2 --> S3["3. Prioritize use cases"]
    S3 --> S4["4. Learning agenda"]

    classDef journey fill:#4338CA,stroke:#312E81,color:#FFFFFF
    class S1,S2,S3,S4 journey
```

*Diagram description: A left-to-right four-step flowchart showing the Phase 1 sequence: Step 1 builds a cross-functional team, Step 2 maps existing tools in an AI tool inventory, Step 3 defines and prioritizes two or three use cases, and Step 4 synthesizes those outputs into a district AI learning agenda.*

---

## Start With a Problem-of-Practice Statement

A problem of practice is a concrete, observable gap in teaching, learning, or school operations that matters to student outcomes and falls within the district's control to improve. It describes a challenge without naming a software product as the answer.

For example, "we need an AI writing assistant" is a tool request, not a problem of practice. A problem of practice sounds more like: "In grades 6 to 8, students receive limited actionable feedback on early essay drafts because teachers carry large class loads, resulting in uneven revision quality across classrooms."

Before moving forward on any challenge, test it against two gatekeeping questions:

- **Should we explore AI here?** Does this challenge connect directly to district academic priorities, and could AI help without replacing essential student thinking or educator judgment?
- **Could we explore AI here?** Do our privacy rules, devices, network reliability, and curriculum materials allow a safe, equitable test?

Use the fillable [Problem-of-Practice Statement Template](template-problem-of-practice.md) to document candidate challenges clearly before discussing tools.

---

## Step 1: Assemble a Cross-Functional Team

AI decisions fail when they live inside a single department. Technology offices cannot judge instructional rigor on their own, and curriculum teams cannot evaluate data security or system integration alone. Districts that make steady progress bring four core perspectives to the same table:

- **Teaching and learning leaders** set the instructional bar. They check alignment to academic standards, grade-level rigor, and high-quality instructional materials (HQIM).
- **Technology and data leaders** oversee privacy, security, device readiness, compatibility, and data infrastructure.
- **School leaders (principals and instructional coaches)** test whether ideas are realistic within school schedules, staffing, and coaching structures.
- **Classroom teachers** ground every conversation in daily classroom reality, student needs, and practical workload trade-offs.

Depending on district size, you may also consult special education, multilingual learner leads, legal counsel, procurement, and communications staff at key checkpoints.

### What Makes the Team Effective

A working group is more than an advisory committee that meets twice a year. Set it up with three practical commitments:

1. **Shared ownership:** Teaching and learning and technology co-lead the work rather than handing decisions back and forth.
2. **Protected collaboration time:** Put regular working sessions on the calendar so team members are not squeezing this work in after hours.
3. **Clear decision authority:** Define upfront that this team is empowered to evaluate evidence and recommend to executive leadership what the district should scale, pause, or sunset.

---

## Step 2: Conduct a Current-State AI Tool Inventory

In almost every school district, AI is already in use before any formal pilot begins. Existing learning platforms add generative AI buttons overnight, curriculum publishers embed automated assistants, and staff or students experiment with free web tools on their own.

Before adding anything new, map what is already happening across {{DISTRICT_SHORT_NAME}}.

### Suggested Inventory Process

1. **Optional short staff pulse survey:** Send a brief, non-punitive survey asking teachers and staff which tools with AI features they currently use, how they use them, and where they run into friction. Make clear the goal is learning and support, not catching people in violation.
2. **Team pre-work:** Ask each cross-functional team member to list every known district-purchased platform, curriculum tool, or informal AI tool active in their area using the inventory table below.
3. **60-minute inventory review meeting:** Bring the team together to combine lists and sort what you find:
   - Identify overlaps, duplicate spending, and unaddressed instructional gaps.
   - Group each tool into one of three buckets: **(a) working well and worth studying**, **(b) redundant or unclear value**, or **(c) concerning or a candidate to sunset** (due to privacy, cost, or weak fit).
   - Flag infrastructure bottlenecks (rostering, login friction, bandwidth, device limits, or data silos) and assign a named owner to each issue.
4. **Produce two concrete outputs:** An annotated inventory that stays updated, and two or three clear focus areas where deeper inquiry makes sense.

### Current-State AI Tool Inventory Template

Copy this table into a shared worksheet for your pre-work and 60-minute review session.

| Initiative or Tool | Owner (Office / Role) | Purpose and Instructional Alignment | Users or Beneficiaries | Observed Impact to Date | Wins | Challenges | Infrastructure Dependencies (Data, Devices, Interoperability) | Triage Category (Study / Redundant / Sunset) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| | | | | | | | | |
| | | | | | | | | |
| | | | | | | | | |
| | | | | | | | | |

---

## Step 3: Define and Prioritize Use Cases

A use case translates a broad problem of practice into a specific, testable application of AI written from the user's point of view. It names who benefits, what task AI supports, and why that matters to district strategy.

Use a consistent plain-language format:

> **"As a [target user], I want AI to [goal] so that [rationale tied to district learning goals]."**

Examples of well-formed use case statements:

- *"As a middle school science teacher, I want AI to help adapt lab background readings to multiple reading levels while preserving key vocabulary so that multilingual learners can engage in the same grade-level investigation."*
- *"As a high school English teacher, I want AI to help generate structured revision questions tied to our district rubric so that students receive faster formative feedback on early drafts without the tool rewriting their work."*

### 90-Minute Prioritization Protocol

Run a structured 90-minute workshop with your cross-functional team to narrow down where the district will focus first:

1. **Pre-work (shared 1 week ahead):** The facilitator sends {{DISTRICT_SHORT_NAME}}'s current teaching and learning priorities. Each participant prepares three to five problems of practice tied to those goals.
2. **Re-anchor on district goals (10 minutes):** Briefly review the district's academic priorities so everyone evaluates ideas against the same north star.
3. **Share problems of practice (20 minutes):** Each participant shares their top problems briefly, focusing on observed student or teacher needs rather than tools.
4. **Cluster into themes (20 minutes):** Group similar challenges on a shared board or document to surface common patterns across schools and grade bands.
5. **Vote to narrow focus (15 minutes):** Give each participant a limited number of votes to select three to five high-priority focus areas.
6. **Draft use case statements (25 minutes):** For each selected focus area, write one clear "As a..., I want AI to..., so that..." statement and note why it matters to district academic strategy.

Keep the priority list short. Trying to chase ten use cases at once spreads coaching, privacy review, and evaluation too thin.

### Score and Rank Your Candidates

After the workshop, evaluate your candidate use cases systematically using the [Use Case Prioritization Matrix](template-use-case-prioritization.md). It scores each candidate on alignment to district goals, expected impact, feasibility, equity and privacy risk, and evidence needed so your team can narrow down to two or three focus areas for the year.

---

## Next Step

Once your team has an annotated tool inventory and a short list of prioritized use cases, synthesize them into a single north star in **[Step 4: Craft a District AI Learning Agenda](learning-agenda.md)**.
