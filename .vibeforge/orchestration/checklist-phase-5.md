---
kbDocumentId: a271d0df-6496-4236-ada5-e17384ab420f
---

# Phase 5 — Gallery Implementation

> **Confidence:** 88%

## Gallery Implementation

- [x] Implement the game jam gallery section end to end — responsive grid, lightbox/detail view, and links to the itch.io pages, styled with the existing design tokens <!-- vf:id=phase-5-task-1 deps=phase-4-task-2 -->
- [x] Integrate the gallery into the portfolio navigation and page flow so it is discoverable and consistent with the rest of the site <!-- vf:id=phase-5-task-2 deps=phase-5-task-1 -->

---

## Notes

### phase-5-task-1 — gallery grid + detail lightbox on `ohgj.html`

Replaced the plain `<ol class="learn">` entry list on the One Hour Game Jam
case study with a real gallery:

- **Responsive grid** (`.jam-gallery`): `repeat(auto-fill, minmax(200px, 1fr))`,
  collapsing to a fixed two-column layout below 520px. Each of the eight cards
  is an `<a class="jam-card">` showing the locally-vendored cover
  (`src/assets/ohgj/<slug>.png`, from phase-4) plus a mono index + title.
- **Links to itch.io** are the card's real `href` (`target="_blank"
  rel="noreferrer"`), so the gallery works with no JS and modified clicks
  (⌘/ctrl/middle) still open itch.io directly.
- **Lightbox / detail view**: a single reusable `role="dialog"
  aria-modal="true"` panel, `hidden` by default, that `shell.js` populates from
  each card's `data-jam-*` attributes (index, title, one-line note, cover, itch
  link) and opens on click. Full keyboard support: focus moves to the close
  button on open, is trapped with Tab, and returns to the opener on close;
  Escape, the scrim, and the × button all dismiss it. The detail view's "Play
  on itch.io ↗" button is a real itch link-out.
- **Styling** uses only SPLASH design tokens (no raw hex): gold reserved for
  the entry index, cyan for hover/focus energy, `--elev-*` for depth, and a
  blurred `--bg-void` scrim. Reduced-motion is honoured by the site-wide
  damping block.

Tests: `src/styles/jam-gallery.test.ts` (static file-as-text contract tests for
the markup, the token-only styles, and the shell.js upgrade behaviour).

### phase-5-task-2 — not started (separate checklist item, deps on task-1)
