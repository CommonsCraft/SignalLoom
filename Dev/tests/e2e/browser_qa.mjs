// @module: signalloom.tests.e2e.browser_qa
// @purpose: Live Chrome browser E2E playing Level 1 to solve, toggling high contrast, and testing Daily mode.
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

    // Solve Level 1: rotate tile 5 and tile 6 until status shows Solved
    for (const idx of [5, 6]) {
      for (let step = 0; step < 4; step++) {
        const aria = await page.getAttribute(`[data-tile-index="${idx}"]`, "aria-label");
        if (aria && aria.includes("facing East")) break;
        await page.click(`[data-tile-index="${idx}"]`);
      }
    }

    const status = (await page.textContent("#game-status")) || "";
    if (!status.includes("Solved First Spark")) {
      throw new Error(`Expected Level 1 solved status, got: ${status}`);
    }

    const solvedShot = path.join(ARTIFACT_DIR, "signalloom_qa.png");
    await page.screenshot({ path: solvedShot, fullPage: false });

    await page.click("#btn-next-level");
    const nextTitle = (await page.textContent("#level-heading")) || "";
    if (!nextTitle.includes("Corner Turn")) {
      throw new Error(`Expected Level 2 Corner Turn, got: ${nextTitle}`);
    }

    await page.click("#btn-hc");
    const hcShot = path.join(ARTIFACT_DIR, "signalloom_hc.png");
    await page.screenshot({ path: hcShot, fullPage: false });

    await page.click("#btn-daily");
    const dailyTitle = (await page.textContent("#level-heading")) || "";
    if (!dailyTitle.includes("Daily Loom")) {
      throw new Error(`Expected Daily Loom title, got: ${dailyTitle}`);
    }

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(`Browser errors: console=${consoleErrors.join("; ")} page=${pageErrors.join("; ")}`);
    }
    console.log(JSON.stringify({ ok: true, status, solvedShot, hcShot, dailyTitle }));
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
