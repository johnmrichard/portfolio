/**
 * Contract tests for phase-4 task-1 — One Hour Game Jam cover assets.
 *
 * Every OHGJ entry links to an itch.io page whose cover art we now vendor
 * locally under `src/assets/ohgj/<slug>.png`, so the gallery no longer depends
 * on itch's embed iframes at runtime. These tests read the files off disk (no
 * build, no render) and guard three things: the full set is present, each cover
 * is a real, non-trivial PNG, and each stays within an "optimized" size budget
 * so a future re-download can't silently reintroduce a multi-MB asset.
 */
import fs from "fs";
import path from "path";

const assetsDir = path.join(__dirname, "..", "assets", "ohgj");

// The eight entries, in the same order they appear on the OHGJ case study.
const slugs = [
  "guppy-grub",
  "greys-of-giza",
  "incendiary",
  "thingama-bob",
  "histone",
  "lacuna",
  "crop-til-you-drop",
  "slumbering-dragon",
];

// PNG signature: 89 50 4E 47 0D 0A 1A 0A.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MIN_BYTES = 1024; // >1KB — rules out an empty / error-page placeholder.
const MAX_BYTES = 512 * 1024; // ≤512KB — optimized covers, not raw uploads.

describe("phase-4 — OHGJ cover assets are vendored locally", () => {
  it("has the ohgj assets directory", () => {
    expect(fs.existsSync(assetsDir)).toBe(true);
  });

  it("contains exactly the eight expected covers and no strays", () => {
    const pngs = fs
      .readdirSync(assetsDir)
      .filter((f) => f.toLowerCase().endsWith(".png"))
      .sort();
    expect(pngs).toEqual([...slugs].map((s) => `${s}.png`).sort());
  });

  slugs.forEach((slug) => {
    const file = path.join(assetsDir, `${slug}.png`);

    it(`${slug}.png exists`, () => {
      expect(fs.existsSync(file)).toBe(true);
    });

    it(`${slug}.png is a valid PNG`, () => {
      const head = fs.readFileSync(file).subarray(0, PNG_MAGIC.length);
      expect(head.equals(PNG_MAGIC)).toBe(true);
    });

    it(`${slug}.png is non-trivial and within the optimized size budget`, () => {
      const { size } = fs.statSync(file);
      expect(size).toBeGreaterThan(MIN_BYTES);
      expect(size).toBeLessThanOrEqual(MAX_BYTES);
    });
  });
});
