/**
 * Contract tests for phase-6 / task-1 — baseline gallery + link integrity.
 *
 * The deliverable across phases 2–5 is the standalone static track at the
 * project root: `index.html`, `portfolio.html`, `ohgj.html`, the four
 * case-study pages, `resume.html`, plus `styles.css` / `shell.js`. This phase
 * locks in the "nothing is broken" contract for the whole site, read as text /
 * off disk (no build, no render):
 *   - the selected-work gallery renders every project entry, and each card
 *     links to a case-study page that actually exists;
 *   - EVERY internal href/src on EVERY page resolves to a real file on disk
 *     (the regression guard that caught the missing résumé page + PDF);
 *   - EVERY <img> carries non-empty alt text.
 */
import fs from "fs";
import path from "path";

const root = path.join(__dirname, "..", "..");
const read = (rel: string): string => fs.readFileSync(path.join(root, rel), "utf8");

// Every user-facing page in the static track.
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

// The five projects the selected-work gallery must surface, and the case study
// each card links to.
const WORK_ENTRIES: Array<[string, string]> = [
  ["Pogo Rogue", "pogo-rogue.html"],
  ["FIDO", "fido.html"],
  ["Blindside", "blindside.html"],
  ["Wormwood", "wormwood.html"],
  ["One Hour Game Jam", "ohgj.html"],
];

/** true for links pointing inside this project (not http/mailto/tel/#/data). */
const isInternal = (href: string): boolean =>
  !!href && !/^(https?:|mailto:|tel:|#|data:)/.test(href);

/** strip a ?query / #fragment before resolving against the filesystem. */
const toDiskPath = (href: string): string => href.replace(/[?#].*$/, "");

describe("phase-6 — every page exists and is non-trivial", () => {
  PAGES.forEach((page) => {
    it(`${page} is present and non-empty`, () => {
      const file = path.join(root, page);
      expect(fs.existsSync(file)).toBe(true);
      expect(fs.statSync(file).size).toBeGreaterThan(500);
    });
  });

  it("resume.html was actually built (the deferred page is no longer missing)", () => {
    expect(fs.existsSync(path.join(root, "resume.html"))).toBe(true);
  });
});

describe("phase-6 — selected-work gallery renders every entry", () => {
  // Home shows a curated gallery; the work page shows the full grid. Both must
  // carry all five cards, each linking to a real case study.
  ["index.html", "portfolio.html"].forEach((page) => {
    const html = read(page);
    const cards = html.match(/<a class="proj-card[^"]*"[\s\S]*?<\/a>/g) ?? [];

    it(`${page} renders exactly one work grid`, () => {
      expect((html.match(/class="work-grid"/g) ?? []).length).toBe(1);
    });

    it(`${page} renders one card per project (five total)`, () => {
      expect(cards.length).toBe(WORK_ENTRIES.length);
    });

    WORK_ENTRIES.forEach(([title, target], i) => {
      it(`${page} · card ${i + 1} (${title}) links to ${target}, which exists`, () => {
        const card = cards[i] ?? "";
        expect(card).toContain(`href="${target}"`);
        expect(card).toContain(title);
        expect(fs.existsSync(path.join(root, target))).toBe(true);
      });
    });
  });
});

describe("phase-6 — every internal link resolves to a real file", () => {
  PAGES.forEach((page) => {
    const html = read(page);
    const refs = Array.from(html.matchAll(/(?:href|src)="([^"]+)"/g), (m) => m[1]);
    const internal = Array.from(new Set(refs.filter(isInternal)));

    it(`${page} references at least one internal resource`, () => {
      expect(internal.length).toBeGreaterThan(0);
    });

    internal.forEach((href) => {
      it(`${page} → ${href} resolves on disk`, () => {
        expect(fs.existsSync(path.join(root, toDiskPath(href)))).toBe(true);
      });
    });
  });

  it("no page still points at the removed John-Richard-Resume.pdf", () => {
    PAGES.forEach((page) => {
      expect(read(page)).not.toContain("John-Richard-Resume.pdf");
    });
  });
});

describe("phase-6 — every image declares alt text (content images caption it)", () => {
  PAGES.forEach((page) => {
    const html = read(page);
    const imgs = html.match(/<img\b[^>]*>/g) ?? [];

    imgs.forEach((img, i) => {
      it(`${page} · img ${i + 1} declares an alt attribute`, () => {
        // Presence is non-negotiable — a missing alt is the real a11y bug.
        expect(/\salt="[^"]*"/.test(img)).toBe(true);
      });

      it(`${page} · img ${i + 1} captions its content (non-empty src ⇒ non-empty alt)`, () => {
        const src = (/\ssrc="([^"]*)"/.exec(img)?.[1] ?? "").trim();
        const alt = (/\salt="([^"]*)"/.exec(img)?.[1] ?? "").trim();
        // A src="" slot the lightbox fills at runtime may ship alt="" (decorative
        // until populated; shell.js sets a real alt on open). Any real cover /
        // banner with a src must carry descriptive alt text.
        if (src.length > 0) expect(alt.length).toBeGreaterThan(0);
      });
    });
  });

  it("the gallery pages actually ship cover imagery to caption", () => {
    // Guard against the alt-text suite passing vacuously on zero images.
    const galleryImgs = (read("index.html").match(/<img\b/g) ?? []).length;
    expect(galleryImgs).toBeGreaterThanOrEqual(WORK_ENTRIES.length);
  });
});
