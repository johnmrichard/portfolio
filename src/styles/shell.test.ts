/**
 * Contract tests for the SPLASH global shell (phase-2 / task-1).
 *
 * The shell (nav/header, footer, page scaffold) lives in the standalone
 * static track: `styles.css` + `index.html` + `portfolio.html` + `shell.js`
 * at the project root. These tests read those files as text (they don't build
 * or render) and guard the shell contract:
 *   - the shell is on the locked SPLASH palette (luminous gold, not the old
 *     wireframe vermilion) authored in OKLch;
 *   - the header is a sticky, frosted, scroll-aware bar with an accessible
 *     mobile drawer that has a no-JS fallback;
 *   - the page is accessible (skip link, visible focus ring);
 *   - the footer is the structured SPLASH footer;
 *   - both pages wire up the shared shell (fonts, skip link, toggle, shell.js).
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

/** Extract the first `:root { ... }` custom-property block from the CSS. */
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

describe("SPLASH shell — palette is on-system (gold, not wireframe vermilion)", () => {
  it("styles.css exists and is non-trivial", () => {
    expect(css.length).toBeGreaterThan(2000);
  });

  it("sets the signature accent to the SPLASH gold (hue ~78), authored in OKLch", () => {
    const accent = rootBlock.match(/--accent:\s*([^;]+);/)?.[1] ?? "";
    expect(accent).toMatch(/oklch\(\s*80%\s+0\.152\s+78\s*\)/);
  });

  it("drops the old wireframe vermilion accent entirely", () => {
    expect(css).not.toContain("0.21 25");
  });

  it("declares the electric-cyan interaction accent", () => {
    expect(rootBlock).toMatch(/--accent-cool:\s*oklch\(/);
  });

  it("carries no raw-hex color values in :root (heritage prose aside)", () => {
    const withoutComments = rootBlock
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/[^\n]*/g, "");
    expect(withoutComments.match(/#[0-9a-fA-F]{3,8}\b/g)).toBeNull();
  });

  it("keeps Space Grotesk for display and Inter for body (never Inter as display)", () => {
    const display = rootBlock.match(/--font-display:[^;]+;/)?.[0] ?? "";
    const body = rootBlock.match(/--font-body:[^;]+;/)?.[0] ?? "";
    expect(display).toContain("Space Grotesk");
    expect(display).not.toMatch(/Inter|Roboto|Arial/);
    expect(body).toContain("Inter");
  });

  it("exposes the shell tokens the layout depends on", () => {
    ["--ring", "--atmosphere", "--vignette", "--texture-grain", "--header-height", "--footer-height", "--z-sticky"].forEach(
      (t) => expect(rootBlock).toContain(`${t}:`),
    );
  });
});

describe("SPLASH shell — cinematic page scaffold + accessibility", () => {
  it("paints fixed filmic texture layers behind content", () => {
    expect(css).toMatch(/body::before[\s\S]*var\(--texture-grain\)/);
    expect(css).toMatch(/body::after[\s\S]*var\(--vignette\)/);
  });

  it("provides an accessible skip link", () => {
    expect(css).toContain(".skip-link");
    expect(css).toMatch(/\.skip-link:focus\s*\{[^}]*top:/);
  });

  it("renders a visible focus ring via the cyan --ring token", () => {
    expect(css).toMatch(/:focus-visible\s*\{[^}]*box-shadow:\s*var\(--ring\)/);
  });

  it("honours prefers-reduced-motion", () => {
    expect(css).toContain("prefers-reduced-motion");
  });
});

describe("SPLASH shell — sticky, scroll-aware header with a mobile drawer", () => {
  it("is a sticky, frosted bar layered at the sticky z-index", () => {
    const nav = css.match(/\.topnav\s*\{[^}]*\}/)?.[0] ?? "";
    expect(nav).toMatch(/position:\s*sticky/);
    expect(nav).toMatch(/backdrop-filter:\s*blur/);
    expect(nav).toMatch(/z-index:\s*var\(--z-sticky\)/);
  });

  it("has a scroll-state hook", () => {
    expect(css).toContain(".topnav.is-scrolled");
  });

  it("ships a mobile toggle + drawer that only activates when JS is present", () => {
    expect(css).toContain(".nav-toggle");
    expect(css).toContain(".nav-links.is-open");
    expect(css).toMatch(/\.js\s+\.nav-toggle/);
    expect(css).toMatch(/\.js\s+\.nav-links/);
  });
});

describe("SPLASH shell — structured footer", () => {
  it("styles the structured footer regions", () => {
    [".footer-inner", ".footer-nav", ".footer-base", ".footer-tag"].forEach((c) =>
      expect(css).toContain(c),
    );
  });

  it("seats the footer on the void layer with a single gold edge light", () => {
    const foot = css.match(/\.pagefoot\s*\{[^}]*\}/)?.[0] ?? "";
    expect(foot).toMatch(/background:\s*var\(--bg-void\)/);
    expect(css).toMatch(/\.pagefoot::before[\s\S]*--accent-line/);
  });
});

describe("SPLASH shell — shell.js progressive enhancement", () => {
  it("wraps behaviour in an IIFE and enhances the known hooks", () => {
    ["nav-toggle", "nav-menu", "is-open", "aria-expanded", "is-scrolled", "data-year", "Escape"].forEach(
      (token) => expect(shellJs).toContain(token),
    );
  });
});

describe("SPLASH shell — both pages wire up the shared shell", () => {
  pages.forEach(([name, html]) => {
    describe(name, () => {
      it("sets the progressive-enhancement flag early and loads shell.js", () => {
        expect(html).toMatch(/documentElement\.className\s*\+=\s*' js'/);
        expect(html).toContain('src="shell.js"');
      });

      it("loads the Inter body face alongside display + mono", () => {
        expect(html).toMatch(/family=Inter/);
        expect(html).toMatch(/family=Space\+Grotesk/);
      });

      it("has a skip link pointing at the content landmark", () => {
        expect(html).toContain('class="skip-link" href="#content"');
        expect(html).toContain('id="content"');
      });

      it("exposes an accessible mobile nav toggle bound to the menu", () => {
        expect(html).toContain('class="nav-toggle"');
        expect(html).toContain('aria-controls="nav-menu"');
        expect(html).toContain('aria-expanded="false"');
        expect(html).toContain('id="nav-menu"');
      });

      it("marks exactly one current-page nav item", () => {
        const currents = html.match(/aria-current="page"/g) ?? [];
        expect(currents.length).toBe(1);
      });

      it("renders the structured footer with a live year", () => {
        expect(html).toContain("footer-inner");
        expect(html).toContain("data-year");
      });
    });
  });
});
