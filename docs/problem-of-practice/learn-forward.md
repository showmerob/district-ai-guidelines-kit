# Phase 3: Learn Forward

**District:** {{DISTRICT_NAME}}  
**School Year:** {{SCHOOL_YEAR}}

There is no single blueprint for testing AI in K-12 schools. What separates productive exploration from chaotic experimentation is **structured, time-bound learning** that builds real local evidence before the district commits to scaling a tool or practice.

Once a priority use case has a clear learning question and a candidate tool has passed [Explore Solutions due diligence](explore-solutions.md), choose a pilot structure that fits your district's size, staffing, and culture.

## At a Glance: The Pilot Learning Cycle

```mermaid
flowchart TD
    A["1. Plan the pilot"] --> B["2. Launch with guardrails"]
    B --> C["3. Collect evidence"]
    C --> D["4. Peer learning"]
    D --> E["5. Synthesize findings"]
    E --> F{"6. Decide"}
    F -->|"Scale"| G["Scale with guidelines and training"]
    F -->|"Pause"| H["Pause and close remaining gaps"]
    F -->|"Sunset"| I["Sunset tool and confirm data deletion"]
    G -->|"Next cycle"| A
    H -->|"Next cycle"| A

    classDef journey fill:#4338CA,stroke:#312E81,color:#FFFFFF
    classDef adopt fill:#166534,stroke:#14532D,color:#FFFFFF
    classDef readiness fill:#92400E,stroke:#78350F,color:#FFFFFF
    classDef sunset fill:#BE123C,stroke:#881337,color:#FFFFFF

    class A,B,C,D,E,F journey
    class G adopt
    class H readiness
    class I sunset
```

*Diagram description: A vertical cyclical flowchart showing the six stages of a structured pilot: Plan the pilot, Launch with guardrails, Collect evidence, Peer learning, Synthesize findings, and Decide. From Decide, three branches lead to Scale (with guidelines and training), Pause (close remaining gaps), or Sunset (end use and confirm data deletion). Scale and Pause loop back to Plan the pilot for the next learning cycle.*

---

## Three Proven Ways to Structure Pilots

Districts can use one approach or combine approaches across the school year.

### 1. Innovation or Exploration Zones
A small, representative set of schools across grade bands serves as a structured incubator for the district's priority use cases. Participating schools receive dedicated coaching, technical support, and clear documentation expectations, then share practical findings with the rest of the district.

- **Best fit when:** You want to test how an AI practice plays out across whole school schedules, departments, and leadership routines before expanding district-wide.
- **Cited example:** As described in Education First's guide, several participating districts have designated a single middle or high school as an innovation zone for AI exploration so the district can study implementation closely in a real school setting and apply those lessons more broadly.

### 2. District-Led Design Sprints
Instead of only testing off-the-shelf vendor software, districts bring educators, instructional leaders, and partners together for a focused sprint to map a priority problem and build lightweight prototype tools or workflows tailored to local needs.

- **Best fit when:** Existing commercial products do not fit your curriculum or workflow, or when your team wants hands-on clarity about what a good solution should actually do before procuring anything.
- **Cited example:** As described in Education First's guide, DSST Public Schools in Denver ran a design sprint anchored in its instructional vision and responsible AI principles. Participants moved through problem mapping, dedicated build time, and share-outs, producing both workable prototypes and sharper strategic clarity.

### 3. Action Research Sprints
Small cohorts of educators test vetted tools tied to a specific priority use case over a short, structured cycle of about **six to eight weeks**. Participants gather classroom evidence on lesson planning, instruction, student work, and workload shifts, meet with peers to compare observations, and write brief takeaways at the end of the cycle.

- **Best fit when:** You want rapid, classroom-grounded evidence across multiple teachers without locking schools into a year-long commitment.
- **Cited example:** As described in Education First's guide, Boston Public Schools ran an AI Fellows program structured around six-week sprints. Cycles moved from onboarding and clarifying the problem of practice, to classroom piloting with peer learning, to a synthesis phase producing short case studies and recommendations on what to scale, refine, or set aside.

---

## Sample Year 1 Learning Calendar

Use this three-season rhythm to keep pilots disciplined and aligned with annual budget and guideline updates.

| Season | Phase Focus | Key Activities | Outputs |
| :--- | :--- | :--- | :--- |
| **Fall Launch** (August to November) | Select pilot model and start Cycle 1 | Finalize [pilot plans](template-pilot-plan.md) for one or two priority use cases; complete privacy sign-off and staff training; inform families; launch the first exploration zone cohort, design sprint, or six-to-eight-week action research sprint. | Signed pilot plans, baseline measures, initial classroom implementation logs, and early technical issue tracking. |
| **Winter Build** (December to February) | Expand learning and run Cycle 2 | Review Cycle 1 takeaways; adjust guardrails, coaching, or tool settings; launch a second sprint or add another priority use case from the learning agenda; share early findings with principals and central office teams. | Mid-year evidence snapshot, refined classroom practices, updated tool inventory, and emerging infrastructure needs. |
| **Spring Synthesize** (March to June) | Complete final cycle and make decisions | Run a final sprint if needed; gather all student work samples, educator workload reflections, HQIM alignment checks, and tech support logs; evaluate each use case and tool against pre-agreed success criteria; present recommendations to leadership and the {{BOARD_NAME}}. | End-of-year evidence summary, formal scale/pause/sunset decisions, updated guidelines and approved tools list, and next year's learning agenda. |

### What You Should Have by Year End

At the close of Year 1, {{DISTRICT_SHORT_NAME}} should have four concrete assets:

1. **Evidence of impact** for each priority use case and piloted tool (including where AI did not help).
2. **Clear recommendations** on what to scale, pause, or sunset.
3. **Educator and school leader insights** on training, classroom routines, and unintended trade-offs.
4. **Documented infrastructure needs** covering privacy workflows, rostering, devices, bandwidth, and ongoing support costs.

---

## Making the Scale, Pause, or Sunset Decision

Every pilot must end with an explicit decision rather than quietly drifting into permanent district use. Review the evidence gathered against your [learning agenda](learning-agenda.md) and [pilot plan](template-pilot-plan.md) success criteria, then place each tested tool or practice into one of three categories:

| Decision | When to Choose It | Required Next Steps |
| :--- | :--- | :--- |
| **Scale** | Evidence shows clear gains in student learning, access, or educator effectiveness; outputs align with HQIM; privacy, equity, and infrastructure checks hold up; and ongoing costs are sustainable. | Add or update the tool on `{{APPROVED_TOOLS_URL}}`, expand professional learning, budget for licensing and support, and publish clear classroom expectations using [Staff Guidelines](../staff-guidelines.md) and [Teacher Classroom Checklist](../teacher-classroom-checklist.md). |
| **Pause** | Results are mixed or promising, but gaps remain in teacher training, curriculum fit, student access, bias safeguards, or technical integration. | Do not expand access yet. Document the specific conditions that must be met before another limited trial, assign owners, and revisit in the next cycle. |
| **Sunset** | Evidence shows weak or negative impact on student learning, added workload without payoff, poor curriculum alignment, unresolved bias or privacy concerns, or unsustainable cost. | Communicate the decision clearly to participating staff, revoke accounts cleanly, confirm vendor deletion of district data per the DPA, and document what you learned so the district does not repeat the same experiment next year. |

---

## Documenting Each Pilot

Before launching any cycle, complete the fillable **[Structured Pilot Plan Template](template-pilot-plan.md)** so schools, central office teams, and families share the same expectations.

## Putting People at the Center

A disciplined AI strategy is not about adopting the newest software first. It is about anchoring the work in a learning agenda rooted in district goals, evaluating tools rigorously before they reach classrooms, and learning through structured pilots that respect evidence. Tools will change every year; thoughtful educators, school leaders, and cross-functional teams drive lasting improvement for students.

## Connecting to Your District Guidelines

As your pilots move toward broader school use, put the full set of starter-kit guardrails in place:

- [Staff Guidelines](../staff-guidelines.md) and [Staff Quick Reference](../quick-reference-staff.md)
- [Student Guidelines](../student-guidelines.md) and [Student Quick Reference](../quick-reference-students.md)
- [K-12 Scope and Sequence](../scope-and-sequence.md)
- [Teacher Classroom Checklist](../teacher-classroom-checklist.md)
- [Family FAQ](../family-faq.md) and [Family Quick Reference](../quick-reference-families.md)
- [Policy Adoption Template](../policy-adoption-template.md) and [Board Memo Template](../board-memo-template.md)
