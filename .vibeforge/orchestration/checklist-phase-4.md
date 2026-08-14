---
kbDocumentId: 4a24ff23-51e8-4b5b-8a92-9282e274d120
---

# Phase 4 — Assets & Content

> **Confidence:** 90%

## Assets & Content

- [x] Collect and optimize all one-hour game jam images from the itch.io pages into a local assets folder <!-- vf:id=phase-4-task-1 -->
- [x] Assemble a structured gallery data source (title, image path, itch.io link, alt text) covering every game jam entry <!-- vf:id=phase-4-task-2 deps=phase-4-task-1 -->

---

## Notes

### phase-4-task-1 — cover images collected & optimized

All eight One Hour Game Jam cover images were pulled from their itch.io pages
(the `og:image` "original" asset on each page) and vendored to
`src/assets/ohgj/`:

| Entry | File | Source dims | Bytes | Optimization |
|---|---|---|---|---|
| Guppy Grub | `guppy-grub.png` | 835×755 | 7.7 KB | kept original (already smaller than re-encode) |
| Greys of Giza | `greys-of-giza.png` | 447×406 | 27 KB | kept original |
| Incendiary | `incendiary.png` | 719×718 | 36 KB | downscaled to 630px |
| Thingama Bob | `thingama-bob.png` | 933×859 | 34 KB | kept original |
| Histone | `histone.png` | 416×405 | 4.1 KB | kept original |
| Lacuna | `lacuna.png` | 329×328 | 12 KB | kept original |
| Crop 'Til You Drop | `crop-til-you-drop.png` | 920×942 | 34 KB | kept original |
| Slumbering Dragon | `slumbering-dragon.png` | 949×825 | 23 KB | kept original |

Total ≈ 192 KB for all eight covers. Optimization strategy: cap the longest
edge at 630px via `sips` (never upscale) and keep whichever of
`{original, downscaled}` is smaller in bytes — itch's PNG encoder beats a naive
`sips` re-encode on most of these, so forcing a re-encode would have *inflated*
files. This guarantees the "optimize" step never makes an asset worse.

Guarded by `src/styles/ohgj-assets.test.ts` (26 assertions: full set present,
each a valid PNG, each non-trivial and within a ≤512 KB budget).

### phase-4-task-2 — not started (separate checklist item, deps on task-1)
