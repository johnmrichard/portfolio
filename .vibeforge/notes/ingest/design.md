---
title: DESIGN
source: ingest
type: document
projectId: cfcba066-2e69-46c9-91b2-94809fc65040
tags:
  - ingest
  - document
kbDocumentId: 6df8008e-6a1c-4bdc-a1ee-09f33cd42676
---

# DESIGN

# SPLASH — Art Direction & Design System

> The visual foundation for John Richard's portfolio rebuild.
> Codename **SPLASH**: a dark, cinematic, game-splash-screen aesthetic for a
> games-focused software engineer. Bold type, deep atmosphere, one luminous
> light source.

**Status:** Phase-1 / task-1 — *definition only.* Tokens live in
[`tokens.scss`](./tokens.scss). Wiring the app onto them (theme provider, base
styles, font loading, migrating existing `.module.scss` files off the legacy
`variables.scss`) is **task-2** and is deliberately out of scope here.

---

## 1. The idea

A game splash screen has one job: in a single frame, make you feel the world
and the craft behind it. That's the target for this portfolio's first
impression on a hiring manager — *this person builds atmosphere and ships
polish.*

So the system is **dark-first and filmic**, not a bright SaaS marketing page:

- A deep **blue-black night canvas** with real depth (a void layer, a canvas, panels).
- A single **luminous gold light source** — the "splash" — used like a key light, never spread thin.
- An **electric-cyan** secondary for interaction and energy.
- **Grain + dither texture** over everything, reusing the project's existing
  `grit`/dithered-headshot assets, so surfaces feel printed/rendered rather than flat CSS.
- **Bold, tight display type** for title-screen weight; a quiet body face so the
  writing stays readable; and a **mono voice** for numerics and labels that
  quietly signals "engineer."

One decisive flourish per view (a glow, a splash-in, one pull moment). Restraint
everywhere else.

## 2. Color

Authored in **OKLch** for even perceptual steps and predictable contrast. Every
hue sits on a cool ~262° blue-black axis so the gold and cyan read as light
against a night scene.

| Role | Token | Value | Use |
|------|-------|-------|-----|
| Void | `--bg-void` | `oklch(9% 0.012 264)` | deepest layer, behind atmosphere |
| Canvas | `--bg` | `oklch(14% 0.014 264)` | page background |
| Surface | `--surface` | `oklch(18% 0.016 264)` | cards, panels |
| Raised | `--surface-2` / `--surface-3` | `22%` / `27%` | hover, inputs, popovers |
| Text | `--fg` | `oklch(96% 0.006 250)` | primary |
| Muted | `--fg-muted` / `--fg-subtle` | `72%` / `54%` | secondary / captions |
| Border | `--border` / `--border-strong` | `28%` / `38%` | hairlines / dividers |
| **Accent (gold)** | `--accent` | `oklch(80% 0.152 78)` | the splash — **max once or twice per view** |
| Accent pressed | `--accent-strong` | `oklch(72% 0.162 66)` | active / deeper amber |
| Accent (cyan) | `--accent-cool` | `oklch(78% 0.128 215)` | links, focus, interactive energy |
| Status | `--success` / `--warn` / `--danger` | green / amber / red | functional only |

**Heritage:** the gold is a dark-canvas re-lighting of the portfolio's historical
amber `#efb11d`, so the rebrand still feels continuous with the old identity.

**Rules**

- **Accent budget: the gold appears at most twice per view.** If a third gold
  moment appears, demote it to `--fg`, `--fg-muted`, or the cyan.
- Gold and cyan never fight. Gold = the hero light; cyan = interaction.
- Derive tints on the spot with `color-mix(in oklab, var(--accent) 14%, transparent)`.
  Do **not** create `--accent-100/200/...` ramp tokens.
- No purple/violet gradients. No warm beige/peach page washes. The canvas is
  always the cool night.

## 3. Typography

| Layer | Family | Role |
|-------|--------|------|
| Display | **Space Grotesk** (`--font-display`) | headings, hero, splash titles — bold + tight |
| Body | **Inter** (`--font-body`) | paragraphs, UI — body only, **never** a display face |
| Mono | **JetBrains Mono** (`--font-mono`) | numerics, eyebrows/kickers, code, metadata |

- **Fluid scale** (`--text-*` → `--display-*`) uses `clamp()` so type breathes
  from mobile to desktop without breakpoints. Hero tops out at `--display-lg`
  (up to 152px) for genuine title-screen scale.
- Display type is tracked tight (`--tracking-display: -0.02em`) and set at
  `--leading-tight`. Body sits at `--leading-normal` (1.55).
- Kickers/eyebrows: `--font-mono`, uppercase, `--tracking-label` (0.16em), in
  `--accent` or `--fg-subtle`.
- Fonts are declared as stacks only; **task-2** loads the actual web fonts. Until
  then the system-font fallbacks keep everything legible.

## 4. Spacing, layout & radii

- **4px base rhythm**: `--space-3xs` (2px) → `--space-6xl` (192px). The large
  steps (`4xl`/`5xl`/`6xl`) give the cinematic between-section breathing room.
- Layout: `--container-max` 1200px, `--container-wide` 1440px, fluid `--gutter`.
  `--header-height` (72px) and `--footer-height` (128px) preserved from legacy.
- **Radii stay crisp** (`--radius-sm` 6 → `--radius-xl` 24, `--radius-pill`).
  Cinematic = sharp; only interactive surfaces soften.

## 5. Elevation & light

On a dark canvas, depth is **ambient shadow + a light source**, not gray boxes.

- `--elev-1 … --elev-4`: increasing black ambient shadow for layering.
- `--glow-accent` / `--glow-cool`: the "splash" bloom (a thin colored ring + soft
  outer glow). **One glow per view**, reserved for the single most important element.
- `--ring`: accessible high-contrast cyan focus ring for keyboard users.

## 6. Motion

Cinematic timing: **weighted, decelerating entrances**; snappy feedback.

- Durations: `--dur-instant` 80ms · `--dur-fast` 160ms · `--dur-base` 240ms ·
  `--dur-slow` 420ms · `--dur-cinematic` 720ms (scene/hero transitions).
- Easings: `--ease-standard`, `--ease-out` (entrances), `--ease-in` (exits),
  `--ease-cinematic` (dramatic settle), `--ease-emphasis` (slight overshoot/pop).
- Signature moves (defined conceptually here, implemented in task-2):
  **splash-in** (scale + de-blur + fade for hero reveals) and **rise**
  (translateY + fade for scroll-in sections).
- `prefers-reduced-motion` collapses all cinematic durations to ~1ms globally
  (handled in `tokens.scss`).

## 7. Texture & atmosphere

The layer that makes it feel *rendered*, not templated.

- `--texture-grain` / `--texture-grain-sm`: the existing `grit-alpha.png` /
  `grit.png` assets, applied as a low-opacity (`--grain-opacity` ~0.05) overlay
  or mask — the same grit motif already used on the old text/titles.
- `--atmosphere`: a soft top-center gold radial bloom for hero backdrops.
- `--vignette`: a filmic edge-darkening frame toward `--bg-void`.
- The **dithered headshot** (`dithered-headshot-circle.png`) is the human anchor
  of the texture language — treat dither/halftone as an intentional motif, not noise.

## 8. Anti-slop guardrails (self-check before shipping any screen)

- ❌ No aggressive purple/violet gradients. ❌ No beige/peach/cream page washes.
- ❌ No emoji feature icons. ❌ No Inter/Roboto/Arial as a **display** face.
- ❌ No invented metrics or filler ("Feature One", lorem ipsum).
- ✅ Every color is a `var(--token)` (or a `color-mix()` of tokens) — no raw hex
  outside `tokens.scss`.
- ✅ Gold accent used at most twice per view; at most one glow per view.
- ✅ One image style per page; dither/grain is the connective texture.

## 9. How to consume the tokens

- **Preferred:** `var(--token)` everywhere (runtime-themeable, dark-first).
- **`.module.scss` compile-time needs:** use the mirrored `$color-*`, `$space-*`,
  `$font-*`, `$dur-*` variables or the `$colors` / `$space` Sass maps in `tokens.scss`.
- The legacy `variables.scss` is untouched; task-2 migrates modules onto these tokens.

See [`design-tokens.html`](../../design-tokens.html) for a live, rendered
specimen of the whole system.
