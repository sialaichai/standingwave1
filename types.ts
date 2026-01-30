
export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  QUIZ = 'QUIZ',
  GAMEOVER = 'GAMEOVER'
}

export enum WaveTopic {
  STRINGS = 'Strings',
  SOUND = 'Sound Waves',
  MICROWAVES = 'Microwaves',
  SUPERPOSITION = 'Superposition'
}

export interface QuizQuestion {
  id: string;
  topic: WaveTopic;
  type: 'MCQ' | 'OPEN';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  points: number;
}

export interface GameScore {
  total: number;
  correct: number;
  totalAnswered: number;
}
