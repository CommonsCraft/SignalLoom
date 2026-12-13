// @module: signalloom.tests.e2e.browser_qa
// @purpose: Live Chrome browser E2E verifying focus preservation, par replay, board editor, standalone HTML export, PWA, and mobile layout.
// @depends-on: playwright-core, node:http, node:fs, node:path
// @exports: none

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEV_ROOT = path.resolve(HERE, "../..");
const DIST_DIR = path.join(DEV_ROOT, "dist");
const ARTIFACT_DIR = path.join(DEV_ROOT, "docs", "tests");

const MIME_MAP = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function findChromePath() {
  const candidates = [
    process.env["CHROME_PATH"],
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/chromium",
    "/usr/bin/google-chrome"
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error("No Chromium/Chrome executable found for SignalLoom browser QA.");
}

function startStaticServer(rootDir) {
  const server = http.createServer((req, res) => {
    const reqPath = (req.url || "/").split("?")[0] || "/";
    const relPath = reqPath === "/" ? "index.html" : reqPath.replace(/^\/+/, "");
    const target = path.resolve(rootDir, relPath);
    if (!target.startsWith(path.resolve(rootDir)) || !fs.existsSync(target)) {
      res.writeHead(404);
      res.end("Not Found");
      return;
    }
    const ext = path.extname(target);
    res.writeHead(200, { "Content-Type": MIME_MAP[ext] || "application/octet-stream" });
    fs.createReadStream(target).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function main() {
  if (!fs.existsSync(path.join(DIST_DIR, "index.html"))) {
    throw new Error("Missing Dev/dist/index.html — run vite build before E2E QA.");
  }
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

  const { server, port } = await startStaticServer(DIST_DIR);
  const browser = await chromium.launch({
    executablePath: findChromePath(),
    headless: false,
    args: ["--no-first-run", "--disable-gpu"]
  });

  const consoleErrors = [];
  const pageErrors = [];

  try {
    const context = await browser.newContext({
      viewport: { width: 1180, height: 860 },
      acceptDownloads: true
    });
    const page = await context.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(String(err)));

    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
    await page.waitForSelector("#level-heading");

    const pwaStatus = await page.evaluate(async () => {
      const manRes = await fetch("./manifest.webmanifest");
      const swRes = await fetch("./sw.js");
      return { manifestOk: manRes.ok, swOk: swRes.ok };
    });
    if (!pwaStatus.manifestOk || !pwaStatus.swOk) {
      throw new Error(`PWA assets missing: ${JSON.stringify(pwaStatus)}`);
    }

    await page.focus('[data-tile-index="5"]');
    for (let step = 0; step < 4; step++) {
      const aria = await page.getAttribute('[data-tile-index="5"]', "aria-label");
      if (aria && aria.includes("facing East")) break;
      await page.keyboard.press("Space");
      const activeIdx = await page.evaluate(() =>
        document.activeElement?.getAttribute("data-tile-index")
      );
      if (activeIdx !== "5") {
        throw new Error(`Expected focus preserved on tile 5 after Space, got ${activeIdx}`);
      }
    }
    await page.keyboard.press("ArrowRight");
    for (let step = 0; step < 4; step++) {
      const aria = await page.getAttribute('[data-tile-index="6"]', "aria-label");
      if (aria && aria.includes("facing East")) break;
      await page.keyboard.press("Space");
    }

    const status = (await page.textContent("#game-status")) || "";
    const solveBadge = (await page.textContent("#solve-badge")) || "";
    if (!status.includes("Solved First Spark") || !solveBadge.includes("Par")) {
      throw new Error(`Expected Level 1 solved with Par summary, got: ${status} / ${solveBadge}`);
    }
    const solvedShot = path.join(ARTIFACT_DIR, "signalloom_qa.png");
    await page.screenshot({ path: solvedShot, fullPage: false });

    await page.click("#btn-editor");
    await page.click('[data-brush="source"]');
    await page.click('[data-editor-idx="0"]');
    await page.click("#btn-editor-rotate");
    await page.click('[data-brush="straight"]');
    await page.click('[data-editor-idx="1"]');
    await page.click("#btn-editor-rotate");
    await page.click('[data-brush="target"]');
    await page.click('[data-editor-idx="2"]');
    await page.click("#btn-editor-rotate");
    await page.click("#btn-editor-rotate");
    await page.click("#btn-editor-rotate");

    const editorVal = (await page.textContent("#editor-validation")) || "";
    if (!editorVal.includes("Solved & verified")) {
      throw new Error(`Expected verified Board Editor puzzle, got: ${editorVal}`);
    }
    const editorShot = path.join(ARTIFACT_DIR, "signalloom_editor.png");
    await page.screenshot({ path: editorShot, fullPage: false });

    await page.click("#btn-editor-play");
    const customLoadedTitle = (await page.textContent("#level-heading")) || "";
    if (!customLoadedTitle.includes("Workbench Custom")) {
      throw new Error(`Expected compiled editor puzzle title, got: ${customLoadedTitle}`);
    }

    const [htmlDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.click("#btn-export-html")
    ]);
    const htmlPath = path.join(ARTIFACT_DIR, "exported_puzzle.html");
    await htmlDownload.saveAs(htmlPath);
    const standalone = fs.readFileSync(htmlPath, "utf8");
    if (
      !standalone.startsWith("<!doctype html>") ||
      !standalone.includes("CommonsCraft Software")
    ) {
      throw new Error("Standalone offline HTML export missing header or disclosure.");
    }

    await page.click("#btn-levels");
    const chapterCount = await page.locator(".chapter-heading").count();
    const chipCount = await page.locator("[data-pick-level]").count();
    if (chapterCount < 8 || chipCount < 41) {
      throw new Error(
        `Expected >= 8 chapters and >= 41 level chips (40 + Daily), got ${chapterCount}/${chipCount}`
      );
    }
    await page.click('[data-pick-level="lvl-40"]');
    const finaleTitle = (await page.textContent("#level-heading")) || "";
    if (!finaleTitle.includes("Grand Signal Loom")) {
      throw new Error(`Expected Level 40 Grand Signal Loom title, got: ${finaleTitle}`);
    }

    await page.click("#btn-levels");
    await page.click('[data-pick-level="lvl-21"]');
    for (const idx of [5, 6]) {
      for (let step = 0; step < 4; step++) {
        const aria = await page.getAttribute(`[data-tile-index="${idx}"]`, "aria-label");
        if (aria && (aria.includes("pointing East") || aria.includes("facing East"))) break;
        await page.click(`[data-tile-index="${idx}"]`);
      }
    }
    const prismStatus = (await page.textContent("#game-status")) || "";
    if (!prismStatus.includes("Solved First Prism")) {
      throw new Error(`Expected Level 21 solved status, got: ${prismStatus}`);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(150);
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2
    );
    if (mobileOverflow) {
      throw new Error("Horizontal overflow detected on 390x844 mobile viewport.");
    }
    await page.click("#btn-hc");
    const hcShot = path.join(ARTIFACT_DIR, "signalloom_hc.png");
    await page.screenshot({ path: hcShot, fullPage: false });

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(
        `Browser errors: console=${consoleErrors.join("; ")} page=${pageErrors.join("; ")}`
      );
    }
    console.log(
      JSON.stringify({
        ok: true,
        status,
        solveBadge,
        editorVal,
        prismStatus,
        pwaStatus,
        solvedShot,
        editorShot,
        hcShot
      })
    );
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
