// @module: signalloom.core.types
// @purpose: Core puzzle types for tiles, channels, levels, evaluation, and local save state.
// @depends-on: none
// @exports: Direction, ChannelId, TileKind, TileState, LevelSpec, BoardEvaluation, PlayerProgress

export type Direction = 0 | 1 | 2 | 3;

export type ChannelId = "amber" | "teal" | "violet";

export type TileKind =
  "empty" | "wall" | "source" | "target" | "straight" | "corner" | "tee" | "cross" | "shift";

export interface TileState {
  kind: TileKind;
  rotation: Direction;
  solutionRotation: Direction;
  locked: boolean;
  channel?: ChannelId;
}

export interface LevelSpec {
  id: string;
  chapter: string;
  number: number;
  title: string;
  hint: string;
  rows: number;
  cols: number;
  parMoves: number;
  tiles: TileState[];
}

export interface CellSignalInfo {
  nsChannels: ChannelId[];
  ewChannels: ChannelId[];
  clashed: boolean;
  powered: boolean;
}

export interface BoardEvaluation {
  cells: CellSignalInfo[];
  litTargets: number;
  totalTargets: number;
  clashCount: number;
  solved: boolean;
}

export interface PlayerProgress {
  schemaVersion: number;
  completedIds: string[];
  bestMovesById: Record<string, number>;
  highContrast: boolean;
  soundEnabled: boolean;
  lastLevelId: string;
}
