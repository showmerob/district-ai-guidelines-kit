# Site Generator Tools

This folder contains the optional maintainer tool that turns the Markdown documents in this repository into static HTML pages for GitHub Pages.

## Source of Truth

The Markdown files (`README.md`, `CUSTOMIZE.md`, `CONTRIBUTING.md`, `LICENSE-CONTENT.md`, and all files under `docs/`) are the single source of truth. Edit the Markdown files when updating guidelines, templates, or references.

Generated `.html` files are committed next to each Markdown file (for example, `docs/staff-guidelines.md` produces `docs/staff-guidelines.html`) so GitHub Pages can serve the site directly from the repository root (`main` branch, `/` folder) with no build step during deployment.

The root landing page (`index.html`) and error page (`404.html`) are maintained by hand and are not overwritten by the generator.

## How to Regenerate HTML Pages

From the repository root, run:

```bash
node tools/build-site.mjs
```

The script reads every top-level Markdown guide and every Markdown file under `docs/`, converts them using `marked`, rewrites relative `.md` links to `.html`, adds shared navigation, breadcrumbs, journey progress indicators, callout styling, placeholder chips, accessible tables, and Mermaid diagram wrappers (loading `assets/vendor/mermaid.min.js` only on pages that include a diagram), and writes the corresponding `.html` file next to each source file.

It also detects files present in `printables/` at build time and automatically links available print-ready cards and worksheet PDFs.

## Dependencies

- `marked` (v12) for GitHub-flavored Markdown conversion
- `mermaid` (v11), vendored to `assets/vendor/mermaid.min.js` with its MIT license in `assets/vendor/LICENSE-mermaid.txt`
