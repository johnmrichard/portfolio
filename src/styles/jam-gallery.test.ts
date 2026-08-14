/**
 * Contract tests for phase-5 / task-1 — the One Hour Game Jam gallery.
 *
 * The deliverable is the gallery section on `ohgj.html`: a responsive cover
 * grid whose cards link to their itch.io pages (the no-JS fallback), plus a
 * reusable in-page detail lightbox that `shell.js` opens on click, all styled
 * with the SPLASH design tokens. These tests read the static files as text
 * (no build, no render) and guard three halves of that contract:
 *   - markup: eight cards, correct itch.io links + local covers + data-* for
 *     the lightbox, and one hidden accessible dialog;
 *   - styles: a responsive grid + card + lightbox that only reference tokens;
 *   - behaviour: shell.js upgrades the cards into the dialog with real focus
 *     management and keyboard dismissal, while leaving the links intact.
 */
import fs from "fs";
import path from "path";

const root = path.join(__dirname, "..", "..");
const read = (rel: string): string => fs.readFileSync(path.join(root, rel), "utf8");

const html = read("ohgj.html");
const css = read("styles.css");
const shellJs = read("shell.js");

// The eight entries, in the order they appear on the OHGJ case study.
const entries: Array<[string, string]> = [
  ["Guppy Grub", "guppy-grub"],
  ["Greys of Giza", "greys-of-giza"],
  ["Incendiary", "incendiary"],
  ["Thingama Bob", "thingama-bob"],
  ["Histone", "histone"],
  ["Lacuna", "lacuna"],
  ["Crop 'Til You Drop", "crop-til-you-drop"],
  ["Slumbering Dragon", "slumbering-dragon"],
];

// Isolate each <a class="jam-card">…</a> block for per-card assertions.
const cardBlocks = html.match(/<a class="jam-card"[\s\S]*?<\/a>/g) ?? [];

describe("phase-5 — gallery grid markup", () => {
  it("has a single .jam-gallery grid container", () => {
    expect((html.match(/class="jam-gallery"/g) ?? []).length).toBe(1);
  });

  it("renders exactly one card per game jam entry (eight total)", () => {
    expect(cardBlocks.length).toBe(entries.length);
  });

  entries.forEach(([title, slug], i) => {
    const card = cardBlocks[i] ?? "";
    const idx = String(i + 1).padStart(2, "0");

    it(`card ${idx} (${title}) links to its itch.io page`, () => {
      expect(card).toContain(`href="https://johnrichard.itch.io/${slug}"`);
    });

    it(`card ${idx} keeps a safe cross-tab link-out (target + noreferrer)`, () => {
      expect(card).toMatch(/target="_blank"/);
      expect(card).toMatch(/rel="noreferrer"/);
    });

    it(`card ${idx} shows the locally vendored cover with alt text`, () => {
      expect(card).toContain(`src/assets/ohgj/${slug}.png`);
      expect(card).toContain(`alt="${title} cover art"`);
    });

    it(`card ${idx} carries the data-* the lightbox reads`, () => {
      expect(card).toContain(`data-jam-idx="${idx}"`);
      expect(card).toContain(`data-jam-title="${title}"`);
      expect(card).toContain(`data-jam-img="src/assets/ohgj/${slug}.png"`);
      expect(card).toContain(`data-jam-link="https://johnrichard.itch.io/${slug}"`);
      expect(card).toMatch(/data-jam-desc="[^"]+"/);
    });
  });
});

describe("phase-5 — lightbox / detail-view markup", () => {
  const lb = /<div class="jam-lightbox"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/.exec(html)?.[0] ?? "";

  it("ships a single reusable lightbox dialog", () => {
    expect((html.match(/class="jam-lightbox"/g) ?? []).length).toBe(1);
  });

  it("is a proper modal dialog for assistive tech", () => {
    expect(lb).toMatch(/role="dialog"/);
    expect(lb).toMatch(/aria-modal="true"/);
    expect(lb).toMatch(/aria-labelledby="jam-lb-title"/);
  });

  it("is hidden by default so no-JS users never see it", () => {
    expect(lb).toMatch(/<div class="jam-lightbox"[^>]*\shidden/);
  });

  it("exposes the slots shell.js fills, plus a dismissable scrim + close button", () => {
    ["jam-lb-img", "jam-lb-idx", "jam-lb-title", "jam-lb-desc", "jam-lb-link"].forEach((id) => {
      expect(lb).toContain(`id="${id}"`);
    });
    expect((lb.match(/data-jam-close/g) ?? []).length).toBeGreaterThanOrEqual(2);
    expect(lb).toMatch(/class="jam-lightbox-close"/);
  });

  it("keeps the detail-view play link a real itch.io link-out", () => {
    expect(lb).toMatch(/id="jam-lb-link"[^>]*target="_blank"/);
    expect(lb).toMatch(/id="jam-lb-link"[^>]*rel="noreferrer"/);
  });
});

describe("phase-5 — gallery + lightbox styling (design tokens only)", () => {
  // Grab just the gallery/lightbox rules to check they never leak raw hex.
  const start = css.indexOf(".jam-gallery");
  const galleryCss = start > -1 ? css.slice(start) : "";

  it("lays the gallery out as a responsive auto-fill grid", () => {
    expect(css).toMatch(/\.jam-gallery\s*\{[^}]*display:\s*grid/);
    expect(css).toMatch(/\.jam-gallery\s*\{[^}]*repeat\(auto-fill/);
  });

  it("collapses the grid on small screens", () => {
    expect(galleryCss).toMatch(/@media\s*\(max-width:\s*520px\)[\s\S]*?\.jam-gallery/);
  });

  it("styles the card and its cover shot", () => {
    expect(galleryCss).toMatch(/\.jam-card\s*\{/);
    expect(galleryCss).toMatch(/\.jam-shot\s+img\s*\{[^}]*object-fit:\s*cover/);
  });

  it("gives the card a visible keyboard focus ring", () => {
    expect(galleryCss).toMatch(/\.jam-card:focus-visible[^}]*box-shadow:\s*var\(--ring\)/);
  });

  it("defines the lightbox as a fixed, top-layer overlay that hides when [hidden]", () => {
    expect(galleryCss).toMatch(/\.jam-lightbox\s*\{[^}]*position:\s*fixed/);
    expect(galleryCss).toMatch(/\.jam-lightbox\s*\{[^}]*z-index:\s*var\(--z-modal\)/);
    expect(galleryCss).toMatch(/\.jam-lightbox\[hidden\]\s*\{\s*display:\s*none/);
  });

  it("prefixes backdrop-filter on the scrim for WebKit", () => {
    expect(galleryCss).toContain("-webkit-backdrop-filter");
  });

  it("references only design tokens — no raw hex in the gallery rules", () => {
    // color-mix / var() only; a stray #rrggbb would fail the SPLASH contract.
    expect(galleryCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });
});

describe("phase-5 — shell.js upgrades cards into the lightbox", () => {
  it("targets the gallery cards and the dialog", () => {
    expect(shellJs).toMatch(/querySelectorAll\(['"]\.jam-card['"]\)/);
    expect(shellJs).toMatch(/querySelector\(['"]\[data-jam-lightbox\]['"]\)/);
  });

  it("is feature-guarded — does nothing without both the dialog and cards", () => {
    expect(shellJs).toMatch(/if\s*\(lightbox\s*&&\s*cards\.length\)/);
  });

  it("intercepts the click instead of navigating away", () => {
    expect(shellJs).toContain("preventDefault");
  });

  it("lets modified clicks fall through to itch.io (new tab / middle click)", () => {
    expect(shellJs).toMatch(/metaKey\s*\|\|\s*event\.ctrlKey/);
  });

  it("opens the dialog by removing the hidden attribute and populating it", () => {
    expect(shellJs).toContain("removeAttribute('hidden')");
    expect(shellJs).toMatch(/data-jam-title/);
    expect(shellJs).toMatch(/data-jam-link/);
  });

  it("manages focus: moves into the dialog and restores it on close", () => {
    expect(shellJs).toMatch(/lbClose[\s\S]*?\.focus\(\)/);
    expect(shellJs).toMatch(/lastFocused[\s\S]*?\.focus\(\)/);
  });

  it("dismisses on Escape and via the scrim / close controls", () => {
    expect(shellJs).toMatch(/Escape/);
    expect(shellJs).toMatch(/setAttribute\('hidden'/);
    expect(shellJs).toMatch(/data-jam-close/);
  });

  it("traps Tab within the dialog", () => {
    expect(shellJs).toMatch(/event\.key\s*!==\s*'Tab'/);
    expect(shellJs).toMatch(/shiftKey/);
  });
});
