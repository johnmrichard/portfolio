/**
 * Contract tests for phase-3 / task-1 — responsive, accessible, and
 * cross-browser correctness of the redesigned static track.
 *
 * The deliverable the preview renders is the standalone static track:
 *   `styles.css` + `index.html` + `portfolio.html` + `shell.js` at the root.
 * These tests read those files as text (they don't build or render) and guard
 * the correctness contract that phase-3 locks in:
 *   - responsive: viewport meta, overflow guards, fluid type, breakpoints that
 *     collapse the grids, and long-string wrapping so nothing overflows mobile;
 *   - accessible: single h1 per page, no heading-level skips, an .sr-only
 *     utility, a forced-colors focus outline, and site-wide reduced-motion;
 *   - cross-browser: prefixed backdrop-filter with an @supports fallback,
 *     svh/vh fallback pair, responsive media, and feature-guarded JS.
 */
import fs from "fs";
import path from "path";

const root = path.join(__dirname, "..", "..");
const read = (rel: string): string => fs.readFileSync(path.join(root, rel), "utf8");

const css = read("styles.css");
const shellJs = read("shell.js");
const pages: Array<[string, string]> = [
  ["index.html", read("index.html")],
  ["portfolio.html", read("portfolio.html")],
];

describe("phase-3 — responsive layout correctness", () => {
  pages.forEach(([name, html]) => {
    it(`${name} declares a responsive viewport`, () => {
      expect(html).toMatch(/<meta[^>]*name="viewport"[^>]*width=device-width/);
    });
  });

  it("guards the page against horizontal overflow", () => {
    expect(css).toMatch(/overflow-x:\s*hidden/);
  });

  it("wraps long unbreakable words / URLs / emails instead of overflowing", () => {
    // global safety net on the body ...
    expect(css).toMatch(/body\s*\{\s*overflow-wrap:\s*break-word/);
    // ... plus a targeted rule for the long mono contact strings
    expect(css).toMatch(/\.contact-links a[^{]*\{[^}]*min-width:\s*0/);
    expect(css).toMatch(/overflow-wrap:\s*anywhere/);
  });

  it("uses a fluid clamp() type scale rather than fixed sizes", () => {
    expect((css.match(/clamp\(/g) ?? []).length).toBeGreaterThan(5);
    expect(css).toMatch(/--gutter:\s*clamp\(/);
  });

  it("ships mobile/tablet breakpoints that collapse the multi-column grids", () => {
    expect(css).toMatch(/@media\s*\(max-width:\s*720px\)/);
    expect(css).toMatch(/@media\s*\(max-width:\s*820px\)/);
    expect(css).toMatch(/@media\s*\(max-width:\s*920px\)/);
    // the work grid becomes a single column on small screens
    expect(css).toMatch(/\.work-grid\s*\{\s*grid-template-columns:\s*1fr/);
    // the stat strip drops from four to two columns
    expect(css).toMatch(/\.stat-strip\s*\{\s*grid-template-columns:\s*repeat\(2,\s*1fr\)/);
    // the wide hero collapses to a single column
    expect(css).toMatch(/\.hero-grid\s*\{\s*grid-template-columns:\s*1fr/);
  });

  it("keeps media fluid within its container", () => {
    expect(css).toMatch(/img,\s*svg\s*\{[^}]*max-width:\s*100%/);
  });
});

describe("phase-3 — accessibility correctness", () => {
  pages.forEach(([name, html]) => {
    it(`${name} declares a document language`, () => {
      expect(html).toMatch(/<html[^>]*lang="en"/);
    });

    it(`${name} has exactly one <h1>`, () => {
      expect((html.match(/<h1[\s>]/g) ?? []).length).toBe(1);
    });

    it(`${name} introduces an <h2> before the first <h3> (no heading-level skip)`, () => {
      const firstH2 = html.indexOf("<h2");
      const firstH3 = html.indexOf("<h3");
      expect(firstH2).toBeGreaterThan(-1);
      if (firstH3 > -1) expect(firstH2).toBeLessThan(firstH3);
    });
  });

  it("defines a visually-hidden .sr-only utility for off-screen labels", () => {
    expect(css).toMatch(/\.sr-only\s*\{[^}]*position:\s*absolute/);
  });

  it("exposes a real focus outline under forced-colors (box-shadow rings are stripped there)", () => {
    expect(css).toMatch(/@media\s*\(forced-colors:\s*active\)[\s\S]*?:focus-visible[^}]*outline:/);
  });

  it("honours prefers-reduced-motion site-wide, not just for reveals", () => {
    const rm = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(rm).toMatch(/transition-duration:\s*0\.01ms\s*!important/);
    expect(rm).toMatch(/animation-duration:\s*0\.01ms\s*!important/);
  });

  it("keeps the skip link + visible focus ring from the shell", () => {
    expect(css).toContain(".skip-link");
    expect(css).toMatch(/:focus-visible[\s\S]*box-shadow:\s*var\(--ring\)/);
  });
});

describe("phase-3 — cross-browser correctness", () => {
  it("prefixes backdrop-filter for WebKit", () => {
    expect(css).toContain("-webkit-backdrop-filter");
    expect(css).toContain("backdrop-filter:");
  });

  it("provides an opaque nav fallback where backdrop-filter is unsupported", () => {
    expect(css).toMatch(/@supports not \(\(backdrop-filter[\s\S]*?\.topnav\s*\{\s*background:/);
  });

  it("pairs a 100vh fallback before the 100svh dynamic-viewport unit", () => {
    const vhIdx = css.indexOf("min-height: 100vh");
    const svhIdx = css.indexOf("min-height: 100svh");
    expect(vhIdx).toBeGreaterThan(-1);
    expect(svhIdx).toBeGreaterThan(vhIdx);
  });

  it("feature-guards the reveal-on-scroll enhancement in both pages", () => {
    pages.forEach(([, html]) => {
      expect(html).toMatch(/'IntersectionObserver' in window/);
      expect(html).toMatch(/prefers-reduced-motion/);
    });
  });

  it("uses a cross-browser matchMedia listener in shell.js (addEventListener + addListener)", () => {
    expect(shellJs).toContain("addEventListener");
    expect(shellJs).toContain("addListener");
  });
});
