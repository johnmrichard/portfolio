/**
 * Contract tests for the SPLASH design-token system (phase-1 / task-1).
 *
 * These guard the *definition* of the system: they assert that tokens.scss
 * declares every token the rest of the app (and task-2's theming layer) will
 * depend on, that the palette is dark-first, and that no stray legacy raw-hex
 * colors leaked into the new token block. They do not compile Sass — they read
 * the source of truth as text so the contract is enforced regardless of build.
 */
import fs from "fs";
import path from "path";

const tokensPath = path.join(__dirname, "tokens.scss");
const tokens = fs.readFileSync(tokensPath, "utf8");

/** Extract just the primary `:root { ... }` custom-property block. */
const rootBlock = ((): string => {
  const start = tokens.indexOf(":root");
  const open = tokens.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < tokens.length; i += 1) {
    if (tokens[i] === "{") depth += 1;
    if (tokens[i] === "}") {
      depth -= 1;
      if (depth === 0) return tokens.slice(open, i + 1);
    }
  }
  return "";
})();

describe("SPLASH design tokens — source file", () => {
  it("exists and is non-trivial", () => {
    expect(tokens.length).toBeGreaterThan(1000);
  });

  it("exposes a :root custom-property block", () => {
    expect(rootBlock).toContain("--bg");
    expect(rootBlock.length).toBeGreaterThan(500);
  });
});

describe("SPLASH design tokens — required CSS custom properties", () => {
  const required: Record<string, string[]> = {
    color: [
      "--bg-void",
      "--bg",
      "--surface",
      "--surface-2",
      "--fg",
      "--fg-muted",
      "--fg-subtle",
      "--border",
      "--border-strong",
      "--accent",
      "--accent-strong",
      "--accent-cool",
      "--success",
      "--warn",
      "--danger",
    ],
    typography: [
      "--font-display",
      "--font-body",
      "--font-mono",
      "--text-base",
      "--text-2xl",
      "--display-lg",
      "--weight-bold",
      "--leading-normal",
      "--tracking-display",
    ],
    spacing: [
      "--space-2xs",
      "--space-md",
      "--space-2xl",
      "--space-5xl",
      "--container-max",
      "--gutter",
      "--header-height",
      "--footer-height",
    ],
    radii: ["--radius-sm", "--radius-md", "--radius-lg", "--radius-pill"],
    elevation: [
      "--elev-1",
      "--elev-4",
      "--glow-accent",
      "--glow-cool",
      "--ring",
    ],
    motion: [
      "--dur-fast",
      "--dur-base",
      "--dur-cinematic",
      "--ease-standard",
      "--ease-out",
      "--ease-cinematic",
      "--ease-emphasis",
    ],
    texture: ["--texture-grain", "--atmosphere", "--vignette", "--grain-opacity"],
  };

  Object.entries(required).forEach(([group, names]) => {
    describe(group, () => {
      names.forEach((name) => {
        it(`declares ${name}`, () => {
          expect(rootBlock).toContain(`${name}:`);
        });
      });
    });
  });
});

describe("SPLASH design tokens — art direction guarantees", () => {
  it("is dark-first: base canvas lightness is low", () => {
    const match = rootBlock.match(/--bg:\s*oklch\(\s*(\d+(?:\.\d+)?)%/);
    expect(match).not.toBeNull();
    const lightness = Number(match![1]);
    expect(lightness).toBeLessThan(25);
  });

  it("primary foreground is light (high lightness) for contrast on dark bg", () => {
    const match = rootBlock.match(/--fg:\s*oklch\(\s*(\d+(?:\.\d+)?)%/);
    expect(match).not.toBeNull();
    expect(Number(match![1])).toBeGreaterThan(85);
  });

  it("authors color in OKLch, not legacy raw hex, inside :root", () => {
    // Strip SCSS comments first: a hex reference in prose (e.g. documenting the
    // gold's heritage) is fine; what must not appear is a raw-hex *value*.
    const withoutComments = rootBlock
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/[^\n]*/g, "");
    const hexInRoot = withoutComments.match(/#[0-9a-fA-F]{3,8}\b/g);
    expect(hexInRoot).toBeNull();
  });

  it("uses Space Grotesk for display and never Inter/Roboto/Arial as the display face", () => {
    const displayLine = rootBlock.match(/--font-display:[^;]+;/)?.[0] ?? "";
    expect(displayLine).toContain("Space Grotesk");
    expect(displayLine).not.toMatch(/Inter|Roboto|Arial/);
  });

  it("keeps Inter to the body face only", () => {
    const bodyLine = rootBlock.match(/--font-body:[^;]+;/)?.[0] ?? "";
    expect(bodyLine).toContain("Inter");
  });

  it("honors prefers-reduced-motion by collapsing cinematic durations", () => {
    expect(tokens).toContain("prefers-reduced-motion");
    const reducedBlock = tokens.slice(tokens.indexOf("prefers-reduced-motion"));
    expect(reducedBlock).toMatch(/--dur-cinematic:\s*1ms/);
  });
});

describe("SPLASH design tokens — SCSS mirrors for module consumption", () => {
  it("exposes mirrored $color-* variables", () => {
    expect(tokens).toContain("$color-accent:");
    expect(tokens).toContain("$color-bg:");
    expect(tokens).toContain("$color-fg:");
  });

  it("exposes mirrored font + spacing variables", () => {
    expect(tokens).toContain("$font-display:");
    expect(tokens).toContain("$space-md:");
  });

  it("exposes Sass maps for programmatic use", () => {
    expect(tokens).toContain("$colors:");
    expect(tokens).toContain("$space:");
  });

  it("preserves legacy layout dimensions", () => {
    expect(tokens).toContain("$header-height: 72px");
    expect(tokens).toContain("$footer-height: 128px");
  });
});
