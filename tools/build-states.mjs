#!/usr/bin/env node
/**
 * Generates Markdown pages under docs/states/ from data/states.json
 * and data/state-crosswalk.json.
 *
 * Run standalone from the repository root: node tools/build-states.mjs
 * Or import { buildStatePages } from "./build-states.mjs"
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const LEVELS = ["K", "1-2", "3-5", "6-8", "9-12"];
const SUBJECT_ORDER = [
  "English Language Arts",
  "Social Studies",
  "Mathematics",
  "Science"
];

/**
 * 11-column by 8-row U.S. geographic tile grid coordinates (col, row), 1-indexed.
 * Covers all 50 states plus DC (51 jurisdictions).
 */
const TILE_GRID_POSITIONS = {
  AK: [1, 1],
  ME: [11, 1],

  WI: [6, 2],
  VT: [10, 2],
  NH: [11, 2],

  WA: [1, 3],
  ID: [2, 3],
  MT: [3, 3],
  ND: [4, 3],
  MN: [5, 3],
  IL: [6, 3],
  MI: [7, 3],
  NY: [9, 3],
  MA: [10, 3],

  OR: [1, 4],
  NV: [2, 4],
  WY: [3, 4],
  SD: [4, 4],
  IA: [5, 4],
  IN: [6, 4],
  OH: [7, 4],
  PA: [8, 4],
  NJ: [9, 4],
  CT: [10, 4],
  RI: [11, 4],

  CA: [1, 5],
  UT: [2, 5],
  CO: [3, 5],
  NE: [4, 5],
  MO: [5, 5],
  KY: [6, 5],
  WV: [7, 5],
  VA: [8, 5],
  MD: [9, 5],
  DE: [10, 5],

  AZ: [2, 6],
  NM: [3, 6],
  KS: [4, 6],
  AR: [5, 6],
  TN: [6, 6],
  NC: [7, 6],
  SC: [8, 6],
  DC: [9, 6],

  OK: [4, 7],
  LA: [5, 7],
  MS: [6, 7],
  AL: [7, 7],
  GA: [8, 7],

  HI: [1, 8],
  TX: [4, 8],
  FL: [8, 8]
};

function cleanText(str) {
  if (str == null) return "";
  return String(str)
    .replace(/<\/?(?:div|p|br|span)[^>]*>/gi, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\r?\n+/g, " ")
    .replace(/\s+[\u2013\u2014]\s+/g, ": ")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeTableCell(str) {
  return cleanText(str).replace(/\|/g, "\\|");
}

function escapeHtmlAttr(str) {
  return cleanText(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function relFromStatesDir(kitPath) {
  const hashIdx = kitPath.indexOf("#");
  const filePart = hashIdx === -1 ? kitPath : kitPath.slice(0, hashIdx);
  const hashPart = hashIdx === -1 ? "" : kitPath.slice(hashIdx);
  const rel = path.posix.relative("docs/states", filePart);
  return `${rel}${hashPart}`;
}

function getAiBucket(status) {
  const s = (status || "").toLowerCase();
  if (s === "policy or law") {
    return {
      key: "policy",
      shortLabel: "Policy or law",
      badgeClass: "state-badge--policy",
      tileClass: "state-tile--policy"
    };
  }
  if (s.startsWith("official guidance issued")) {
    return {
      key: "guidance",
      shortLabel: "Official guidance",
      badgeClass: "state-badge--guidance",
      tileClass: "state-tile--guidance"
    };
  }
  if (s === "in development" || s.startsWith("resources only")) {
    return {
      key: "developing",
      shortLabel: s === "in development" ? "In development" : "Resources only",
      badgeClass: "state-badge--developing",
      tileClass: "state-tile--developing"
    };
  }
  return {
    key: "none",
    shortLabel: "None found",
    badgeClass: "state-badge--none",
    tileClass: "state-tile--none"
  };
}

function capitalizeFirst(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatAiStatusLabel(status) {
  return capitalizeFirst(cleanText(status || "none found"));
}

function formatPubDate(pubDate) {
  const cleaned = cleanText(pubDate);
  if (!cleaned || cleaned.toLowerCase() === "unknown") {
    return "date not listed";
  }
  return cleaned;
}

function sumMatchCounts(matchCounts) {
  let total = 0;
  for (const val of Object.values(matchCounts || {})) {
    total += Number(val) || 0;
  }
  return total;
}

function sumCategoryCount(matchCounts, categoryKey) {
  let total = 0;
  for (const level of LEVELS) {
    total += Number((matchCounts || {})[`${categoryKey}|${level}`]) || 0;
  }
  return total;
}

function formatLevelLabel(level) {
  return level === "K" ? "K" : level.replace("-", " to ");
}

function formatCsSummaryCell(cs) {
  const isPublished = cs.status === "state published standards";
  const yearText = cs.adoption_year != null ? String(cs.adoption_year) : "year not confirmed";
  if (isPublished) {
    return `[State published (${yearText})](${cs.source_url})`;
  }
  return `[No statewide standard found](${cs.source_url})`;
}

function formatAiSummaryCell(ag) {
  const label = formatAiStatusLabel(ag.status);
  const pub = formatPubDate(ag.publication_date);
  const datePart = pub !== "date not listed" ? ` (${pub})` : "";
  return `[${label}${datePart}](${ag.source_url})`;
}

function buildIndexMarkdown(statesData, crosswalk) {
  const statesByName = [...statesData.states].sort((a, b) => a.name.localeCompare(b.name));
  const sources = statesData.sources;

  // Validate tile grid completeness
  const stateByCode = new Map(statesData.states.map((s) => [s.code, s]));
  for (const s of statesData.states) {
    if (!TILE_GRID_POSITIONS[s.code]) {
      throw new Error(`Missing tile grid position for state code: ${s.code}`);
    }
  }
  for (const code of Object.keys(TILE_GRID_POSITIONS)) {
    if (!stateByCode.has(code)) {
      throw new Error(`Unexpected tile grid code not in states.json: ${code}`);
    }
  }

  // Compute summary counts
  let totalMatches = 0;
  let csPublishedCount = 0;
  let csNoneCount = 0;
  let aiPolicyCount = 0;
  let aiGuidanceCount = 0;
  let aiDevOrResCount = 0;
  let aiNoneCount = 0;
  let aiCatStatesCount = 0;

  for (const s of statesByName) {
    const mc = s.learning_commons.match_counts || {};
    totalMatches += sumMatchCounts(mc);
    if (sumCategoryCount(mc, "ai") > 0) aiCatStatesCount++;

    if (s.cs_standards.status === "state published standards") csPublishedCount++;
    else csNoneCount++;

    const bucket = getAiBucket(s.ai_guidance.status).key;
    if (bucket === "policy") aiPolicyCount++;
    else if (bucket === "guidance") aiGuidanceCount++;
    else if (bucket === "developing") aiDevOrResCount++;
    else aiNoneCount++;
  }

  // Render tile grid HTML (links to lowercase .md; build-site.mjs rewrites relative .md to .html)
  const tileEntries = Object.entries(TILE_GRID_POSITIONS)
    .sort((a, b) => a[1][1] - b[1][1] || a[1][0] - b[1][0])
    .map(([code, [col, row]]) => {
      const s = stateByCode.get(code);
      const aiBucket = getAiBucket(s.ai_guidance.status);
      const hasCs = s.cs_standards.status === "state published standards";
      const total = sumMatchCounts(s.learning_commons.match_counts);
      const csLabel = hasCs
        ? `State published CS standards (${s.cs_standards.adoption_year != null ? s.cs_standards.adoption_year : "year not confirmed"})`
        : "No statewide CS standard found";
      const titleText = `${s.name} (${s.code}): AI guidance ${s.ai_guidance.status}; ${csLabel}; ${total} Learning Commons ELA and Social Studies standards`;
      const cls = `state-tile ${aiBucket.tileClass}${hasCs ? "" : " state-tile--no-cs"}`;
      const marker = hasCs ? "" : '<span class="state-tile-marker" aria-hidden="true">*</span>';
      return `    <a class="${cls}" href="${code.toLowerCase()}.md" style="grid-column:${col};grid-row:${row};" title="${escapeHtmlAttr(titleText)}" aria-label="${escapeHtmlAttr(titleText)}"><span class="state-tile-code">${code}</span>${marker}</a>`;
    });

  const tileGridHtml = [
    '<div class="state-map-legend" aria-label="Map color key">',
    '  <span class="state-legend-item"><span class="state-legend-swatch state-tile--policy" aria-hidden="true"></span>AI policy or law (' + aiPolicyCount + ')</span>',
    '  <span class="state-legend-item"><span class="state-legend-swatch state-tile--guidance" aria-hidden="true"></span>Official AI guidance (' + aiGuidanceCount + ')</span>',
    '  <span class="state-legend-item"><span class="state-legend-swatch state-tile--developing" aria-hidden="true"></span>In development or resources only (' + aiDevOrResCount + ')</span>',
    '  <span class="state-legend-item"><span class="state-legend-swatch state-tile--none" aria-hidden="true"></span>No statewide AI guidance found (' + aiNoneCount + ')</span>',
    '  <span class="state-legend-item"><span class="state-legend-swatch state-legend-swatch--nocs" aria-hidden="true">*</span>Dashed border + asterisk: no statewide CS standard found (' + csNoneCount + ')</span>',
    '</div>',
    '<div class="state-map-wrap" role="region" aria-label="Color-coded tile grid map of all 50 states and DC" tabindex="0">',
    '  <div class="state-tile-grid">',
    ...tileEntries,
    '  </div>',
    '</div>'
  ].join("\n");

  const tableRows = statesByName.map((s) => {
    const codeLower = s.code.toLowerCase();
    const total = sumMatchCounts(s.learning_commons.match_counts);
    const aiMatches = sumCategoryCount(s.learning_commons.match_counts, "ai");
    const lcSummary =
      aiMatches > 0
        ? `Aligned (${total} ELA and SS; ${aiMatches} explicit AI)`
        : `Aligned (${total} ELA and SS)`;
    const csCell = formatCsSummaryCell(s.cs_standards);
    const aiCell = formatAiSummaryCell(s.ai_guidance);
    return `| [${escapeTableCell(s.name)} (${s.code})](${codeLower}.md) | ${lcSummary} | ${csCell} | ${aiCell} |`;
  });

  const categoryRows = crosswalk.category_order.map((catKey) => {
    const cfg = crosswalk.categories[catKey];
    const links = cfg.kit_sections
      .slice(0, 4)
      .map((sec) => `[${sec.title}](${relFromStatesDir(sec.path)})`)
      .join(", ");
    const label = cfg.priority ? `**${cfg.label}**` : cfg.label;
    return `| ${label} | ${escapeTableCell(cfg.kit_focus)} | ${links} |`;
  });

  return [
    "# State Alignment: All 50 States and DC",
    "",
    "> **Reference page for your state:** These state pages show how this kit connects to each state's standards and laws. The editable district templates are the same for every state. Start with [Start here in 15 minutes](../../start-here.md) or download the [Starter Word Kit (.zip)](../../downloads/district-ai-guidelines-kit-starter-word-kit.zip), then use your state's page to add local requirements.",
    "",
    "This section connects the District AI Guidelines Starter Kit to public standards and AI policy references across all 50 U.S. states and the District of Columbia. Select your state below to see its current K-12 AI guidance or law, computer science standards, and related English Language Arts (ELA) and Social Studies standards mapped directly to sections of this kit.",
    "",
    "> **Note: How this alignment works**  ",
    "> **Learning Commons Knowledge Graph covers Math, English Language Arts (ELA), Science, and Social Studies frameworks for all 50 states and DC. It does NOT include computer science, technology, digital literacy, or AI standards.**  ",
    "> Because no single public dataset covers every dimension of K-12 AI policy and standards, each state page combines three clearly labeled sources:  ",
    "> 1. **State K-12 AI guidance and policy** from the [K-12 AI Policy Tracker](https://k12aipolicy.org/) (data as of " + cleanText(sources.ai_guidance.as_of) + ").  ",
    "> 2. **State computer science standards** linked to official state education agency pages and cross-checked against the [CSTA and IACE K-12 Computer Science Standards Comparison Report](" + sources.cs_standards.report + "). Adoption years come from public summaries and should be verified at each linked source.  ",
    "> 3. **Related ELA and Social Studies standards** matched across each state's current frameworks in the [Learning Commons Knowledge Graph](" + sources.learning_commons.docs + ") (" + cleanText(sources.learning_commons.version) + ", CC BY 4.0).",
    "",
    "## Summary Across 51 Jurisdictions",
    "",
    "| Alignment Indicator | Count (of 51) | Details |",
    "| :--- | ---: | :--- |",
    `| Learning Commons ELA and Social Studies alignment | 51 | ${totalMatches.toLocaleString("en-US")} related ELA and Social Studies standards matched across all 50 states and DC |`,
    `| State AI policy or law | ${aiPolicyCount} | Enacted state AI legislation or formal state policy |`,
    `| Official state AI guidance issued | ${aiGuidanceCount} | State agency guidance, partner-authored official guidance, and staff model policies |`,
    `| AI guidance in development or resources only | ${aiDevOrResCount} | States with guidance in progress or resource collections without formal guidance |`,
    `| No statewide AI guidance found | ${aiNoneCount} | Check official state agency pages for recent releases |`,
    `| State published CS standards | ${csPublishedCount} | Official state CS standards linked (verify adoption years at the linked source) |`,
    `| No statewide CS standard found | ${csNoneCount} | Jurisdictions with local selection, integrated science or tech benchmarks, or draft standards |`,
    `| Explicit AI matches in ELA and Social Studies | ${aiCatStatesCount} | Jurisdictions with one or more Learning Commons ELA or Social Studies standards matched in the explicit AI category |`,
    "",
    "## Jurisdiction Tile Grid Map",
    "",
    "Select any state or DC tile to open its alignment page. Colors show state K-12 AI guidance status, and a dashed border with an asterisk indicates no statewide CS standard found.",
    "",
    tileGridHtml,
    "",
    "## All 50 States and DC",
    "",
    "Select any column heading to sort the table, or use the filter box to search by state name, code, or status.",
    "",
    '<div class="state-table-controls" data-state-table-controls></div>',
    "",
    "| State | Learning Commons (ELA and SS) | CS Standards | State AI Guidance |",
    "| :--- | :--- | :--- | :--- |",
    ...tableRows,
    "",
    "*Note: Computer science adoption years come from public summaries and should be verified at each linked state agency source. Where an adoption year could not be confirmed, the table lists \"year not confirmed.\" Learning Commons covers ELA, Math, Science, and Social Studies only and does not include computer science, technology, digital literacy, or AI standards.*",
    "",
    "## How Alignment Categories Map to This Kit",
    "",
    "Every state page maps five alignment categories from Learning Commons ELA and Social Studies frameworks to specific guides in this kit, while featuring the state's K-12 AI guidance and explicit AI references first.",
    "",
    "| Category | Kit Focus | Primary Kit Sections |",
    "| :--- | :--- | :--- |",
    ...categoryRows,
    "",
    "## How current is this data?",
    "",
    "- Rob Dickson runs a full refresh of the state alignment data every quarter.",
    "- Sources are rechecked right away when a state bill is signed or a rule changes.",
    "- Each state's page shows its last-verified date (look for the **Last verified** date on every jurisdiction page).",
    "",
    "For monthly archive snapshots and side-by-side state comparisons, see the [50-state K-12 research dashboard](https://showmerob.com/research/).",
    "",
    "## Data Sources and Refresh",
    "",
    "- **Sources and attribution:** See [State Alignment Sources and Attribution](sources.md) for full credits covering Learning Commons (CC BY 4.0), K-12 AI Policy Tracker, and the CSTA and IACE K-12 Computer Science Standards Comparison Report.",
    "- **Refreshing the dataset:** See [How to Refresh State Alignment Data](README-data.md) for instructions on downloading Learning Commons open JSONL exports and regenerating these pages.",
    "- **Companion reference:** For monthly archive snapshots and side-by-side state comparisons of statewide AI policy, see the [50-state K-12 research dashboard](https://showmerob.com/research/) (AI Policy & Governance topic). The December 2026 archive records 38 states with published statewide guidance.",
    ""
  ].join("\n");
}

function buildStateMarkdown(state, statesData, crosswalk) {
  const sources = statesData.sources;
  const lc = state.learning_commons;
  const cs = state.cs_standards;
  const ag = state.ai_guidance;

  const totalMatches = sumMatchCounts(lc.match_counts);
  const aiMatches = sumCategoryCount(lc.match_counts, "ai");
  const isCsPublished = cs.status === "state published standards";
  const csYearDisplay = cs.adoption_year != null ? String(cs.adoption_year) : "year not confirmed";
  const aiBucket = getAiBucket(ag.status);
  const aiStatusLabel = formatAiStatusLabel(ag.status);
  const aiPubDate = formatPubDate(ag.publication_date);

  const honestStatusLine = isCsPublished
    ? "Aligned via Learning Commons (ELA and Social Studies digital and media literacy standards). Aligned via state published CS standards."
    : "Aligned via Learning Commons (ELA and Social Studies digital and media literacy standards). No statewide CS standard found.";

  // Status badges HTML
  const csBadgeClass = isCsPublished ? "state-badge--cs-yes" : "state-badge--cs-no";
  const csBadgeText = isCsPublished
    ? `CS Standards: State published (${csYearDisplay})`
    : "CS Standards: No statewide standard found";
  const aiBadgeDate = aiPubDate !== "date not listed" ? ` (${aiPubDate})` : "";
  const aiBadgeText = `AI Guidance: ${aiStatusLabel}${aiBadgeDate}`;
  const lcBadgeText = `Learning Commons: ${totalMatches} related ELA and SS standards`;

  const badgesHtml = [
    '<div class="state-badges" aria-label="Jurisdiction alignment status badges">',
    `  <span class="state-badge ${aiBucket.badgeClass}">${escapeHtmlAttr(aiBadgeText)}</span>`,
    `  <span class="state-badge ${csBadgeClass}">${escapeHtmlAttr(csBadgeText)}</span>`,
    `  <span class="state-badge state-badge--lc">${escapeHtmlAttr(lcBadgeText)}</span>`,
    "</div>"
  ].join("\n");

  // Prominent AI guidance callout at top
  const aiSpotlightLines = [
    `> **Note: ${cleanText(state.name)} K-12 AI Guidance (${aiStatusLabel})**  `,
    `> **Document:** [${cleanText(ag.title)}](${ag.source_url})  `,
    `> **Issuing agency:** ${cleanText(ag.issuing_agency)}  `,
    `> **Publication date:** ${aiPubDate} | **Last verified:** ${cleanText(ag.last_verified)}`
  ];
  if (String(ag.needs_review).toLowerCase() === "true") {
    aiSpotlightLines[aiSpotlightLines.length - 1] += "  ";
    aiSpotlightLines.push(
      "> **Verification note:** Flagged for review in the K-12 AI Policy Tracker. Confirm the latest version at the linked official agency page."
    );
  }
  aiSpotlightLines[aiSpotlightLines.length - 1] += "  ";
  if (aiMatches > 0) {
    aiSpotlightLines.push(
      `> **Explicit AI standards in ELA and Social Studies:** ${aiMatches} matched ${aiMatches === 1 ? "standard" : "standards"} found in Learning Commons frameworks (see the [Kit-to-Standards Crosswalk](#kit-to-standards-crosswalk) below).`
    );
  } else {
    aiSpotlightLines.push(
      `> **Explicit AI standards in ELA and Social Studies:** 0 matched standards in Learning Commons ELA and Social Studies frameworks. Anchor local AI expectations in ${cleanText(state.name)}'s AI guidance above, ${isCsPublished ? "state CS standards" : "local CS or educational technology standards"}, and this kit's [Student Guidelines](../student-guidelines.md#1-generative-ai), [Staff Guidelines](../staff-guidelines.md#domain-1-generative-ai), and [K-12 Scope and Sequence](../scope-and-sequence.md#domain-1-generative-ai-literacy).`
    );
  }

  // Frameworks sorted cleanly
  const frameworks = [...(lc.frameworks || [])].sort((a, b) => {
    const ia = SUBJECT_ORDER.indexOf(a.academicSubject);
    const ib = SUBJECT_ORDER.indexOf(b.academicSubject);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return String(a.academicSubject).localeCompare(String(b.academicSubject));
  });

  const frameworkRows = frameworks.map((fw) => {
    const fwName = escapeTableCell(fw.name);
    const subject = escapeTableCell(fw.academicSubject);
    const adoption = escapeTableCell(fw.adoptionStatus || "Adopted");
    return `| ${subject} | [${fwName}](${fw.caseIdentifierURI}) | ${adoption} | [CC BY 4.0](${fw.license}) |`;
  });

  // Crosswalk table rows (ai first)
  const crosswalkRows = [];
  const exampleSections = [];

  for (const catKey of crosswalk.category_order) {
    const cfg = crosswalk.categories[catKey];
    const countsByLevel = LEVELS.map((lvl) => Number((lc.match_counts || {})[`${catKey}|${lvl}`]) || 0);
    const catTotal = countsByLevel.reduce((a, b) => a + b, 0);
    const examples = (lc.examples || {})[catKey] || [];

    const kitLinksInline = cfg.kit_sections
      .map((sec) => `[${sec.title}](${relFromStatesDir(sec.path)})`)
      .join(", ");

    const exampleCodeLinks =
      examples.length > 0
        ? examples
            .map((ex) => {
              const codeLabel = cleanText(ex.code) || "CASE item";
              return `[${escapeTableCell(codeLabel)}](${ex.case_uri})`;
            })
            .join(", ")
        : catKey === "ai"
          ? "None in ELA/SS (see state AI guidance above)"
          : "None matched";

    const catLabelCell = cfg.priority ? `**${escapeTableCell(cfg.label)}**` : escapeTableCell(cfg.label);
    crosswalkRows.push(
      `| ${catLabelCell} | ${kitLinksInline} | ${countsByLevel.join(" | ")} | **${catTotal}** | ${exampleCodeLinks} |`
    );

    // Example detail section
    const headingSuffix = catTotal === 1 ? "1 matched standard" : `${catTotal} matched standards`;
    exampleSections.push(`#### ${cleanText(cfg.label)} (${headingSuffix})`);
    exampleSections.push("");
    exampleSections.push(`**Kit focus:** ${cleanText(cfg.kit_focus)}`);
    exampleSections.push("");

    if (examples.length > 0) {
      for (const ex of examples) {
        const codeLabel = cleanText(ex.code) || "CASE item";
        const sortedLevels = [...(ex.levels || [])].sort(
          (a, b) => LEVELS.indexOf(a) - LEVELS.indexOf(b)
        );
        const levelsText = sortedLevels.map(formatLevelLabel).join(", ");
        const subjectText = cleanText(ex.subject);
        const stdText = cleanText(ex.text);
        exampleSections.push(
          `- **[${codeLabel}](${ex.case_uri})** (${subjectText}, grades ${levelsText}): ${stdText}`
        );
      }
      exampleSections.push("");
    } else if (catKey === "ai") {
      exampleSections.push(
        `No explicit artificial intelligence references were matched in ${cleanText(state.name)}'s current Learning Commons ELA and Social Studies frameworks. Use ${cleanText(state.name)}'s [AI guidance](${ag.source_url}), ${isCsPublished ? "state computer science standards" : "local computer science or educational technology standards"}, and this kit's [Student Guidelines](../student-guidelines.md#1-generative-ai), [Staff Guidelines](../staff-guidelines.md#domain-1-generative-ai), [K-12 Scope and Sequence](../scope-and-sequence.md#domain-1-generative-ai-literacy), [Common Sense Media AI Guidance](../common-sense-media-ai/index.md), [CoSN K-12 AI Readiness](../cosn-ai-readiness/index.md), [ISTE+ASCD AI-Ready Graduate](../iste-ai-ready-graduate/index.md), and [Family and Parent FAQ](../family-faq.md) to establish explicit AI expectations.`
      );
      exampleSections.push("");
    } else {
      exampleSections.push(
        `No standards were matched in this category within ${cleanText(state.name)}'s Learning Commons ELA and Social Studies frameworks.`
      );
      exampleSections.push("");
    }
  }

  // CS standards bullets
  const csLines = [
    `- **Status:** ${isCsPublished ? "State published standards" : "No statewide standard found"}`,
    `- **Adoption year:** ${isCsPublished ? csYearDisplay : "year not confirmed (no statewide standard found)"}`,
    `- **Official source:** [${cleanText(state.name)} computer science standards](${cs.source_url})`
  ];
  if (cs.route) {
    csLines.push(`- **Adoption route:** ${cleanText(cs.route)}`);
  }
  if (cs.note) {
    csLines.push(`- **Scope note:** ${cleanText(cs.note)}`);
  }

  // Attribution statements (deduplicated, preserving every framework attribution used on the page)
  const seenAttr = new Set();
  const attrStatements = [];
  for (const fw of frameworks) {
    const stmt = cleanText(fw.attributionStatement);
    if (stmt && !seenAttr.has(stmt)) {
      seenAttr.add(stmt);
      attrStatements.push(`- ${stmt}`);
    }
  }

  // District checklist tailored to state status
  const csChecklistItem = isCsPublished
    ? `- [ ] Review ${cleanText(state.name)}'s [computer science standards](${cs.source_url}) and confirm the adoption year (${csYearDisplay}) and grade-band requirements at the official state agency page.`
    : `- [ ] Confirm local computer science or educational technology standards used in your district (see the [${cleanText(state.name)} state agency page](${cs.source_url}) for current statewide context).`;

  // Optional AI guidance detail bullets (only rendered when present on a state's ai_guidance object)
  const aiDetailLines = [
    `- **Status:** ${aiStatusLabel}`,
    `- **Document:** [${cleanText(ag.title)}](${ag.source_url})`,
    `- **Issuing agency:** ${cleanText(ag.issuing_agency)}`,
    `- **Publication date:** ${aiPubDate}`,
    `- **Last verified:** ${cleanText(ag.last_verified)} (via K-12 AI Policy Tracker)`
  ];
  if (ag.rule_id) {
    aiDetailLines.push(`- **Final rule ID:** ${cleanText(ag.rule_id)}`);
  }
  if (ag.effective_date) {
    aiDetailLines.push(`- **Effective date:** ${cleanText(ag.effective_date)}`);
  }
  if (ag.adoption_deadline) {
    aiDetailLines.push(`- **Local adoption deadline:** ${cleanText(ag.adoption_deadline)}`);
  }
  if (ag.minimum_requirements != null) {
    aiDetailLines.push(`- **Minimum policy requirements:** ${cleanText(ag.minimum_requirements)}`);
  }
  if (ag.summary) {
    aiDetailLines.push(`- **Key requirements summary:** ${cleanText(ag.summary)}`);
  }
  if (ag.rule_development_note) {
    const noteText = cleanText(ag.rule_development_note);
    const linkSuffix = ag.rule_development_notice_url
      ? ` ([Florida Administrative Register notice](${ag.rule_development_notice_url}))`
      : "";
    aiDetailLines.push(`- **Rule development notice:** ${noteText}${linkSuffix}`);
  }

  // Optional related state law subsection (rendered only when present on the state entry)
  const relatedLawSection = [];
  const relatedLawSourceLines = [];
  if (Array.isArray(state.related_state_laws) && state.related_state_laws.length > 0) {
    relatedLawSection.push("### Related state law", "");
    for (const law of state.related_state_laws) {
      const topicPart = law.topic ? ` (${cleanText(law.topic)})` : "";
      relatedLawSection.push(`- **${cleanText(law.bill)}${topicPart}:** ${cleanText(law.summary)}`);
      if (law.scope_note) {
        relatedLawSection.push(`- **Scope note:** ${cleanText(law.scope_note)}`);
      }
      if (law.source_url) {
        relatedLawSection.push(
          `- **Source:** [${cleanText(law.source_title || law.source_url)}](${law.source_url})`
        );
        relatedLawSourceLines.push(
          `- Related state law (${cleanText(law.bill)}): [${cleanText(law.source_title || law.source_url)}](${law.source_url}).`
        );
      }
    }
    relatedLawSection.push("");
  }

  const stateReferenceBanner =
    "> **Reference page for your state:** This page shows how this kit connects to your state's standards and laws. The editable district templates are the same for every state. Start with [Start here in 15 minutes](../../start-here.md) or download the [Starter Word Kit (.zip)](../../downloads/district-ai-guidelines-kit-starter-word-kit.zip), then use this page to add your state's specific requirements.";

  return [
    `# ${cleanText(state.name)} (${state.code}) State Alignment`,
    "",
    badgesHtml,
    "",
    stateReferenceBanner,
    "",
    `**Alignment status:** ${honestStatusLine}`,
    "",
    ...aiSpotlightLines,
    "",
    "## Your State's Standards",
    "",
    "### State K-12 AI Guidance and Policy",
    "",
    ...aiDetailLines,
    "",
    ...relatedLawSection,
    "### State Computer Science Standards",
    "",
    ...csLines,
    "",
    "*Note: Computer science adoption years come from public summaries and should be verified at the linked official source.*",
    "",
    "### Learning Commons Knowledge Graph Frameworks",
    "",
    `Learning Commons Knowledge Graph (${cleanText(sources.learning_commons.version)}) covers Math, English Language Arts, Science, and Social Studies frameworks only. It does not include computer science, technology, digital literacy, or AI standards. The crosswalk below draws on ${cleanText(state.name)}'s current English Language Arts and Social Studies frameworks.`,
    "",
    "| Subject | Framework | Adoption Status | License |",
    "| :--- | :--- | :--- | :--- |",
    ...frameworkRows,
    "",
    "## Kit-to-Standards Crosswalk",
    "",
    `This crosswalk connects the five alignment categories from ${cleanText(state.name)}'s Learning Commons ELA and Social Studies frameworks to the relevant sections of this starter kit, broken down by grade level. Explicit artificial intelligence references are listed first.`,
    "",
    "| Category | Kit Sections | K | 1 to 2 | 3 to 5 | 6 to 8 | 9 to 12 | Total | Example Standards |",
    "| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |",
    ...crosswalkRows,
    "",
    "### Example Related Standards by Category",
    "",
    "Up to three example standards per category are shown below under the CC BY 4.0 license from Learning Commons Knowledge Graph. Select any standard code to inspect the full item at its official CASE URI.",
    "",
    ...exampleSections,
    "## How to Use This in Your District",
    "",
    `- [ ] Review ${cleanText(state.name)}'s current AI guidance ([${cleanText(ag.title)}](${ag.source_url})) and check for state updates published after ${cleanText(ag.last_verified)}.`,
    csChecklistItem,
    `- [ ] Map the related ${cleanText(state.name)} ELA and Social Studies standards above into your district's [K-12 Scope and Sequence](../scope-and-sequence.md), [Student Guidelines](../student-guidelines.md), and [Student Quick Reference Card](../quick-reference-students.md).`,
    "- [ ] Start with a clear instructional need using the [Problem-of-Practice Front Door](../problem-of-practice/index.md), check operational readiness with [CoSN K-12 AI Readiness](../cosn-ai-readiness/index.md), and pair classroom lessons with [Common Sense Media AI Literacy](../common-sense-media-ai/index.md) and [ISTE+ASCD AI-Ready Graduate Outcomes](../iste-ai-ready-graduate/index.md).",
    "- [ ] Tailor [Staff Guidelines](../staff-guidelines.md), [Family and Parent FAQ](../family-faq.md), [Staff](../quick-reference-staff.md) and [Family](../quick-reference-families.md) quick references, and the [Policy Adoption Template](../policy-adoption-template.md) using [CUSTOMIZE.md](../../CUSTOMIZE.md), then complete local legal review before board adoption.",
    "",
    "## Attribution",
    "",
    "### Learning Commons Knowledge Graph (CC BY 4.0)",
    "",
    ...attrStatements,
    "",
    "### AI Guidance and Computer Science Standards Sources",
    "",
    `- AI guidance data: K-12 AI Policy Tracker ([k12aipolicy.org](https://k12aipolicy.org/)), data as of ${cleanText(sources.ai_guidance.as_of)}. Verify against official state sources.`,
    `- Computer science standards links: Official state education agency pages, cross-checked against the [CSTA and IACE K-12 Computer Science Standards Comparison Report](${sources.cs_standards.report}). Adoption years come from public summaries and should be verified at the linked official source.`,
    ...relatedLawSourceLines,
    "",
    "[Back to all 50 states and DC](index.md) | [State alignment sources](sources.md) | [How to refresh this data](README-data.md)",
    ""
  ].join("\n");
}

export function buildStatePages({ quiet = false } = {}) {
  const statesPath = path.join(ROOT, "data", "states.json");
  const crosswalkPath = path.join(ROOT, "data", "state-crosswalk.json");
  const outDir = path.join(ROOT, "docs", "states");

  if (!fs.existsSync(statesPath)) {
    throw new Error(`Missing required input file: ${statesPath}`);
  }
  if (!fs.existsSync(crosswalkPath)) {
    throw new Error(`Missing required input file: ${crosswalkPath}`);
  }

  const statesData = JSON.parse(fs.readFileSync(statesPath, "utf8"));
  const crosswalk = JSON.parse(fs.readFileSync(crosswalkPath, "utf8"));

  fs.mkdirSync(outDir, { recursive: true });

  const generatedFiles = [];

  const indexMd = buildIndexMarkdown(statesData, crosswalk);
  const indexOut = path.join(outDir, "index.md");
  fs.writeFileSync(indexOut, indexMd, "utf8");
  generatedFiles.push("docs/states/index.md");

  for (const state of statesData.states) {
    const codeLower = state.code.toLowerCase();
    const stateMd = buildStateMarkdown(state, statesData, crosswalk);
    const stateOut = path.join(outDir, `${codeLower}.md`);
    fs.writeFileSync(stateOut, stateMd, "utf8");
    generatedFiles.push(`docs/states/${codeLower}.md`);
  }

  if (!quiet) {
    console.log(`Generated ${generatedFiles.length} state alignment Markdown files in docs/states/.`);
  }

  return generatedFiles;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  try {
    buildStatePages();
  } catch (err) {
    console.error("Failed to build state pages:", err);
    process.exit(1);
  }
}
