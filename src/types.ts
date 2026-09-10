export interface TileRow {
  id: number;
  y: number;
  blackCol: number;
  clicked: boolean;
  failedCol: number | null;
  clickedTime?: number;
  isStartTile?: boolean;
}

export type GameState = 'idle' | 'ready' | 'playing' | 'gameover';

export interface GameStats {
  score: number;
  bestScore: number;
  speed: number;
  noteIndex: number;
  isNewHigh: boolean;
}
