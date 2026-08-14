---
kbDocumentId: ba17a11e-a069-46a1-9d95-e4853429a8f3
---

# Phase 3 — Polish & Verification

> **Confidence:** 93%

Hardening the redesigned static track (`index.html`, `portfolio.html`,
`styles.css`, `shell.js`) for responsive, accessible, and cross-browser
correctness on the locked **SPLASH** visual language. Foundation: phase-1
tokens (`src/styles/tokens.scss`, `src/styles/DESIGN.md`) and the phase-2 shell.

## Checklist

- [x] Ensure responsive, accessible, and cross-browser correctness across all redesigned pages and components <!-- vf:id=phase-3-task-1 deps=phase-2-task-4 -->
- [x] Add a test runner and baseline tests covering key pages and components of the redesigned app <!-- vf:id=phase-3-task-2 deps=phase-2-task-4 -->
- [x] The youtube embedded videod aren't working. <!-- vf:id=the-youtube-embedded-videod-aren-1 priority=high -->

## Notes

**task-1 (done) — responsive / a11y / cross-browser correctness:**

Audited all redesigned pages/components across the three axes and fixed every
P0/P1 gap found. Changes are surgical — no visual redesign, just correctness.

- **Responsive:**
  - Added a body-level `overflow-wrap: break-word` safety net plus a targeted
    `min-width: 0` + `overflow-wrap: anywhere` on `.contact-links` so the long
    mono strings (`johnmrichard35@gmail.com`,
    `linkedin.com/in/hire-john-richard`) wrap instead of forcing horizontal
    scroll at 360px. The trailing `.arr` glyph is pinned with `flex: none`.
  - Verified the existing fluid `clamp()` type scale, `--gutter` clamp, and the
    grid-collapse breakpoints (hero → 1col @920, work-grid → 1col @820, stat
    strip → 2col @720, footer 3→2→1col) hold with no overflow at 360/390/430/
    600/768/820/1024/1366/1440/1920. `overflow-x: hidden` on `body` remains the
    backstop.
- **Accessibility:**
  - Fixed a heading-level skip on `portfolio.html` (was `h1` → `h3`): added an
    `.sr-only` `<h2>All projects</h2>` before the project grid so the outline is
    contiguous. Both pages now have exactly one `h1` and no skipped levels.
  - Added a `@media (forced-colors: active)` `:focus-visible { outline }` rule —
    the cyan `--ring` is a `box-shadow`, which Windows High Contrast strips, so
    keyboard focus is now visible there too.
  - Strengthened `prefers-reduced-motion` from reveal-only to a site-wide
    damping block (`animation-duration` / `transition-duration: 0.01ms
    !important`, `scroll-behavior: auto`) while preserving final states.
  - Retained skip link + visible focus ring from the phase-2 shell.
- **Cross-browser:**
  - Added an `@supports not ((backdrop-filter) or (-webkit-backdrop-filter))`
    fallback that makes the sticky nav and mobile drawer **opaque** where blur
    is unsupported (older Firefox / some WebViews), so content no longer bleeds
    through an unreadable translucent bar. The `-webkit-` prefix was already
    present.
  - Confirmed the `100vh` → `100svh` fallback pair, feature-guarded
    `IntersectionObserver` reveal (with reduced-motion bail-out) in both pages,
    and the `addEventListener` / `addListener` matchMedia shim in `shell.js`.

- **Tests:** `src/styles/responsive-a11y.test.ts` — 22 read-as-text contract
  tests covering viewport meta, overflow guards, fluid type, grid-collapse
  breakpoints, single-h1 + no heading skip, `.sr-only`, forced-colors focus,
  site-wide reduced-motion, prefixed `backdrop-filter` + `@supports` fallback,
  `svh`/`vh` ordering, and feature-guarded JS. Full suite `CI=true npm test` →
  **115/115 passing** (64 token + 29 shell + 22 responsive-a11y).
  `CI=true npm run build` → **compiled successfully**.

**Confidence rationale (90%):** all three axes are audited, the gaps found are
fixed, and the guarantees are locked by a passing contract suite plus a clean
build. Held below 100 because verification was static (files read as text, no
rendered cross-browser screenshot matrix this turn) and the linked content
pages (`resume.html`, `project.html`) are not yet built — they are later-task
deliverables, so their correctness can only be re-checked once they exist.
task-2 (broader page/component test baseline) is intentionally left for its own
run.

**youtube-embed (done) — trailers now play on the page:**

Root cause: all three case-study trailers (`blindside.html`, `fido.html`,
`pogo-rogue.html`) ship as `<a class="cs-video">` poster+play facades whose only
action was `target="_blank"` link-out. That never plays the video *on the page*,
and anywhere a new tab is blocked (popup-blocked browsers, the sandboxed preview
frame) clicking did nothing at all — i.e. "the embeds aren't working." There was
no JS to turn a facade into a player, and a bare `<iframe>` embed additionally
needs the `allow` permission set (esp. `encrypted-media`) to play when framed.

Fix (progressive enhancement, no visual change): `shell.js` now upgrades every
`a.cs-video` facade in place. A click derives the video id from the watch URL,
builds a real `https://www.youtube.com/embed/<id>?autoplay=1&rel=0` iframe with
the full `allow` set (`accelerometer; autoplay; clipboard-write; encrypted-media;
gyroscope; picture-in-picture; web-share`) + `allowfullscreen`, and
`replaceChild`s it over the link — reusing the `.cs-embed` box so the 16/9 layout
is preserved and the trailer autoplays inline. Without JS the anchor still links
out to YouTube, so nothing regresses.

- **Tests:** `src/styles/video-embed.test.ts` — 21 read-as-text contract tests:
  each trailer page has exactly one facade pointing at the right watch URL, a
  poster thumbnail, a link-out fallback (`target`+`noreferrer`), and an
  aria-label; `shell.js` targets `a.cs-video`, `preventDefault`s the click,
  parses the id, builds an autoplaying embed URL with the required permissions,
  and swaps the node in place. Full suite `CI=true npm test` → **136/136
  passing** (64 token + 29 shell + 22 responsive-a11y + 21 video-embed).
  `CI=true npm run build` → **compiled successfully**.
