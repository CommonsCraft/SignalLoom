// @module: signalloom.core.storage
// @purpose: Local browser progress persistence, JSON serialization, and HTML escaping.
// @depends-on: signalloom.core.types
// @exports: PROGRESS_KEY, escapeHtml, defaultProgress, sanitizeProgress, loadProgress, saveProgress

import type { PlayerProgress } from "./types";

export const PROGRESS_KEY = "commonscraft.signalloom.progress.v1";

export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function defaultProgress(): PlayerProgress {
  return {
    schemaVersion: 1,
    completedIds: [],
    bestMovesById: {},
    highContrast: false,
    soundEnabled: false,
    lastLevelId: "lvl-01"
  };
}

export function sanitizeProgress(raw: unknown): PlayerProgress {
  const base = defaultProgress();
  const obj = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};

  const completedIds = Array.isArray(obj["completedIds"])
    ? obj["completedIds"].filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    : [];

  const bestMovesById: Record<string, number> = {};
  const rawMoves = obj["bestMovesById"];
  if (typeof rawMoves === "object" && rawMoves !== null && !Array.isArray(rawMoves)) {
    for (const [k, v] of Object.entries(rawMoves)) {
      if (typeof v === "number" && Number.isFinite(v) && v >= 0) {
        bestMovesById[k] = Math.floor(v);
      }
    }
  }

  return {
    schemaVersion: 1,
    completedIds: Array.from(new Set(completedIds)),
    bestMovesById,
    highContrast: Boolean(obj["highContrast"]),
    soundEnabled: Boolean(obj["soundEnabled"]),
    lastLevelId:
      typeof obj["lastLevelId"] === "string" && obj["lastLevelId"].trim()
        ? obj["lastLevelId"]
        : base.lastLevelId
  };
}

export function loadProgress(storage: Storage | null): PlayerProgress {
  if (!storage) {
    return defaultProgress();
  }
  try {
    const raw = storage.getItem(PROGRESS_KEY);
    if (!raw) {
      return defaultProgress();
    }
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(storage: Storage | null, progress: PlayerProgress): boolean {
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}
