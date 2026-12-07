// @module: signalloom.tests.e2e.browser_qa
// @purpose: Live Chrome browser E2E verifying keyboard focus preservation, Prism Shifter levels, sound/contrast toggles, and custom JSON.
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
    const context = await browser.newContext({ viewport: { width: 1180, height: 860 } });
    const page = await context.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(String(err)));

    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
    await page.waitForSelector("#level-heading");

    await page.focus('[data-tile-index="5"]');
    for (let step = 0; step < 4; step++) {
      const aria = await page.getAttribute('[data-tile-index="5"]', "aria-label");
      if (aria && aria.includes("facing East")) break;
      await page.keyboard.press("Space");
      const activeIdx = await page.evaluate(() => document.activeElement?.getAttribute("data-tile-index"));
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
    if (!status.includes("Solved First Spark")) {
      throw new Error(`Expected Level 1 solved via keyboard, got: ${status}`);
    }
    const solvedShot = path.join(ARTIFACT_DIR, "signalloom_qa.png");
    await page.screenshot({ path: solvedShot, fullPage: false });

    await page.click("#btn-levels");
    await page.click('[data-pick-level="lvl-21"]');
    const prismHeading = (await page.textContent("#level-heading")) || "";
    if (!prismHeading.includes("First Prism")) {
      throw new Error(`Expected Level 21 First Prism, got: ${prismHeading}`);
    }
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
    const shifterShot = path.join(ARTIFACT_DIR, "signalloom_shifter.png");
    await page.screenshot({ path: shifterShot, fullPage: false });

    await page.click("#btn-sound");
    if (!((await page.textContent("#btn-sound")) || "").includes("Sound: On")) {
      throw new Error("Expected sound toggle to switch to Sound: On.");
    }
    await page.click("#btn-hc");
    const hcShot = path.join(ARTIFACT_DIR, "signalloom_hc.png");
    await page.screenshot({ path: hcShot, fullPage: false });

    await page.click("#btn-custom");
    await page.click("#btn-import-custom");
    const customTitle = (await page.textContent("#level-heading")) || "";
    if (!customTitle.includes("First Prism")) {
      throw new Error(`Expected custom JSON round-trip title First Prism, got: ${customTitle}`);
    }

    await page.click("#btn-daily");
    const dailyTitle = (await page.textContent("#level-heading")) || "";
    if (!dailyTitle.includes("Daily Loom")) {
      throw new Error(`Expected Daily Loom title, got: ${dailyTitle}`);
    }

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(`Browser errors: console=${consoleErrors.join("; ")} page=${pageErrors.join("; ")}`);
    }
    console.log(JSON.stringify({ ok: true, status, prismStatus, solvedShot, shifterShot, hcShot, dailyTitle }));
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
