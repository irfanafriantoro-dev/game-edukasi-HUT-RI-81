export type MiniGameType =
  | "quiz"
  | "balap_karung"
  | "panjat_pinang"
  | "tangkap_bendera"
  | "susun_kata";

export type GameMode = "home" | MiniGameType | "certificate";

export type PlayerRankTitle =
  | "Pejuang Pemula"
  | "Pejuang Tangguh"
  | "Pejuang Nasional"
  | "Pahlawan Kemerdekaan";

export interface GameScoreRecord {
  highScore: number;
  stars: number; // 0 - 3
  completed: boolean;
  score?: number;
  timesPlayed?: number;
  bestTime?: number;
}

export type PlayerScores = Record<MiniGameType, GameScoreRecord>;

export interface PlayerProfile {
  name: string;
  avatar: string;
  customTitle?: string;
  rankTitle: string;
  totalScore: number;
  totalStars: number;
  scores: PlayerScores;
  achievements?: string[];
  unlockedAchievements?: string[];
  lastPlayed?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  category: string;
}

export interface WordScrambleItem {
  id: string;
  word: string;
  scrambled: string;
  clue: string;
  category: string;
  difficulty: "mudah" | "sedang" | "sulit";
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatar: string;
  totalScore: number;
  rankTitle: string;
  totalStars: number;
  date?: string;
  isCurrentPlayer?: boolean;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
}

export interface CertificateData {
  playerName: string;
  rankTitle: string;
  totalScore: number;
  totalStars: number;
  date: string;
  certificateNumber: string;
  heroName: string;
  heroMessage: string;
  heroQuote: string;
}
