---
kbDocumentId: 916234d0-e73c-478a-a604-fae6295e8ca6
---

# Phase 6 — Quality & Verification

> **Confidence:** 96%

Verification pass over the standalone static track (`index.html`, `portfolio.html`,
`ohgj.html`, the four case-study pages, `resume.html`, `styles.css`, `shell.js`).
Tests read the files as text / off disk (no build, no render) so the contract is
enforced regardless of build tooling.

## Quality & Verification

- [x] **phase-6-task-1** — Baseline tests: the work-grid gallery renders all
  entries, every internal link resolves to a real file on disk, and every image
  has alt text. <!-- vf:id=phase-6-task-1 deps=phase-5-task-1 -->
- [x] **phase-6-task-2** — Verify + fix responsive layout and accessibility
  (keyboard navigation, contrast, focus states) for the gallery across mobile and
  desktop. <!-- vf:id=phase-6-task-2 deps=phase-5-task-1 -->

## Notes / findings

- **Broken links found & fixed:** every page linked to `resume.html` (nav, hero,
  footers) and `John-Richard-Resume.pdf` (footers, home contact), but neither
  existed — `resume.html` was explicitly deferred in phase-2/3 as a later task and
  never built. Built `resume.html` on the SPLASH system from the real résumé
  content, and repointed the PDF links.
- Test runner already present (`react-scripts test` → Jest); phase-6 extends it
  rather than adding a new one.
