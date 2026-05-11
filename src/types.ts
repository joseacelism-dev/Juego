
export interface Card {
  id: string;
  text: string;
  category: 'challenge' | 'question' | 'bonus';
}

export interface Player {
  id: number;
  name: string;
  color: string;
  position: number; // 0 to 31 (Index in the board)
  isWinner: boolean;
  skipNextTurn?: boolean;
}

export type GameStatus = 'instructions_open' | 'playing' | 'card_open' | 'special_square_open' | 'finished';

export interface SpecialSquare {
  type: "question" | "advance" | "back" | "card" | "reroll" | "skip_turn" | "finish";
  title: string;
  message: string;
  move?: number;
}

export interface BoardTile {
  index: number;
  type: 'normal' | 'card' | 'start' | 'end';
  label?: string;
}
