/**
 * Contract tests for phase-3 — the case-study trailer embeds.
 *
 * Bug: "the youtube embedded videos aren't working." Each trailer ships as an
 * <a class="cs-video"> facade (poster + play button) that links out to YouTube
 * as a no-JS fallback. On its own that only opens a new tab — and where a tab
 * can't open (popup-blocked / sandboxed preview) clicking does nothing, so the
 * trailer never plays. `shell.js` upgrades the facade in place: a click swaps
 * the link for a real inline YouTube <iframe> carrying the `allow` permission
 * set (incl. encrypted-media + autoplay) that YouTube needs to play framed.
 *
 * These tests read the static files as text (they don't build or render) and
 * guard both halves of that contract: a correct facade in the markup, and the
 * inline-upgrade behaviour in the shell.
 */
import fs from "fs";
import path from "path";

const root = path.join(__dirname, "..", "..");
const read = (rel: string): string => fs.readFileSync(path.join(root, rel), "utf8");

const shellJs = read("shell.js");

// Case-study pages whose trailer is a YouTube video, with the expected id.
const trailerPages: Array<[string, string]> = [
  ["blindside.html", "Q6QDNTmi5Lc"],
  ["fido.html", "9SxZdXFNTGE"],
  ["pogo-rogue.html", "9OU6AM7cdRM"],
];

describe("phase-3 — trailer facade markup", () => {
  trailerPages.forEach(([name, id]) => {
    const html = read(name);
    const facade = /<a class="cs-video"[^>]*>/.exec(html)?.[0] ?? "";

    it(`${name} has a single .cs-video trailer facade`, () => {
      expect((html.match(/class="cs-video"/g) ?? []).length).toBe(1);
    });

    it(`${name} points the facade at the correct YouTube watch URL`, () => {
      expect(facade).toContain(`https://www.youtube.com/watch?v=${id}`);
    });

    it(`${name} keeps a no-JS link-out fallback (target + noreferrer)`, () => {
      expect(facade).toMatch(/target="_blank"/);
      expect(facade).toMatch(/rel="noreferrer"/);
    });

    it(`${name} carries the video poster thumbnail`, () => {
      expect(facade).toContain(`i.ytimg.com/vi/${id}/`);
    });

    it(`${name} labels the facade for assistive tech`, () => {
      expect(facade).toMatch(/aria-label="[^"]+"/);
    });
  });
});

describe("phase-3 — shell.js upgrades the facade to an inline player", () => {
  it("targets the trailer facades", () => {
    expect(shellJs).toMatch(/querySelectorAll\(['"]a\.cs-video['"]\)/);
  });

  it("intercepts the click instead of letting the link navigate away", () => {
    expect(shellJs).toContain("preventDefault");
  });

  it("derives the video id from the watch URL", () => {
    expect(shellJs).toMatch(/v=\(\[\^&\]\+\)/);
  });

  it("builds a YouTube embed URL that autoplays the swapped-in player", () => {
    expect(shellJs).toContain("https://www.youtube.com/embed/");
    expect(shellJs).toContain("autoplay=1");
  });

  it("grants the permissions YouTube needs to play inside an iframe", () => {
    // encrypted-media is the one whose absence makes framed playback fail.
    expect(shellJs).toContain("encrypted-media");
    expect(shellJs).toContain("autoplay");
    expect(shellJs).toMatch(/allowfullscreen/);
  });

  it("replaces the facade node in place so layout is preserved", () => {
    expect(shellJs).toMatch(/replaceChild\(/);
    // the swapped-in frame reuses the .cs-embed box (width + 16/9 aspect)
    expect(shellJs).toMatch(/className\s*=\s*['"]cs-embed['"]/);
  });
});
