// @module: signalloom.features.game.dialogViews
// @purpose: Modal dialog shells and par-badge level chip renderer for SignalLoom.
// @depends-on: signalloom.core.types, signalloom.core.storage
// @exports: renderLevelChips, DIALOG_SHELLS_HTML

import { escapeHtml } from "../../core/storage";
import type { LevelSpec, PlayerProgress } from "../../core/types";

export const DIALOG_SHELLS_HTML = `
  <dialog id="levels-dialog" aria-labelledby="levels-title">
    <div class="dialog-head">
      <h2 id="levels-title">Select Workbench Level</h2>
      <button type="button" id="close-levels" class="btn">Close</button>
    </div>
    <p id="campaign-progress-banner" class="hint-text" style="margin-bottom:0.65rem;"></p>
    <div id="levels-grid" class="level-groups"></div>
  </dialog>

  <dialog id="help-dialog" aria-labelledby="help-title">
    <div class="dialog-head">
      <h2 id="help-title">How to Play SignalLoom</h2>
      <button type="button" id="close-help" class="btn">Close</button>
    </div>
    <ul class="rules-list">
      <li><strong>Connect Sources to Matching Targets:</strong> Amber ▲, Teal ●, and Violet ◆ transmitters must reach every receiver of the same shape and color.</li>
      <li><strong>Prism Shifters:</strong> Directional prism tiles accept a signal at their flat tail and shift it forward one step: Amber ▲ -> Teal ● -> Violet ◆ -> Amber ▲.</li>
      <li><strong>Avoid Signal Clashes:</strong> Do not let two different channels merge onto the same straight, corner, or T-splitter wire.</li>
      <li><strong>Use Crossover Bridges:</strong> Fixed bridge tiles carry North–South and East–West signals independently without mixing them.</li>
      <li><strong>Keyboard, Touch &amp; Gamepad:</strong> Arrow/WASD or D-pad moves; Space/Enter or A button rotates; Z/B undoes; R/X resets; M toggles tactile sound.</li>
      <li><strong>Board Editor &amp; Offline HTML:</strong> Build custom 4x4–6x6 boards and export any level as a single self-contained HTML file.</li>
    </ul>
  </dialog>

  <dialog id="custom-dialog" aria-labelledby="custom-title">
    <div class="dialog-head">
      <h2 id="custom-title">Custom Puzzle JSON</h2>
      <button type="button" id="close-custom" class="btn">Close</button>
    </div>
    <p class="hint-text">Copy the active board JSON to share a puzzle offline, or paste a custom board JSON and click Load Board.</p>
    <textarea id="custom-json-input" class="custom-json-box" rows="9" aria-label="Custom puzzle JSON"></textarea>
    <div class="action-row" style="margin-top:0.75rem;">
      <button type="button" id="btn-export-custom" class="btn">Load Active Level JSON</button>
      <button type="button" id="btn-import-custom" class="btn btn-primary">Load Board</button>
    </div>
    <p id="custom-json-error" class="hint-text" role="alert"></p>
  </dialog>

  <dialog id="editor-dialog" aria-labelledby="editor-title">
    <div class="dialog-head">
      <h2 id="editor-title">Interactive Board Editor</h2>
      <button type="button" id="close-editor" class="btn">Close</button>
    </div>
    <div class="editor-meta">
      <label class="field-inline">
        <span>Title</span>
        <input id="editor-board-title" type="text" value="Workbench Custom" />
      </label>
      <label class="field-inline">
        <span>Grid</span>
        <select id="editor-grid-size">
          <option value="4" selected>4 x 4</option>
          <option value="5">5 x 5</option>
          <option value="6">6 x 6</option>
        </select>
      </label>
      <label class="field-inline">
        <span>Channel</span>
        <select id="editor-channel">
          <option value="amber" selected>Amber ▲</option>
          <option value="teal">Teal ●</option>
          <option value="violet">Violet ◆</option>
        </select>
      </label>
      <button type="button" id="btn-editor-clear" class="btn">Clear Grid</button>
    </div>
    <div id="editor-palette" class="palette-row" role="group" aria-label="Tile brush palette">
      <button type="button" class="btn is-brush" data-brush="source">Source</button>
      <button type="button" class="btn" data-brush="target">Target</button>
      <button type="button" class="btn" data-brush="straight">Straight</button>
      <button type="button" class="btn" data-brush="corner">Corner</button>
      <button type="button" class="btn" data-brush="tee">Tee</button>
      <button type="button" class="btn" data-brush="cross">Bridge</button>
      <button type="button" class="btn" data-brush="shift">Prism</button>
      <button type="button" class="btn" data-brush="wall">Wall</button>
      <button type="button" class="btn" data-brush="empty">Erase</button>
    </div>
    <div id="editor-grid" class="editor-grid"></div>
    <p id="editor-validation" class="status-banner" role="status" aria-live="polite"></p>
    <div class="action-row" style="margin-top:0.75rem;">
      <button type="button" id="btn-editor-rotate" class="btn">Rotate Selected</button>
      <button type="button" id="btn-editor-play" class="btn btn-primary">Test &amp; Play Board</button>
      <button type="button" id="btn-editor-html" class="btn">Export Single-File HTML</button>
    </div>
  </dialog>
`;

export function renderLevelChips(
  allLevels: readonly LevelSpec[],
  activeLevelId: string,
  progress: PlayerProgress
): string {
  const byChapter = new Map<string, LevelSpec[]>();
  for (const lvl of allLevels) {
    const list = byChapter.get(lvl.chapter) ?? [];
    list.push(lvl);
    byChapter.set(lvl.chapter, list);
  }

  return Array.from(byChapter.entries())
    .map(([chapter, levels]) => {
      const chips = levels
        .map((lvl) => {
          const done = progress.completedIds.includes(lvl.id);
          const best = progress.bestMovesById[lvl.id];
          const parMet = done && best !== undefined && best <= lvl.parMoves;
          const current = lvl.id === activeLevelId;
          const badgeText = parMet ? `★ Par (${best})` : done ? `✓ ${best ?? "Done"}` : "Open";
          return `<button
        type="button"
        class="level-chip${current ? " is-current" : ""}${done ? " is-done" : ""}"
        data-pick-level="${escapeHtml(lvl.id)}"
      >
        <span>${lvl.number === 0 ? "Daily" : `#${lvl.number}`} ${escapeHtml(lvl.title)}</span>
        <span>${escapeHtml(badgeText)}</span>
      </button>`;
        })
        .join("\n        ");
      return `<section class="chapter-group">
        <h3 class="chapter-heading">${escapeHtml(chapter)}</h3>
        <div class="level-grid">${chips}</div>
      </section>`;
    })
    .join("\n");
}
