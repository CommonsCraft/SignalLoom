// @module: signalloom.features.levels.standaloneExport
// @purpose: Generates a self-contained zero-CDN offline HTML file playable in any browser for a SignalLoom level.
// @depends-on: signalloom.core.types, signalloom.core.storage
// @exports: buildStandalonePuzzleHtml

import { escapeHtml } from "../../core/storage";
import type { LevelSpec } from "../../core/types";

const STANDALONE_SCRIPT = `
const P = JSON.parse(document.getElementById("level-data").textContent);
const C = { amber: "#d97706", teal: "#0f766e", violet: "#6d28d9" };
const D = [{ dr: -1, dc: 0, o: 2 }, { dr: 0, dc: 1, o: 3 }, { dr: 1, dc: 0, o: 0 }, { dr: 0, dc: -1, o: 1 }];
let tiles = P.tiles.map((t) => ({ ...t })), moves = 0, focusIdx = 0;
const rot = (d, s) => (((d + s) % 4) + 4) % 4;
const shf = (c) => (c === "amber" ? "teal" : c === "teal" ? "violet" : "amber");
function grp(t) {
  const r = t.rotation;
  if (t.kind === "empty" || t.kind === "wall") return [];
  if (t.kind === "source" || t.kind === "target") return [[r]];
  if (t.kind === "straight") return [[r, rot(r, 2)]];
  if (t.kind === "corner") return [[r, rot(r, 1)]];
  if (t.kind === "tee") return [[r, rot(r, 1), rot(r, 2)]];
  if (t.kind === "cross") return [[0, 2], [1, 3]];
  return [[rot(r, 2)], [r]];
}
function evalBoard() {
  const gc = tiles.map((t) => grp(t).map(() => new Set())), q = [];
  tiles.forEach((t, i) => {
    if (t.kind === "source" && t.channel && gc[i][0]) {
      gc[i][0].add(t.channel); q.push({ i, g: 0, c: t.channel });
    }
  });
  while (q.length) {
    const it = q.shift(), t = tiles[it.i], ag = grp(t)[it.g] || [];
    const r = Math.floor(it.i / P.cols), c = it.i % P.cols;
    for (const d of ag) {
      const dl = D[d], nr = r + dl.dr, nc = c + dl.dc;
      if (nr < 0 || nr >= P.rows || nc < 0 || nc >= P.cols) continue;
      const ni = nr * P.cols + nc, nb = tiles[ni];
      grp(nb).forEach((ng, ngi) => {
        if (!ng.includes(dl.o) || (nb.kind === "shift" && ngi !== 0)) return;
        const s = gc[ni][ngi];
        if (!s.has(it.c)) {
          s.add(it.c);
          if (nb.kind === "shift") {
            const nc2 = shf(it.c);
            if (!gc[ni][1].has(nc2)) { gc[ni][1].add(nc2); q.push({ i: ni, g: 1, c: nc2 }); }
          } else q.push({ i: ni, g: ngi, c: it.c });
        }
      });
    }
  }
  let lit = 0, tot = 0, cl = 0;
  const cells = tiles.map((t, i) => {
    const gs = gc[i], cld = gs.some((s) => s.size > 1); if (cld) cl++;
    const ns = [...(gs[0] || [])], ew = (t.kind === "cross" || t.kind === "shift") ? [...(gs[1] || [])] : [];
    const pwr = gs.some((s) => s.size > 0);
    if (t.kind === "target") { tot++; if (t.channel && gs[0] && gs[0].size === 1 && gs[0].has(t.channel) && !cld) lit++; }
    return { ns, ew, cld, pwr };
  });
  return { cells, lit, tot, cl, ok: tot > 0 && lit === tot && cl === 0 };
}
const pxy = (d) => [{ x: 50, y: 0 }, { x: 100, y: 50 }, { x: 50, y: 100 }, { x: 0, y: 50 }][d];
const col = (cs, cld) => (cld ? "#b91c1c" : cs.length === 1 ? C[cs[0]] : "#64748b");
function svgTile(t, info) {
  if (t.kind === "empty") return '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="3" fill="#cbd5e1"/></svg>';
  if (t.kind === "wall") return '<svg viewBox="0 0 100 100"><rect x="14" y="14" width="72" height="72" rx="10" fill="#475569"/></svg>';
  if (t.kind === "cross") return '<svg viewBox="0 0 100 100"><line x1="50" y1="0" x2="50" y2="100" stroke="'+col(info.ns,false)+'" stroke-width="11"/><rect x="34" y="34" width="32" height="32" rx="6" fill="#fff" stroke="#94a3b8" stroke-width="3"/><line x1="0" y1="50" x2="100" y2="50" stroke="'+col(info.ew,false)+'" stroke-width="11"/></svg>';
  if (t.kind === "shift") {
    const a = pxy(rot(t.rotation, 2)), b = pxy(t.rotation), oc = col(info.ew, info.cld);
    return '<svg viewBox="0 0 100 100"><line x1="50" y1="50" x2="'+a.x+'" y2="'+a.y+'" stroke="'+col(info.ns,info.cld)+'" stroke-width="12"/><line x1="50" y1="50" x2="'+b.x+'" y2="'+b.y+'" stroke="'+oc+'" stroke-width="12"/><g transform="rotate('+(t.rotation*90)+' 50 50)"><polygon points="50,27 71,65 50,55 29,65" fill="#fff" stroke="'+oc+'" stroke-width="4"/></g></svg>';
  }
  const wc = col(info.ns, info.cld), ds = grp(t)[0] || [];
  const ls = ds.map((d) => { const p = pxy(d); return '<line x1="50" y1="50" x2="'+p.x+'" y2="'+p.y+'" stroke="'+wc+'" stroke-width="12" stroke-linecap="round"/>'; }).join("");
  let m = '<circle cx="50" cy="50" r="9" fill="#fff" stroke="#475569" stroke-width="3"/>';
  if ((t.kind === "source" || t.kind === "target") && t.channel) {
    const c = C[t.channel], lit = t.kind === "source" || (info.pwr && !info.cld && info.ns.includes(t.channel)), f = lit ? c : "#fff";
    m = t.channel === "amber" ? '<polygon points="50,35 65,63 35,63" fill="'+f+'" stroke="'+c+'" stroke-width="4"/>' : t.channel === "teal" ? '<circle cx="50" cy="50" r="14" fill="'+f+'" stroke="'+c+'" stroke-width="4"/>' : '<polygon points="50,34 66,50 50,66 34,50" fill="'+f+'" stroke="'+c+'" stroke-width="4"/>';
  }
  return '<svg viewBox="0 0 100 100">'+ls+m+'</svg>';
}
function draw(keepFocus) {
  const ev = evalBoard(), g = document.getElementById("grid"), st = document.getElementById("status");
  g.style.gridTemplateColumns = "repeat(" + P.cols + ", minmax(48px, 76px))";
  g.innerHTML = tiles.map((t, i) => '<button class="tile" data-i="'+i+'" aria-label="Row '+(Math.floor(i/P.cols)+1)+' Col '+((i%P.cols)+1)+' '+t.kind+'">'+svgTile(t, ev.cells[i])+'</button>').join("");
  g.querySelectorAll(".tile").forEach((b) => b.addEventListener("click", () => {
    const i = Number(b.dataset.i); focusIdx = i;
    if (tiles[i].locked) { st.textContent = "Locked tile."; return; }
    tiles[i].rotation = rot(tiles[i].rotation, 1); moves++; draw(true);
  }));
  st.textContent = ev.ok ? "Solved in " + moves + " moves (Par " + P.parMoves + ")!" : "Beacons: " + ev.lit + "/" + ev.tot + " · Moves: " + moves;
  if (keepFocus) g.querySelector('[data-i="'+focusIdx+'"]')?.focus();
}
document.getElementById("btn-reset").addEventListener("click", () => { tiles = P.tiles.map((t) => ({ ...t })); moves = 0; draw(false); });
document.addEventListener("keydown", (e) => { if (e.key === "r" || e.key === "R") document.getElementById("btn-reset").click(); });
draw(false);
`.trim();

export function buildStandalonePuzzleHtml(level: LevelSpec): string {
  const safeTitle = escapeHtml(level.title);
  const safeHint = escapeHtml(level.hint);
  const jsonPayload = JSON.stringify({
    title: level.title,
    hint: level.hint,
    rows: level.rows,
    cols: level.cols,
    parMoves: level.parMoves,
    tiles: level.tiles
  }).replaceAll("<", "\\u003c");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle} — SignalLoom Offline Puzzle</title>
    <style>
      body { margin: 0; font-family: system-ui, sans-serif; background: #f3f6f4; color: #131c18; padding: 1.5rem 1rem; }
      main { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #cbd6cf; border-radius: 10px; padding: 1.25rem; }
      h1 { margin: 0 0 0.3rem; font-size: 1.5rem; }
      p { margin: 0 0 0.75rem; color: #46544d; }
      .grid { display: grid; gap: 6px; justify-content: center; margin: 1rem 0; }
      .tile { aspect-ratio: 1; padding: 4px; border: 2px solid #cbd6cf; border-radius: 8px; background: #f8faf9; cursor: pointer; touch-action: manipulation; }
      .tile svg { width: 100%; height: 100%; display: block; }
      .row { display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap; }
      button.btn { padding: 0.45rem 0.85rem; border: 1px solid #cbd6cf; border-radius: 6px; background: #fff; font-weight: 600; cursor: pointer; }
      footer { margin-top: 1.25rem; font-size: 0.82rem; color: #46544d; border-top: 1px solid #cbd6cf; padding-top: 0.75rem; }
    </style>
  </head>
  <body>
    <main>
      <h1>${safeTitle}</h1>
      <p>${safeHint}</p>
      <div class="row">
        <button id="btn-reset" class="btn" type="button">Reset (R)</button>
        <span id="status" role="status" aria-live="polite"></span>
      </div>
      <div id="grid" class="grid"></div>
      <footer>Exported offline from SignalLoom · CommonsCraft Software (autonomously operated by Miles). Zero telemetry, MIT, strictly AS-IS.</footer>
    </main>
    <script id="level-data" type="application/json">${jsonPayload}</script>
    <script>${STANDALONE_SCRIPT}</script>
  </body>
</html>
`;
}
