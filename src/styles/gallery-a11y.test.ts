/**
 * Contract tests for phase-6 / task-2 — responsive layout + accessibility of
 * the gallery across mobile and desktop.
 *
 * Phase-3 locked the responsive/a11y contract for the home + work pages only.
 * This phase extends that contract to EVERY page that carries a gallery or
 * gallery card — the OHGJ jam gallery, the four case studies, and the newly
 * built résumé — and pins down the gallery's keyboard/focus/contrast story:
 *   - responsive: viewport meta everywhere; the work grid, jam gallery, résumé
 *     skill grid, and case-study layout all collapse on small screens; media
 *     stays fluid; the page never scrolls sideways;
 *   - accessible: one <h1> per page, no heading-level skip, a keyboard focus
 *     ring on both gallery card types, a forced-colors outline, a high-contrast
 *     dark palette, and a fully keyboard-operable jam lightbox.
 * Read as text (no build, no render), so the contract holds regardless of build.
 */
import fs from "fs";
import path from "path";

const root = path.join(__dirname, "..", "..");
const read = (rel: string): string => fs.readFileSync(path.join(root, rel), "utf8");

const css = read("styles.css");
const shellJs = read("shell.js");

// Every page in the static track — the phase-3 suite only covered two of these.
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

/** Extract the first `:root { ... }` custom-property block from styles.css. */
const rootBlock = ((): string => {
  const start = css.indexOf(":root");
  const open = css.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === "{") depth += 1;
    if (css[i] === "}") {
      depth -= 1;
      if (depth === 0) return css.slice(open, i + 1);
    }
  }
  return "";
})();

describe("phase-6 — per-page responsive + a11y baseline (all gallery pages)", () => {
  PAGES.forEach((page) => {
    const html = read(page);

    it(`${page} declares a responsive, device-width viewport`, () => {
      expect(html).toMatch(/<meta[^>]*name="viewport"[^>]*width=device-width/);
    });

    it(`${page} declares a document language`, () => {
      expect(html).toMatch(/<html[^>]*lang="en"/);
    });

    it(`${page} has exactly one <h1>`, () => {
      expect((html.match(/<h1[\s>]/g) ?? []).length).toBe(1);
    });

    it(`${page} introduces an <h2> before the first <h3> (no heading skip)`, () => {
      const firstH2 = html.indexOf("<h2");
      const firstH3 = html.indexOf("<h3");
      expect(firstH2).toBeGreaterThan(-1);
      if (firstH3 > -1) expect(firstH2).toBeLessThan(firstH3);
    });

    it(`${page} keeps the skip link + one current-page marker`, () => {
      expect(html).toContain('class="skip-link" href="#content"');
      expect(html).toContain('id="content"');
      expect((html.match(/aria-current="page"/g) ?? []).length).toBe(1);
    });
  });
});

describe("phase-6 — gallery focus states + contrast", () => {
  it("gives keyboard users a visible ring via the cyan --ring token", () => {
    // Work-grid <a.proj-card> cards inherit the global focus-visible ring...
    expect(css).toMatch(/:focus-visible\s*\{[^}]*box-shadow:\s*var\(--ring\)/);
    // ...and the jam-gallery cards define their own to override their border.
    expect(css).toMatch(/\.jam-card:focus-visible[^}]*box-shadow:\s*var\(--ring\)/);
  });

  it("defines --ring as a real offset ring built on the interaction accent", () => {
    expect(rootBlock).toMatch(/--ring:[^;]*var\(--accent-cool\)/);
  });

  it("re-exposes a real outline under forced-colors (box-shadow rings are stripped)", () => {
    expect(css).toMatch(/@media\s*\(forced-colors:\s*active\)[\s\S]*?:focus-visible[^}]*outline:/);
  });

  it("ships a high-contrast dark palette (light text on a near-black canvas)", () => {
    const bg = Number(rootBlock.match(/--bg:\s*oklch\(\s*(\d+(?:\.\d+)?)%/)?.[1]);
    const fg = Number(rootBlock.match(/--fg:\s*oklch\(\s*(\d+(?:\.\d+)?)%/)?.[1]);
    expect(bg).toBeLessThan(25);
    expect(fg).toBeGreaterThan(85);
    // ~70+ points of OKLch lightness separation clears WCAG AA for body text.
    expect(fg - bg).toBeGreaterThan(60);
  });
});

describe("phase-6 — jam gallery is fully keyboard operable", () => {
  it("moves focus into the dialog on open and restores it on close", () => {
    expect(shellJs).toMatch(/lbClose[\s\S]*?\.focus\(\)/);
    expect(shellJs).toMatch(/lastFocused[\s\S]*?\.focus\(\)/);
  });

  it("traps Tab within the dialog and dismisses on Escape", () => {
    expect(shellJs).toMatch(/event\.key\s*!==\s*'Tab'/);
    expect(shellJs).toMatch(/shiftKey/);
    expect(shellJs).toMatch(/Escape/);
  });

  it("keeps modified clicks (new tab / middle click) heading to itch.io", () => {
    expect(shellJs).toMatch(/metaKey\s*\|\|\s*event\.ctrlKey/);
  });
});

describe("phase-6 — everything reflows on small screens", () => {
  it("guards against horizontal overflow and keeps media fluid", () => {
    expect(css).toMatch(/overflow-x:\s*hidden/);
    expect(css).toMatch(/img,\s*svg\s*\{[^}]*max-width:\s*100%/);
  });

  it("collapses the selected-work grid to a single column", () => {
    expect(css).toMatch(/@media\s*\(max-width:\s*820px\)\s*\{\s*\.work-grid\s*\{\s*grid-template-columns:\s*1fr/);
  });

  it("tightens the jam gallery on phones", () => {
    const gallery = css.slice(css.indexOf(".jam-gallery"));
    expect(css).toMatch(/\.jam-gallery\s*\{[^}]*repeat\(auto-fill/);
    expect(gallery).toMatch(/@media\s*\(max-width:\s*520px\)[\s\S]*?\.jam-gallery/);
  });

  it("collapses the résumé skill grid and the case-study layout", () => {
    expect(css).toMatch(/@media\s*\(max-width:\s*620px\)\s*\{\s*\.skill-grid\s*\{\s*grid-template-columns:\s*1fr/);
    expect(css).toMatch(/@media\s*\(max-width:\s*960px\)\s*\{\s*\.cs-layout\s*\{\s*grid-template-columns:\s*1fr/);
  });
});

describe("phase-6 — résumé page conforms to the shell + prints cleanly", () => {
  const html = read("resume.html");

  it("wires up the shared shell (js flag, shell.js, fonts, nav toggle)", () => {
    expect(html).toMatch(/documentElement\.className\s*\+=\s*' js'/);
    expect(html).toContain('src="shell.js"');
    expect(html).toMatch(/family=Inter/);
    expect(html).toMatch(/family=Space\+Grotesk/);
    expect(html).toContain('class="nav-toggle"');
    expect(html).toContain('aria-controls="nav-menu"');
    expect(html).toContain('id="nav-menu"');
  });

  it("marks the résumé nav item as the current page", () => {
    expect(html).toMatch(/href="resume\.html"[^>]*aria-current="page"/);
  });

  it("provides a print / save-as-PDF affordance backed by a print stylesheet", () => {
    expect(html).toMatch(/data-print/);
    expect(css).toContain("@media print");
    // the print sheet flattens the cinematic canvas and hides site chrome
    const printBlock = css.slice(css.indexOf("@media print"));
    expect(printBlock).toMatch(/\.topnav[\s\S]*?display:\s*none/);
  });
});
