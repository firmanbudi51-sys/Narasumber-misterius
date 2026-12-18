import type { RoleCard } from '../data/roles';

export type GamePhase =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'GUESS_PHASE'
  | 'ROUND_REVEAL'
  | 'DEBRIEF';

export type PlayMode = 'kelompok' | 'solo';

export type RegisterStatus = 'lemes_tepat' | 'loma_kurang_sesuai' | 'netral';

export interface TurnScoreBreakdown {
  registerPoints: number;
  relevancePoints: number;
  politenessPoints: number;
  twistBonusPoints: number;
}

export interface InterviewTurnLog {
  id: string;
  timestampRemaining: number;
  question: string;
  informantReply: string;
  registerStatus: RegisterStatus;
  isRelevant: boolean;
  hasClosingPoliteness: boolean;
  correctionNote: string;
  scoreDelta: number;
  breakdown: TurnScoreBreakdown;
  moodLabel: string;
  matchedFactIndex: number;
}

export interface GuessOutcome {
  guessedRoleId: string;
  closingStatement: string;
  isCorrectGuess: boolean;
  hasPoliteClosing: boolean;
  rolePoints: number; // 20 per correct secret role guess
  politenessBonus: number; // 5 for polite closing in Undak Usuk score
  feedbackNote: string;
}

export interface CompletedRoundRecord {
  roundNumber: number;
  role: RoleCard;
  guessedRoleId: string;
  isCorrectGuess: boolean;
  rolePoints: number;
  hasPoliteClosing: boolean;
  closingStatement: string;
  feedbackNote: string;
  undakUsukPoints: number;
  logs: InterviewTurnLog[];
}

export interface LeaderboardEntry {
  id: string;
  teamName: string;
  mode: PlayMode;
  missionScore: number; // 0..100 (20 pts x 5 roles)
  correctCount: number; // 0..5
  totalRoles: number; // 5
  undakUsukScore: number;
  lemesCount: number;
  registerScoreTotal: number;
  totalTurns: number;
  playedAt: string;
  rounds: CompletedRoundRecord[];
}
