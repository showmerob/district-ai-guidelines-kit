#!/usr/bin/env node
/**
 * Refreshes the learning_commons portion of data/states.json directly from the
 * Learning Commons Knowledge Graph open JSONL exports (CC BY 4.0).
 *
 * Open CDN export URL pattern (no API key required):
 *   https://cdn.learningcommons.org/knowledge-graph/<version>/exports/nodes.jsonl
 *   https://cdn.learningcommons.org/knowledge-graph/<version>/exports/relationships.jsonl
 *
 * Note: The Learning Commons REST API requires a free API key, whereas the
 * CDN JSONL exports above are open static downloads under CC BY 4.0.
 *
 * Usage:
 *   node tools/refresh-learning-commons.mjs --version v1.18.0
 *   node tools/refresh-learning-commons.mjs --version v1.18.0 --data-date 2026-12-17
 *   node tools/refresh-learning-commons.mjs --dir /path/to/local/exports --version v1.18.0
 *
 * Preserves existing cs_standards and ai_guidance entries in data/states.json.
 */

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const STATES_JSON_PATH = path.join(ROOT, "data", "states.json");

// Satchel Commons moved many CASE records off the bare satchelcommons.com host,
// so the Knowledge Graph's caseIdentifierURI values often return 404. This map
// (key "CFDocuments/<uuid>" or "CFItems/<uuid>") holds a verified working link
// for each record, falling back to the state agency's standards page.
const CASE_LINK_MAP_PATH = path.join(ROOT, "data", "case-link-map.json");
const CASE_LINK_MAP = fs.existsSync(CASE_LINK_MAP_PATH)
  ? JSON.parse(fs.readFileSync(CASE_LINK_MAP_PATH, "utf8"))
  : {};
function resolveCaseUrl(url) {
  const m = /\/ims\/case\/v1p0\/(CFDocuments|CFItems)\/([0-9a-f-]{36})$/i.exec(url || "");
  return (m && CASE_LINK_MAP[m[1] + "/" + m[2].toLowerCase()]) || url;
}

const CDN_BASE = "https://cdn.learningcommons.org/knowledge-graph";

const SUPPORTED_SUBJECTS = new Set([
  "English Language Arts",
  "Social Studies",
  "Mathematics",
  "Science"
]);

/**
 * Category matching rules applied to Learning Commons ELA and Social Studies
 * StandardsFrameworkItem descriptions.
 *
 * Learning Commons Knowledge Graph covers Math, ELA, Science, and Social Studies
 * only. It does NOT include computer science, technology, digital literacy,
 * or AI standards frameworks.
 */
const CATEGORY_RULES = {
  // Using technology to produce, publish, and collaborate (ELA frameworks)
  tech_production: {
    subjects: new Set(["English Language Arts"]),
    regex:
      /\b(?:use|using|utilize|employ)\s+(?:a\s+variety\s+of\s+)?(?:technology|digital\s+tools?|digital\s+media|electronic\s+tools?)\b.*\b(?:produce|publish|collaborat|interact|present|writ|creat|updat|enhanc)/i
  },

  // Research and evaluation of digital and online sources (ELA frameworks)
  digital_research: {
    subjects: new Set(["English Language Arts"]),
    regex:
      /\b(?:digital\s+(?:sources?|resources?|texts?|tools?|reference|media)|online\s+(?:sources?|resources?|research|information)|internet\s+(?:sources?|resources?)|electronic\s+(?:sources?|databases?|resources?)|search\s+terms?|search\s+engines?|credibility\s+and\s+accuracy|reliability\s+and\s+credibility)\b/i
  },

  // Media literacy: analyzing and creating media (ELA and Social Studies)
  media_literacy: {
    subjects: new Set(["English Language Arts", "Social Studies"]),
    regex:
      /\b(?:media\s+literacy|diverse\s+media|mass\s+media|social\s+media|media\s+messages?|media\s+platforms?|media\s+coverage|digital\s+media|multimedia|news\s+media|print\s+and\s+digital\s+media|evaluate\s+.*?\bmedia\b|analyz\w*\s+.*?\bmedia\b|creat\w*\s+.*?\bmedia\b)\b/i
  },

  // Technology and its impact on society (Social Studies frameworks)
  technology_and_society: {
    subjects: new Set(["Social Studies"]),
    regex:
      /\b(?:technolog(?:y|ies|ical)|digital\s+technolog(?:y|ies)|communication\s+technolog(?:y|ies)|information\s+technolog(?:y|ies)|internet|online\s+platforms?|scientific\s+and\s+technological|innovation(?:s)?\s+and\s+(?:technolog|productiv|societ))\b/i
  },

  // Explicit artificial intelligence references (ELA and Social Studies).
  // Uses a case-sensitive check for the acronym "AI" to avoid phonics matches
  // on the lowercase vowel team "ai".
  ai: {
    subjects: new Set(["English Language Arts", "Social Studies"]),
    test(text) {
      return (
        /\b(?:artificial\s+intelligence|machine\s+learning|generative\s+ai|large\s+language\s+models?|deep\s*fakes?)\b/i.test(
          text
        ) || /\bAI\b/.test(text)
      );
    }
  }
};

const LEVEL_ORDER = ["K", "1-2", "3-5", "6-8", "9-12"];

function parseArgs(argv) {
  const opts = { version: null, dataDate: null, dir: null, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--version" && argv[i + 1]) {
      opts.version = argv[++i];
    } else if (arg === "--data-date" && argv[i + 1]) {
      opts.dataDate = argv[++i];
    } else if (arg === "--dir" && argv[i + 1]) {
      opts.dir = argv[++i];
    } else {
      throw new Error(`Unknown or incomplete argument: ${arg}`);
    }
  }
  return opts;
}

function printHelp() {
  console.log(`Usage: node tools/refresh-learning-commons.mjs [options]

Options:
  --version <vX.Y.Z>     Learning Commons Knowledge Graph release tag (default: version in data/states.json)
  --data-date <YYYY-MM-DD> Optional data updated date for sources metadata
  --dir <path>           Read local nodes.jsonl and relationships.jsonl instead of downloading
  -h, --help             Show this help message
`);
}

function mapGradeToBucket(rawGrade) {
  const g = String(rawGrade || "").trim().toUpperCase();
  if (!g) return null;
  if (g === "K" || g === "KG" || g === "KINDERGARTEN") return "K";
  if (g === "01" || g === "1" || g === "02" || g === "2" || g === "1-2") return "1-2";
  if (g === "03" || g === "3" || g === "04" || g === "4" || g === "05" || g === "5" || g === "3-5") {
    return "3-5";
  }
  if (g === "06" || g === "6" || g === "07" || g === "7" || g === "08" || g === "8" || g === "6-8") {
    return "6-8";
  }
  if (
    g === "09" ||
    g === "9" ||
    g === "10" ||
    g === "11" ||
    g === "12" ||
    g === "HS" ||
    g === "9-12" ||
    g === "11-12" ||
    g === "9-10"
  ) {
    return "9-12";
  }
  return null;
}

function sanitizeDashes(str) {
  if (str == null) return "";
  return String(str)
    .replace(/\s+[\u2013\u2014]\s+/g, ": ")
    .replace(/[\u2013\u2014]/g, "-");
}

function normalizeLevels(rawLevels) {
  let parsed = rawLevels;
  if (typeof rawLevels === "string") {
    const trimmed = rawLevels.trim();
    if (trimmed.startsWith("[")) {
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        parsed = [rawLevels];
      }
    }
  }
  const arr = Array.isArray(parsed) ? parsed : parsed ? [parsed] : [];
  const buckets = new Set();
  for (const val of arr) {
    const b = mapGradeToBucket(val);
    if (b) buckets.add(b);
  }
  return [...buckets].sort((a, b) => LEVEL_ORDER.indexOf(a) - LEVEL_ORDER.indexOf(b));
}

function buildJurisdictionLookup(states) {
  const byName = new Map();
  for (const s of states) {
    byName.set(s.name.toLowerCase(), s.code);
    byName.set(s.code.toLowerCase(), s.code);
  }
  byName.set("washington, d.c.", "DC");
  byName.set("washington d.c.", "DC");
  byName.set("washington dc", "DC");
  byName.set("d.c.", "DC");
  return byName;
}

function resolveStateCode(props, jurisdictionLookup) {
  const candidates = [
    props.jurisdiction,
    props.state,
    props.stateCode,
    props.jurisdictionName
  ].filter(Boolean);

  for (const c of candidates) {
    const key = String(c).trim().toLowerCase();
    if (jurisdictionLookup.has(key)) return jurisdictionLookup.get(key);
  }

  const nameText = String(props.name || "").toLowerCase();
  for (const [label, code] of jurisdictionLookup.entries()) {
    if (label.length > 2 && nameText.includes(label)) {
      return code;
    }
  }
  return null;
}

async function openJsonlLines(fileName, { version, dir }) {
  if (dir) {
    const localPath = path.join(dir, fileName);
    if (!fs.existsSync(localPath)) {
      throw new Error(`Local export file not found: ${localPath}`);
    }
    const stream = fs.createReadStream(localPath, { encoding: "utf8" });
    return readline.createInterface({ input: stream, crlfDelay: Infinity });
  }

  const url = `${CDN_BASE}/${version}/exports/${fileName}`;
  console.log(`Streaming ${url} ...`);
  const res = await fetch(url);
  if (!res.ok || !res.body) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  const nodeStream = Readable.fromWeb(res.body);
  return readline.createInterface({ input: nodeStream, crlfDelay: Infinity });
}

function isCurrentFramework(props) {
  if (props.isCurrent !== undefined && props.isCurrent !== null && props.isCurrent !== "") {
    return String(props.isCurrent).toLowerCase() === "true";
  }
  const status = String(props.adoptionStatus || props.status || "").toLowerCase();
  if (!status) return true;
  if (status === "adopted" || status === "current" || status === "active") return true;
  return false;
}

function matchesCategory(rule, subject, text) {
  if (!rule.subjects.has(subject)) return false;
  if (typeof rule.test === "function") return rule.test(text);
  return rule.regex.test(text);
}

function selectExamples(candidates, maxCount = 3) {
  const selected = [];
  const seenLevels = new Set();
  const seenCodes = new Set();

  // First pass: pick examples covering distinct grade bands
  for (const item of candidates) {
    if (selected.length >= maxCount) break;
    const key = item.code || item.case_uri;
    if (seenCodes.has(key)) continue;
    const primaryLevel = item.levels[0] || "unknown";
    if (!seenLevels.has(primaryLevel)) {
      seenLevels.add(primaryLevel);
      seenCodes.add(key);
      selected.push(item);
    }
  }

  // Second pass: fill remaining slots up to maxCount
  for (const item of candidates) {
    if (selected.length >= maxCount) break;
    const key = item.code || item.case_uri;
    if (seenCodes.has(key)) continue;
    seenCodes.add(key);
    selected.push(item);
  }

  return selected;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const existing = JSON.parse(fs.readFileSync(STATES_JSON_PATH, "utf8"));
  const defaultVersionMatch = String(existing.sources?.learning_commons?.version || "").match(
    /v\d+\.\d+\.\d+/
  );
  const version = opts.version || (defaultVersionMatch ? defaultVersionMatch[0] : "v1.18.0");
  const jurisdictionLookup = buildJurisdictionLookup(existing.states);

  // Pass 1: stream nodes.jsonl to collect current frameworks and candidate items
  const frameworksById = new Map();
  const frameworksByState = new Map();
  const itemsById = new Map();

  const nodesRl = await openJsonlLines("nodes.jsonl", { version, dir: opts.dir });
  let nodeCount = 0;

  for await (const line of nodesRl) {
    if (!line.trim()) continue;
    nodeCount++;
    let rec;
    try {
      rec = JSON.parse(line);
    } catch {
      continue;
    }

    const labels = Array.isArray(rec.labels) ? rec.labels : rec.label ? [rec.label] : [];
    const props = rec.properties || rec;
    const id = props.identifier || rec.identifier || rec.id;
    if (!id) continue;

    if (labels.includes("StandardsFramework")) {
      const subject = props.academicSubject;
      if (!SUPPORTED_SUBJECTS.has(subject)) continue;
      if (!isCurrentFramework(props)) continue;

      const stateCode = resolveStateCode(props, jurisdictionLookup);
      if (!stateCode) continue;

      const fw = {
        stateCode,
        name: sanitizeDashes(props.name || ""),
        academicSubject: subject,
        caseIdentifierURI: resolveCaseUrl(props.caseIdentifierURI || ""),
        caseIdentifierUUID: props.caseIdentifierUUID || "",
        identifier: id,
        adoptionStatus: props.adoptionStatus || "Adopted",
        license: props.license || "https://creativecommons.org/licenses/by/4.0/",
        attributionStatement: sanitizeDashes(props.attributionStatement || ""),
        author: sanitizeDashes(props.author || "")
      };
      frameworksById.set(id, fw);
      if (!frameworksByState.has(stateCode)) frameworksByState.set(stateCode, []);
      frameworksByState.get(stateCode).push(fw);
    } else if (labels.includes("StandardsFrameworkItem")) {
      const text = props.description || props.statement || props.fullStatement || "";
      if (!text) continue;
      const levels = normalizeLevels(props.gradeLevel || props.normalizedStatementType || props.levels);
      if (levels.length === 0) continue;

      const subject = props.academicSubject || "";
      if (subject && subject !== "English Language Arts" && subject !== "Social Studies") {
        continue;
      }

      // Quick pre-filter: keep only items that match at least one category regex
      const potentialMatches = [];
      for (const [catKey, rule] of Object.entries(CATEGORY_RULES)) {
        const subjectToCheck = subject || "English Language Arts";
        const matchesAny = subject
          ? matchesCategory(rule, subjectToCheck, text)
          : (typeof rule.test === "function" ? rule.test(text) : rule.regex.test(text));
        if (matchesAny) potentialMatches.push(catKey);
      }
      if (potentialMatches.length === 0) continue;

      const rawCode = props.statementCode || props.humanCodingScheme || null;
      itemsById.set(id, {
        identifier: id,
        code: rawCode ? sanitizeDashes(rawCode) : null,
        levels,
        subject: subject || null,
        case_uri: resolveCaseUrl(props.caseIdentifierURI || ""),
        license: props.license || "https://creativecommons.org/licenses/by/4.0/",
        text: sanitizeDashes(text).slice(0, 320),
        frameworkId: props.frameworkIdentifier || props.standardsFrameworkIdentifier || null
      });
    }
  }
  console.log(
    `Scanned ${nodeCount} nodes: ${frameworksById.size} state frameworks, ${itemsById.size} candidate items.`
  );

  // Pass 2: stream relationships.jsonl to connect items to their parent framework
  const childToParent = new Map();
  const relRl = await openJsonlLines("relationships.jsonl", { version, dir: opts.dir });
  let relCount = 0;

  for await (const line of relRl) {
    if (!line.trim()) continue;
    relCount++;
    let rel;
    try {
      rel = JSON.parse(line);
    } catch {
      continue;
    }

    const label = rel.label || rel.type || "";
    const src = rel.source_identifier || rel.sourceIdentifier || rel.start || rel.from;
    const dst = rel.target_identifier || rel.targetIdentifier || rel.end || rel.to;
    if (!src || !dst) continue;

    if (label === "hasChild" || label === "CONTAINS") {
      childToParent.set(dst, src);
    } else if (label === "isChildOf" || label === "belongsTo" || label === "isPartOf") {
      childToParent.set(src, dst);
    }
  }
  console.log(`Scanned ${relCount} relationships.`);

  function findFrameworkForItem(item) {
    if (item.frameworkId && frameworksById.has(item.frameworkId)) {
      return frameworksById.get(item.frameworkId);
    }
    let cur = item.identifier;
    const visited = new Set();
    while (cur && !visited.has(cur)) {
      visited.add(cur);
      if (frameworksById.has(cur)) return frameworksById.get(cur);
      cur = childToParent.get(cur);
    }
    return null;
  }

  // Aggregate matches per state
  const stateBuckets = new Map();
  for (const s of existing.states) {
    stateBuckets.set(s.code, {
      match_counts: {},
      candidates: Object.fromEntries(Object.keys(CATEGORY_RULES).map((k) => [k, []]))
    });
  }

  for (const item of itemsById.values()) {
    const fw = findFrameworkForItem(item);
    if (!fw) continue;
    const subject = fw.academicSubject;
    if (subject !== "English Language Arts" && subject !== "Social Studies") continue;

    const bucket = stateBuckets.get(fw.stateCode);
    if (!bucket) continue;

    for (const [catKey, rule] of Object.entries(CATEGORY_RULES)) {
      if (!matchesCategory(rule, subject, item.text)) continue;

      for (const lvl of item.levels) {
        const mcKey = `${catKey}|${lvl}`;
        bucket.match_counts[mcKey] = (bucket.match_counts[mcKey] || 0) + 1;
      }

      bucket.candidates[catKey].push({
        code: item.code,
        levels: item.levels,
        subject,
        case_uri: item.case_uri,
        license: item.license,
        text: item.text
      });
    }
  }

  // Merge updated learning_commons data while preserving cs_standards and ai_guidance
  const today = new Date().toISOString().slice(0, 10);
  existing.generated = today;
  existing.sources.learning_commons.version = opts.dataDate
    ? `${version} (data updated ${opts.dataDate})`
    : version;
  existing.sources.learning_commons.download = `${CDN_BASE}/${version}/exports/nodes.jsonl`;

  for (const state of existing.states) {
    const fws = (frameworksByState.get(state.code) || []).map(({ stateCode: _sc, ...rest }) => rest);
    const bucket = stateBuckets.get(state.code);
    const examples = {};
    for (const catKey of Object.keys(CATEGORY_RULES)) {
      const chosen = selectExamples(bucket.candidates[catKey], 3);
      if (chosen.length > 0) {
        examples[catKey] = chosen;
      }
    }

    if (fws.length > 0) {
      state.learning_commons = {
        status: "aligned",
        frameworks: fws,
        match_counts: bucket.match_counts,
        examples
      };
    }
  }

  fs.writeFileSync(STATES_JSON_PATH, `${JSON.stringify(existing, null, 2)}\n`, "utf8");
  console.log(`Updated learning_commons data in data/states.json for ${existing.states.length} jurisdictions.`);
  console.log("Run 'node tools/build-site.mjs' next to regenerate docs/states/ Markdown and HTML.");
}

main().catch((err) => {
  console.error("Refresh failed:", err);
  process.exit(1);
});
