# Security Investigation Agent — unpublished draft

This folder preserves the case study, project card, and artwork for future publication. The project is not implemented yet. Past-tense claims are future-state draft copy, not verified achievements. No measured results have been invented.

GitHub Pages uses Jekyll and excludes underscore-prefixed directories from the published site. Keep this folder excluded; do not enable draft publication. The draft source remains visible in the public GitHub repository.

## Local review

Serve the repository locally and open `/_drafts/security-investigation/index.html`. Its base URL loads the existing site styles and navigation from the repository root.

## Publish after completing the project

1. Verify each implementation and evaluation claim; replace assumed lessons with observed findings and add actual measured results and limitations.
2. Copy `index.html` to `/security-investigation.html` and remove its `<base>` element. Update the title, metadata, and draft notice to reflect its verified status.
3. Copy `security-investigation.svg` to `/img/security-investigation.svg`.
4. Add the reviewed `card.html` snippet to `projects.html`, `projects-show-all.html`, and `projects-data.html`; update the draft badge and category counts (Show All 9 to 10, AI & Data 2 to 3).
5. Review desktop and mobile layouts, initial load, and category switching before committing and publishing.
