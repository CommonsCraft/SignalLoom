// @module: signalloom.features.game.dialogViews
// @purpose: Modal dialog renderers for SignalLoom level selection, rules, and custom puzzle JSON import/export.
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
    <div id="levels-grid" class="level-grid"></div>
  </dialog>

  <dialog id="help-dialog" aria-labelledby="help-title">
    <div class="dialog-head">
      <h2 id="help-title">How to Play SignalLoom</h2>
      <button type="button" id="close-help" class="btn">Close</button>
    </div>
    <ul class="rules-list">
      <li><strong>Connect Sources to Matching Targets:</strong> Amber ▲, Teal ●, and Violet ◆ transmitters must reach every receiver of the same shape and color.</li>
      <li><strong>Prism Shifters (v0.2):</strong> Directional prism tiles accept a signal at their flat tail and shift it forward one step: Amber ▲ -> Teal ● -> Violet ◆ -> Amber ▲.</li>
      <li><strong>Avoid Signal Clashes:</strong> Do not let two different channels merge onto the same straight, corner, or T-splitter wire.</li>
      <li><strong>Use Crossover Bridges:</strong> Fixed bridge tiles carry North–South and East–West signals independently without mixing them.</li>
      <li><strong>Keyboard Play:</strong> Arrow keys or WASD move focus across tiles; Space or Enter rotates clockwise; M toggles optional tactile sound.</li>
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
`;

export function renderLevelChips(
  allLevels: readonly LevelSpec[],
  activeLevelId: string,
  progress: PlayerProgress
): string {
  return allLevels
    .map((lvl) => {
      const done = progress.completedIds.includes(lvl.id);
      const current = lvl.id === activeLevelId;
      return `<button
        type="button"
        class="level-chip${current ? " is-current" : ""}${done ? " is-done" : ""}"
        data-pick-level="${escapeHtml(lvl.id)}"
      >
        <span>${lvl.number === 0 ? "Daily" : `#${lvl.number}`} ${escapeHtml(lvl.title)}</span>
        <span>${done ? "Solved" : "Open"}</span>
      </button>`;
    })
    .join("\n        ");
}
