/**
 * Contract tests for phase-6 verification — mono font-weight integrity.
 *
 * Regression guard for a real defect found during the phase-6 verify pass:
 * `.skip-link` was styled `font-family: var(--font-mono); font-weight: 600`,
 * but every production page loads JetBrains Mono at weights 400;500 only — so
 * the (keyboard-focused) skip link rendered as a browser-synthesized faux-bold
 * instead of the real typeface.
 *
 * The contract, enforced as text off disk (no build, no render): every explicit
 * numeric `font-weight` applied in a `styles.css` rule that also sets the mono
 * family must correspond to a JetBrains Mono weight that is actually loaded on
 * EVERY production page. This makes any future "mono at an unloaded weight"
 * regression fail loudly rather than ship a faux-bold glyph.
 */
import fs from "fs";
import path from "path";

const root = path.join(__dirname, "..", "..");
const read = (rel: string): string => fs.readFileSync(path.join(root, rel), "utf8");
const css = read("styles.css");

// Every user-facing page in the static track (mirrors link-integrity.test.ts).
const PAGES = [
  "index.html",
  "portfolio.html",
  "ohgj.html",
  "blindside.html",
  "fido.html",
  "pogo-rogue.html",
  "wormwood.html",
  "resume.html",
] as const;

/** JetBrains Mono weights declared in a page's Google Fonts `css2` URL. */
const loadedMonoWeights = (html: string): number[] => {
  // family=JetBrains+Mono:wght@400;500  (also tolerates an ital,wght axis)
  const m = html.match(/family=JetBrains\+Mono:(?:ital,)?wght@([0-9;,]+)/);
  if (!m) return [];
  return m[1]
    .split(";")
    .map((seg) => Number(seg.split(",").pop())) // last token of "0,500" is the weight
    .filter((n) => Number.isFinite(n));
};

/**
 * Every explicit numeric `font-weight` used in a rule whose declaration body
 * also sets `--font-mono`, paired with a snippet of its selector for messaging.
 * Innermost `{ ... }` blocks only, so `@media { ... }` wrappers are skipped.
 */
const monoWeightUsages = ((): Array<{ selector: string; weight: number }> => {
  const out: Array<{ selector: string; weight: number }> = [];
  const block = /([^{}]+)\{([^{}]*)\}/g;
  let match: RegExpExecArray | null;
  while ((match = block.exec(css)) !== null) {
    const selector = match[1].trim().replace(/\s+/g, " ");
    const body = match[2];
    if (!/--font-mono/.test(body)) continue;
    const fw = body.match(/font-weight:\s*(\d{3})/);
    if (!fw) continue; // no explicit weight → inherits (400), always safe
    out.push({ selector: selector.slice(-60), weight: Number(fw[1]) });
  }
  return out;
})();

describe("phase-6 — JetBrains Mono is loaded at every weight the CSS uses", () => {
  const perPage: Record<string, number[]> = {};
  for (const page of PAGES) perPage[page] = loadedMonoWeights(read(page));

  it("every production page loads JetBrains Mono with at least weights 400 and 500", () => {
    for (const page of PAGES) {
      expect(perPage[page]).toEqual(expect.arrayContaining([400, 500]));
    }
  });

  it("all production pages load the same JetBrains Mono weight set (no drift)", () => {
    const baseline = [...perPage[PAGES[0]]].sort().join(";");
    for (const page of PAGES) {
      expect([...perPage[page]].sort().join(";")).toBe(baseline);
    }
  });

  it("finds the mono declarations it is meant to guard", () => {
    // sanity: the parser actually located mono rules (e.g. .skip-link, .brand-mark)
    expect(monoWeightUsages.length).toBeGreaterThan(0);
  });

  it("never applies a mono font-weight that isn't loaded on some page (faux-bold guard)", () => {
    const offenders: string[] = [];
    for (const { selector, weight } of monoWeightUsages) {
      for (const page of PAGES) {
        if (!perPage[page].includes(weight)) {
          offenders.push(`"${selector}" uses font-weight:${weight}, not loaded on ${page}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });
});
