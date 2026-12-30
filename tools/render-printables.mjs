#!/usr/bin/env node
/**
 * Renders HTML printables under printables/ to PDF and PNG using headless Microsoft Edge.
 *
 * Usage (from repository root):
 *   node tools/render-printables.mjs                       # renders getting-started-checklist.html
 *   node tools/render-printables.mjs --all                 # renders all printables/*.html
 *   node tools/render-printables.mjs getting-started-checklist.html
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const PRINTABLES_DIR = path.join(ROOT, "printables");

const DEFAULT_TARGETS = ["getting-started-checklist.html"];

function findBrowser() {
  const candidates = [
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error("Microsoft Edge (or Chrome) was not found for printable rendering.");
}

function renderOne(browser, htmlName) {
  const htmlPath = path.join(PRINTABLES_DIR, htmlName);
  if (!fs.existsSync(htmlPath)) {
    throw new Error(`Printable HTML not found: ${htmlPath}`);
  }
  const slug = htmlName.replace(/\.html$/, "");
  const pdfPath = path.join(PRINTABLES_DIR, `${slug}.pdf`);
  const pngPath = path.join(PRINTABLES_DIR, `${slug}.png`);
  const fileUrl = pathToFileURL(htmlPath).href;

  execFileSync(
    browser,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--no-pdf-header-footer",
      "--print-to-pdf-no-header",
      `--print-to-pdf=${pdfPath}`,
      fileUrl
    ],
    { stdio: "pipe" }
  );

  execFileSync(
    browser,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--hide-scrollbars",
      "--force-device-scale-factor=2",
      "--window-size=816,1056",
      `--screenshot=${pngPath}`,
      fileUrl
    ],
    { stdio: "pipe" }
  );

  console.log(`Rendered printables/${slug}.pdf and printables/${slug}.png`);
}

function main() {
  const browser = findBrowser();
  const args = process.argv.slice(2);
  let targets;
  if (args.includes("--all")) {
    targets = fs
      .readdirSync(PRINTABLES_DIR)
      .filter((f) => f.endsWith(".html"))
      .sort();
  } else if (args.length > 0) {
    targets = args;
  } else {
    targets = DEFAULT_TARGETS;
  }

  for (const name of targets) {
    renderOne(browser, name);
  }
}

try {
  main();
} catch (err) {
  console.error("Failed to render printables:", err);
  process.exit(1);
}
