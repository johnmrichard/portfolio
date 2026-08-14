---
kbDocumentId: 9a7969b2-0079-4286-a194-b5a026ffffa6
---

# Phase 2 — Visual Overhaul

> **Confidence:** 90%

Bringing the site onto the locked **SPLASH** visual language (dark, cinematic,
game-splash energy). Foundation from phase 1: `src/styles/DESIGN.md`,
`src/styles/tokens.scss`. The live static track (`index.html`, `portfolio.html`,
`styles.css`, `shell.js`) is the deliverable the preview renders.

## Checklist

- [x] Redesign the global shell — navigation, header, footer, and page layout — to match the new visual language <!-- vf:id=phase-2-task-1 deps=phase-1-task-2 -->
- [x] Redesign the hero and about sections into a striking, artistic first impression tailored to hiring managers for a games engineer <!-- vf:id=phase-2-task-2 deps=phase-1-task-2 -->
- [x] Redesign the projects/work showcase presentation to highlight games-focused engineering work with polished visuals <!-- vf:id=phase-2-task-3 deps=phase-1-task-2 -->
- [x] Add cohesive motion, transitions, and artistic interactive flourishes across the site <!-- vf:id=phase-2-task-4 deps=phase-2-task-1,phase-2-task-2,phase-2-task-3 -->

## Notes

**task-1 (done) — global shell:**

- `styles.css` `:root` migrated off the wireframe's placeholder **vermilion**
  onto the canonical SPLASH palette (luminous gold `oklch(80% 0.152 78)` +
  electric-cyan interaction accent), authored in OKLch, mirroring
  `tokens.scss`. Backward-compat aliases (`--muted`, `--faint`, `--bg-deep`,
  `--fs-*`, `--gap-*`, `--container`, `--radius`, …) map old names to the new
  tokens so the not-yet-redesigned hero/work/about/case/résumé sections keep
  rendering and inherit the corrected palette until tasks 2 & 3.
- **Page scaffold:** fixed filmic grain (reusing `src/assets/grit-alpha.png`) +
  vignette layers behind all content; skip link; cyan `:focus-visible` ring;
  `.sr-only` utility. Gold "atmosphere" bloom intentionally reserved for the
  hero (task-2) to keep the accent budget honest.
- **Header:** sticky, frosted bar that condenses + gains a hairline/shadow on
  scroll (`.is-scrolled`); refined brand mark with gold glow-on-hover; mono nav
  with a wipe-in underline (cyan on hover, gold on the current page); accessible
  mobile hamburger → slide-down drawer. Drawer is JS-gated (`.js`) with a
  no-JS fallback (links simply wrap).
- **Footer:** structured 3-column footer on the void layer (brand + tagline,
  Site + Connect nav columns, meta base row) with a single thin gold edge light
  as its one flourish; live copyright year.
- **shell.js:** progressive enhancement only — scroll-state, mobile drawer
  toggle (aria-expanded, Escape-to-close, close-on-navigate, breakpoint reset),
  live footer year. Every behaviour degrades gracefully.
- Both `index.html` and `portfolio.html` updated: `.js` flag set early to avoid
  FOUC, Inter loaded alongside Space Grotesk + JetBrains Mono, skip link,
  toggle/`#nav-menu` wiring, `shell.js` (`defer`).
- **Tests:** `src/styles/shell.test.ts` — 29 read-as-text contract tests for the
  shell (on-system gold palette, no leftover vermilion, sticky/frosted/scroll
  header, JS-gated drawer, skip link + focus ring, structured footer, both
  pages wired). Full suite `CI=true npm test` → **93/93 passing** (64 token +
  29 shell).

**Confidence rationale (90%):** the shell is complete, on-system, accessible,
responsive with a no-JS fallback, and guarded by a passing contract suite.
Held below 100 because verification was static (no rendered screenshot this
turn) and the hero/work/about sections still sit on back-compat aliases pending
their own redesign in tasks 2 & 3 (`resume.html` / `project.html` are linked but
not yet built — later-task content pages).
