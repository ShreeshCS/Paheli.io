export type GridIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface PuzzleTile {
  /** Solved cell index (0 = top-left .. 8 = bottom-right). */
  id: GridIndex;
  correctRow: number;
  correctCol: number;
  /** Current 3x3 board slot index, or null when sitting in the tray. */
  boardSlot: GridIndex | null;
  /** Stable slot index (0..8) in the staging tray. */
  traySlot: GridIndex;
}

export interface RectFrame {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SquareFrame {
  x: number;
  y: number;
  size: number;
}

export type ImageSource = number | { uri: string };

export interface PuzzleImageOption {
  id: string;
  title: string;
  subtitle: string;
  source: ImageSource;
}
