# How to Refresh State Alignment Data

This guide explains how maintainers update the data behind the [State Alignment](index.md) pages covering all 50 U.S. states and the District of Columbia.

## How current is this data?

- Rob Dickson runs a full refresh of the state alignment data every quarter.
- Sources are rechecked right away when a state bill is signed or a rule changes.
- Each state's page shows its last-verified date (look for the **Last verified** date on every jurisdiction page).

For monthly archive snapshots and side-by-side state comparisons, see the [50-state K-12 research dashboard](https://showmerob.com/research/).

## Input Files

The state alignment pages are generated from two JSON files in `data/`:

- **`data/states.json`**: Structured jurisdiction data combining three public sources: Learning Commons Knowledge Graph frameworks and matched ELA and Social Studies standards, state computer science standards links, and K-12 AI Policy Tracker entries.
- **`data/state-crosswalk.json`**: Hand-maintained mapping connecting each alignment category in `data/states.json` to the relevant guides and sections of this starter kit.

Do not edit generated Markdown files in `docs/states/` (other than this file and [State Alignment Sources](sources.md)) directly. Instead, update `data/states.json` or `data/state-crosswalk.json` and rerun the generator.

## 1. Refresh Learning Commons Knowledge Graph Data (CC BY 4.0)

The Learning Commons Knowledge Graph U.S. academic standards dataset is published under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (see the [Learning Commons license page](https://docs.learningcommons.org/knowledge-graph/resources/license) and [dataset documentation](https://docs.learningcommons.org/knowledge-graph/datasets/standards/us-academic-standards)).

> **Note: Open JSONL exports vs. REST API**  
> The Learning Commons REST API requires a free API key. However, the versioned CDN JSONL exports are open static files that can be downloaded directly without an API key using the URL pattern:  
> `https://cdn.learningcommons.org/knowledge-graph/<version>/exports/nodes.jsonl`  
> `https://cdn.learningcommons.org/knowledge-graph/<version>/exports/relationships.jsonl`  
> For example, version `v1.18.0` uses `https://cdn.learningcommons.org/knowledge-graph/v1.18.0/exports/nodes.jsonl`.

**Coverage note:** Learning Commons Knowledge Graph covers Math, English Language Arts (ELA), Science, and Social Studies frameworks for all 50 states and DC. It does not include computer science, technology, digital literacy, or AI standards frameworks.

To refresh the `learning_commons` section of `data/states.json` while keeping existing `cs_standards` and `ai_guidance` fields intact, run from the repository root:

```bash
node tools/refresh-learning-commons.mjs --version v1.18.0
```

Replace `v1.18.0` with a newer Learning Commons Knowledge Graph release tag when available. You can also pass `--data-date YYYY-MM-DD` to record the dataset update date, or `--dir /path/to/exports` to read previously downloaded `nodes.jsonl` and `relationships.jsonl` files locally.

The script streams both JSONL files line by line, filters to current ELA, Social Studies, Math, and Science state frameworks, matches ELA and Social Studies standards against the documented category regular expressions in `tools/refresh-learning-commons.mjs`, and refreshes `match_counts`, up to three CC BY 4.0 examples per category, and framework attribution statements.

## 2. Refresh State K-12 AI Guidance Data

State K-12 AI guidance rows in `data/states.json` come from the K-12 AI Policy Tracker:

- **CSV download:** [https://k12aipolicy.org/data/states.csv](https://k12aipolicy.org/data/states.csv)
- **Website:** [https://k12aipolicy.org/](https://k12aipolicy.org/)
- **Terms:** Free to use with attribution to K-12 AI Policy Tracker (`k12aipolicy.org`). Always verify status, publication dates, and links against official state education agency sources.

When updating `ai_guidance` entries in `data/states.json`, update `sources.ai_guidance.as_of` to match the date of the downloaded CSV and check any state rows marked `needs_review: "True"`.

## 3. Verify State Computer Science Standards

State computer science standards entries (`cs_standards` in `data/states.json`) link directly to official state education agency pages and are cross-checked against the [CSTA and IACE K-12 Computer Science Standards Comparison Report](https://csteachers.org/wp-content/uploads/2026/03/State-K-12-Computer-Science-Standards-Comparison-Report.pdf).

- Where a state does not publish a statewide CS standard, set `status` to `"no statewide standard found"` and `adoption_year` to `null`.
- Where a state publishes CS standards but the adoption year has not been confirmed from the official source, leave `adoption_year` as `null` (the generator displays `"year not confirmed"`).
- Always note that CS adoption years gathered from public summaries should be verified at each linked official source.

## 4. Regenerate Markdown and Static HTML

After updating `data/states.json` or `data/state-crosswalk.json`, regenerate the Markdown files and full static site from the repository root:

```bash
node tools/build-states.mjs
node tools/build-site.mjs
```

Running `node tools/build-site.mjs` also runs `buildStatePages()` automatically before converting all Markdown documents to HTML, so a single `node tools/build-site.mjs` command rebuilds both `docs/states/*.md` and all `.html` files across the site.

[Back to State Alignment](index.md) | [State Alignment Sources and Attribution](sources.md)
