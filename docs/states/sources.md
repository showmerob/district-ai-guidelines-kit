# State Alignment Sources and Attribution

This page lists the public datasets, reports, and official state agency sources used in the [State Alignment](index.md) section of the District AI Guidelines Starter Kit.

## Source List

### 1. Learning Commons Knowledge Graph (CC BY 4.0)

- **Dataset documentation:** [https://docs.learningcommons.org/knowledge-graph/datasets/standards/us-academic-standards](https://docs.learningcommons.org/knowledge-graph/datasets/standards/us-academic-standards)
- **Open JSONL export (version v1.18.0, data updated 2026-12-17):** [https://cdn.learningcommons.org/knowledge-graph/v1.18.0/exports/nodes.jsonl](https://cdn.learningcommons.org/knowledge-graph/v1.18.0/exports/nodes.jsonl)
- **License:** Creative Commons Attribution 4.0 International ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)); see the [Learning Commons Knowledge Graph License Page](https://docs.learningcommons.org/knowledge-graph/resources/license).
- **API and download note:** The Learning Commons REST API requires a free API key, while the versioned CDN JSONL exports (`nodes.jsonl` and `relationships.jsonl`) are openly downloadable without a key.
- **Coverage note:** Learning Commons Knowledge Graph covers Math, English Language Arts (ELA), Science, and Social Studies frameworks for all 50 states and DC. It does not include computer science, technology, digital literacy, or AI standards frameworks. Each individual state page reproduces the full Learning Commons `attributionStatement` for every framework cited on that page.

### 2. K-12 AI Policy Tracker

- **Website:** [https://k12aipolicy.org/](https://k12aipolicy.org/)
- **Structured data feed (`states.csv`, data as of 2026-12-17):** [https://k12aipolicy.org/data/states.csv](https://k12aipolicy.org/data/states.csv)
- **Use and attribution:** Free to use with attribution to K-12 AI Policy Tracker (`k12aipolicy.org`). State K-12 AI guidance, legislation, and model policies change frequently; districts should verify current status against the linked official state agency pages.

### 3. CSTA and IACE K-12 Computer Science Standards Comparison Report and Official State Agency Pages

- **Comparison report:** [CSTA and IACE State K-12 Computer Science Standards Comparison Report (PDF)](https://csteachers.org/wp-content/uploads/2026/03/State-K-12-Computer-Science-Standards-Comparison-Report.pdf)
- **Official state education agency pages:** Linked individually on each jurisdiction's page in [State Alignment](index.md).
- **Verification note:** Computer science standards adoption years shown in this section come from public summaries and should be verified directly at each linked state education agency source. Where an adoption year could not be confirmed, the kit displays `"year not confirmed"`.

### 4. 50-State K-12 Research Dashboard (Companion Reference)

- **Dashboard:** [https://showmerob.com/research/](https://showmerob.com/research/)
- **Topic:** AI Policy & Governance, one of nine tracked K-12 policy topics covering the 50 states, with Washington, D.C. listed separately.
- **December 2026 archive:** 38 states with published statewide guidance.
- **Use:** A companion reference for monthly archive snapshots, side-by-side state comparisons, and links to primary state sources. Each snapshot shows what the research recorded at the time, so verify current rules against the linked original sources.

### 5. Related State Law References

- **Nebraska LB 937 (2026):** Nebraska Legislature Unicameral Update, ["Omnibus education package approved" (April 13, 2026)](https://update.legislature.ne.gov/?p=41022), referenced on [Nebraska (NE)](ne.md) for the K-12 Education Cybersecurity Act (LB 599 provisions).

## Copyright and Independence Notice

- State academic standards statements quoted as short examples (up to three per category per state) are included under the **CC BY 4.0** license provided by Learning Commons Knowledge Graph, with full per-framework attribution reproduced on each state page. Full state standards documents are not copied into this repository; every framework and example links to its official CASE URI or state education agency source.
- AI guidance data is attributed to the **K-12 AI Policy Tracker (`k12aipolicy.org`)**.
- Computer science standards entries link to official state education agency publications and are cross-checked against the **CSTA and IACE K-12 Computer Science Standards Comparison Report**.
- The **50-state K-12 research dashboard** is linked as a companion reference for statewide AI policy.
- This starter kit is an independent open-source resource and is not affiliated with, sponsored by, or endorsed by Learning Commons, K-12 AI Policy Tracker, CSTA, IACE, or any state education agency.

[Back to State Alignment](index.md) | [How to Refresh State Alignment Data](README-data.md)
