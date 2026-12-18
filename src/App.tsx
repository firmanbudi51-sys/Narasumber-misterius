import { useCallback, useEffect, useRef, useState } from 'react';
import { AssessmentCertificateModal } from './components/AssessmentCertificateModal';
import { CheatSheetModal } from './components/CheatSheetModal';
import { DebriefScreen } from './components/DebriefScreen';
import { GuessModal } from './components/GuessModal';
import { HotSeatArena } from './components/HotSeatArena';
import { RoundRevealScreen } from './components/RoundRevealScreen';
import { TitleScreen } from './components/TitleScreen';
import { INITIAL_CHAT_CHOICES, ROLE_CARDS, shuffleStringList, type RoleCard } from './data/roles';
import type {
  CompletedRoundRecord,
  GamePhase,
  InterviewTurnLog,
  LeaderboardEntry,
  PlayMode,
  RegisterStatus,
  TurnScoreBreakdown,
} from './types/game';
import { soundFx } from './utils/soundFx';

const INITIAL_UNDAK_USUK_SCORE = 50;
const ROUND_DURATION_SECONDS = 180; // 03:00
const LEADERBOARD_STORAGE_KEY = 'misi_narasumber_leaderboard_v2';

function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLeaderboard(entries: LeaderboardEntry[]) {
  try {
    localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

function buildRoleQueue(): RoleCard[] {
  const pool = [...ROLE_CARDS];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');

  // Lobby Configuration
  const [playMode, setPlayMode] = useState<PlayMode>('kelompok');
  const [teamName, setTeamName] = useState<string>('');

  // Audio, Cheat Sheet & Assessment/Certificate Modals
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isCheatSheetOpen, setIsCheatSheetOpen] = useState<boolean>(false);
  const [assessmentModalState, setAssessmentModalState] = useState<{
    isOpen: boolean;
    tab: 'asesmen' | 'sertifikat';
  }>({ isOpen: false, tab: 'asesmen' });

  // 5-Role Campaign State
  const [roleQueue, setRoleQueue] = useState<RoleCard[]>(() => ROLE_CARDS);
  const [currentRoundIndex, setCurrentRoundIndex] = useState<number>(0);
  const [completedRounds, setCompletedRounds] = useState<CompletedRoundRecord[]>([]);
  const [missionScore, setMissionScore] = useState<number>(0); // 0..100 (20 pts x 5 roles)
  const [undakUsukScore, setUndakUsukScore] = useState<number>(INITIAL_UNDAK_USUK_SCORE);

  // Per-Round Interview State
  const [timeLeft, setTimeLeft] = useState<number>(ROUND_DURATION_SECONDS);
  const [timeExpired, setTimeExpired] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [trustLevel, setTrustLevel] = useState<number>(55);
  const [moodLabel, setMoodLabel] = useState<string>('Ramah');
  const [lastRegisterStatus, setLastRegisterStatus] = useState<RegisterStatus | null>(null);
  const [twistBonusAwarded, setTwistBonusAwarded] = useState<boolean>(false);
  const [revealedFactIndices, setRevealedFactIndices] = useState<number[]>([]);
  const [logs, setLogs] = useState<InterviewTurnLog[]>([]);
  const [latestRoundReveal, setLatestRoundReveal] = useState<CompletedRoundRecord | null>(null);

  // Input & Networking State
  const [chatChoices, setChatChoices] = useState<string[]>(() =>
    shuffleStringList(INITIAL_CHAT_CHOICES)
  );
  const [questionInput, setQuestionInput] = useState<string>('');
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [isSubmittingTurn, setIsSubmittingTurn] = useState<boolean>(false);
  const [turnError, setTurnError] = useState<string | null>(null);

  // Guess & Leaderboard State
  const [isSubmittingGuess, setIsSubmittingGuess] = useState<boolean>(false);
  const [guessError, setGuessError] = useState<string | null>(null);
  const [currentEntryId, setCurrentEntryId] = useState<string>('');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard());

  const twistSoundPlayedRef = useRef<boolean>(false);
  const activeRole = roleQueue[currentRoundIndex] ?? ROLE_CARDS[0];
  const totalRounds = roleQueue.length;

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundFx.setMuted(next);
      return next;
    });
  }, []);

  const resetRoundArenaState = useCallback(() => {
    setTimeLeft(ROUND_DURATION_SECONDS);
    setTimeExpired(false);
    setIsPaused(false);
    setTrustLevel(55);
    setMoodLabel('Ramah');
    setLastRegisterStatus(null);
    setTwistBonusAwarded(false);
    setRevealedFactIndices([]);
    setLogs([]);
    setChatChoices(shuffleStringList(INITIAL_CHAT_CHOICES));
    setQuestionInput('');
    setPendingQuestion(null);
    setTurnError(null);
    setGuessError(null);
    twistSoundPlayedRef.current = false;
  }, []);

  const handleResetHome = useCallback(() => {
    setPlayMode('kelompok');
    setTeamName('');
    setCompletedRounds([]);
    setMissionScore(0);
    setUndakUsukScore(INITIAL_UNDAK_USUK_SCORE);
    setCurrentRoundIndex(0);
    setLatestRoundReveal(null);
    resetRoundArenaState();
  }, [resetRoundArenaState]);

  const handleStartGame = useCallback(() => {
    const queue = buildRoleQueue();
    const normalizedTeamName =
      teamName.trim() || (playMode === 'kelompok' ? 'Kelompok 1' : 'Penanya Solo');

    setTeamName(normalizedTeamName);
    setRoleQueue(queue);
    setCurrentRoundIndex(0);
    setCompletedRounds([]);
    setMissionScore(0);
    setUndakUsukScore(INITIAL_UNDAK_USUK_SCORE);
    setLatestRoundReveal(null);
    resetRoundArenaState();

    soundFx.playGameStart();
    setPhase('PLAYING');
  }, [playMode, resetRoundArenaState, teamName]);

  // Countdown Timer Effect (never pauses when TANTANGAN KILAT banner triggers at 60s)
  useEffect(() => {
    if (phase !== 'PLAYING' || isPaused) return;

    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          setTimeExpired(true);
          setPhase('GUESS_PHASE');
          return 0;
        }
        const next = prev - 1;
        if (next === 60 && !twistSoundPlayedRef.current) {
          twistSoundPlayedRef.current = true;
          soundFx.playTwistAlert();
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [phase, isPaused]);

  // Global keyboard shortcuts (P to pause, M to mute)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (isTyping) return;

      if (e.key.toLowerCase() === 'm') {
        handleToggleMute();
      } else if (e.key.toLowerCase() === 'p' && phase === 'PLAYING') {
        setIsPaused((prev) => !prev);
      } else if (
        e.key === 'Enter' &&
        phase === 'TITLE_MENU' &&
        !isCheatSheetOpen &&
        !assessmentModalState.isOpen
      ) {
        handleStartGame();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    assessmentModalState.isOpen,
    handleStartGame,
    handleToggleMute,
    isCheatSheetOpen,
    phase,
  ]);

  const handleSubmitQuestion = async (overrideQuestion?: string) => {
    const trimmed = (overrideQuestion ?? questionInput).trim();
    if (!trimmed || isSubmittingTurn || phase !== 'PLAYING') return;

    setIsSubmittingTurn(true);
    setPendingQuestion(trimmed);
    setTurnError(null);

    const timestampAtSubmit = timeLeft;
    const isTwistActive = timestampAtSubmit <= 60;

    try {
      const historyPayload = logs.flatMap((item) => [
        { sender: 'student' as const, text: item.question },
        { sender: 'informant' as const, text: item.informantReply },
      ]);

      const response = await fetch('/api/interview/turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roleId: activeRole.id,
          question: trimmed,
          history: historyPayload,
          trustLevel,
          isTwistActive,
          twistBonusAwarded,
          previousQuestions: logs.map((l) => l.question),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Gagal memproses pertanyaan wawancara.');
      }

      const evaluation = data.evaluation as {
        register_status: RegisterStatus;
        is_relevant: boolean;
        has_closing_politeness: boolean;
        matched_fact_index: number;
        correction_note: string;
      };
      const scoreDelta = Number(data.score_delta) || 0;
      const breakdown = data.breakdown as TurnScoreBreakdown;
      const twistGranted = Boolean(data.twistBonusGranted);
      const informant = data.informant as {
        reply: string;
        mood_delta: number;
        mood_label: string;
      };

      if (evaluation.register_status === 'lemes_tepat') {
        soundFx.playLemesChime();
      } else if (evaluation.register_status === 'loma_kurang_sesuai') {
        soundFx.playLomaBuzz();
      } else {
        soundFx.playNetralTap();
      }

      setUndakUsukScore((prev) => prev + scoreDelta);
      setLastRegisterStatus(evaluation.register_status);
      setTrustLevel((prev) => Math.max(10, Math.min(100, prev + (informant.mood_delta || 0))));
      setMoodLabel(informant.mood_label || 'Ramah');
      if (twistGranted) {
        setTwistBonusAwarded(true);
      }
      if (
        typeof evaluation.matched_fact_index === 'number' &&
        evaluation.matched_fact_index >= 0 &&
        evaluation.matched_fact_index <= 2
      ) {
        setRevealedFactIndices((prev) =>
          prev.includes(evaluation.matched_fact_index)
            ? prev
            : [...prev, evaluation.matched_fact_index]
        );
      }

      const newLog: InterviewTurnLog = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestampRemaining: timestampAtSubmit,
        question: trimmed,
        informantReply: informant.reply,
        registerStatus: evaluation.register_status,
        isRelevant: evaluation.is_relevant,
        hasClosingPoliteness: evaluation.has_closing_politeness,
        correctionNote: evaluation.correction_note,
        scoreDelta,
        breakdown,
        moodLabel: informant.mood_label,
        matchedFactIndex: evaluation.matched_fact_index,
      };

      setLogs((prev) => [...prev, newLog]);
      if (Array.isArray(data.next_choices) && data.next_choices.length > 0) {
        setChatChoices(data.next_choices);
      }
      if (!overrideQuestion) {
        setQuestionInput('');
      }
    } catch (err) {
      setTurnError(
        err instanceof Error ? err.message : 'Terjadi kesalahan saat menghubungi server.'
      );
    } finally {
      setPendingQuestion(null);
      setIsSubmittingTurn(false);
    }
  };

  const handleSubmitGuess = async (guessedRoleId: string, closingStatement: string) => {
    setIsSubmittingGuess(true);
    setGuessError(null);

    try {
      const response = await fetch('/api/interview/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roleId: activeRole.id,
          guessedRoleId,
          closingStatement,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Gagal menilai tebakan profesi.');
      }

      const isCorrectGuess = Boolean(data.isCorrectGuess);
      const hasPoliteClosing = Boolean(data.hasPoliteClosing);
      const rolePoints = Number(data.rolePoints ?? (isCorrectGuess ? 20 : 0));
      const politenessBonus = Number(data.politenessBonus ?? (hasPoliteClosing ? 5 : 0));
      const feedbackNote = String(data.feedbackNote || '');

      const roundRecord: CompletedRoundRecord = {
        roundNumber: currentRoundIndex + 1,
        role: activeRole,
        guessedRoleId,
        isCorrectGuess,
        rolePoints,
        hasPoliteClosing,
        closingStatement,
        feedbackNote,
        undakUsukPoints:
          logs.reduce((acc, item) => acc + item.scoreDelta, 0) + politenessBonus,
        logs,
      };

      const nextMissionScore = missionScore + rolePoints;
      const nextUndakUsukScore = undakUsukScore + politenessBonus;
      const nextCompletedRounds = [...completedRounds, roundRecord];

      setMissionScore(nextMissionScore);
      setUndakUsukScore(nextUndakUsukScore);
      setCompletedRounds(nextCompletedRounds);
      setLatestRoundReveal(roundRecord);

      soundFx.playRevealFanfare(isCorrectGuess);

      // If final 5th Narasumber is done, save complete campaign to Leaderboard
      if (currentRoundIndex + 1 >= totalRounds) {
        const entryId = `entry-${Date.now()}`;
        const allLogs = nextCompletedRounds.flatMap((r) => r.logs);
        const lemesCount = allLogs.filter((l) => l.registerStatus === 'lemes_tepat').length;
        const registerScoreTotal = allLogs.reduce(
          (acc, item) => acc + item.breakdown.registerPoints + item.breakdown.politenessPoints,
          0
        );
        const correctCount = nextCompletedRounds.filter((r) => r.isCorrectGuess).length;

        const newEntry: LeaderboardEntry = {
          id: entryId,
          teamName,
          mode: playMode,
          missionScore: nextMissionScore,
          correctCount,
          totalRoles: totalRounds,
          undakUsukScore: nextUndakUsukScore,
          lemesCount,
          registerScoreTotal,
          totalTurns: allLogs.length,
          playedAt: new Date().toISOString(),
          rounds: nextCompletedRounds,
        };

        const updatedLeaderboard = [...leaderboard, newEntry].sort(
          (a, b) => b.missionScore - a.missionScore || b.undakUsukScore - a.undakUsukScore
        );
        setLeaderboard(updatedLeaderboard);
        saveLeaderboard(updatedLeaderboard);
        setCurrentEntryId(entryId);
      }

      setPhase('ROUND_REVEAL');
    } catch (err) {
      setGuessError(
        err instanceof Error ? err.message : 'Gagal mengirim tebakan ke server.'
      );
    } finally {
      setIsSubmittingGuess(false);
    }
  };

  const handleContinueAfterRoundReveal = () => {
    if (currentRoundIndex + 1 >= totalRounds) {
      setPhase('DEBRIEF');
      return;
    }
    setCurrentRoundIndex((prev) => prev + 1);
    resetRoundArenaState();
    soundFx.playGameStart();
    setPhase('PLAYING');
  };

  const handleInsertCheatPhrase = (phrase: string) => {
    setQuestionInput((prev) => (prev.trim() ? `${prev.trim()} ${phrase}` : phrase));
  };

  const handleClearLeaderboard = () => {
    setLeaderboard([]);
    saveLeaderboard([]);
  };

  const correctCountTotal = completedRounds.filter((r) => r.isCorrectGuess).length;

  return (
    <>
      {phase === 'TITLE_MENU' && (
        <TitleScreen
          teamName={teamName}
          onTeamNameChange={setTeamName}
          playMode={playMode}
          onPlayModeChange={setPlayMode}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onOpenCheatSheet={() => setIsCheatSheetOpen(true)}
          onOpenAssessment={(tab) => setAssessmentModalState({ isOpen: true, tab })}
          onResetHome={handleResetHome}
          onStartGame={handleStartGame}
          leaderboard={leaderboard}
          onClearLeaderboard={handleClearLeaderboard}
        />
      )}

      {phase === 'PLAYING' && (
        <HotSeatArena
          teamName={teamName}
          playMode={playMode}
          roundNumber={currentRoundIndex + 1}
          totalRounds={totalRounds}
          missionScore={missionScore}
          activeRole={activeRole}
          score={undakUsukScore}
          timeLeft={timeLeft}
          isPaused={isPaused}
          onTogglePause={() => setIsPaused((prev) => !prev)}
          trustLevel={trustLevel}
          moodLabel={moodLabel}
          lastRegisterStatus={lastRegisterStatus}
          twistBonusAwarded={twistBonusAwarded}
          revealedFactIndices={revealedFactIndices}
          logs={logs}
          chatChoices={chatChoices}
          onSelectChoice={(choice) => {
            void handleSubmitQuestion(choice);
          }}
          questionInput={questionInput}
          pendingQuestion={pendingQuestion}
          onQuestionInputChange={setQuestionInput}
          isSubmitting={isSubmittingTurn}
          errorMessage={turnError}
          onSubmitQuestion={() => {
            void handleSubmitQuestion();
          }}
          onOpenGuessModal={() => {
            setIsPaused(false);
            setPhase('GUESS_PHASE');
          }}
          onOpenCheatSheet={() => setIsCheatSheetOpen(true)}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onRestartToLobby={() => {
            setIsPaused(false);
            setPhase('TITLE_MENU');
          }}
        />
      )}

      {phase === 'GUESS_PHASE' && (
        <GuessModal
          teamName={teamName}
          roundNumber={currentRoundIndex + 1}
          totalRounds={totalRounds}
          timeExpired={timeExpired}
          isSubmitting={isSubmittingGuess}
          errorMessage={guessError}
          onSubmitGuess={handleSubmitGuess}
        />
      )}

      {phase === 'ROUND_REVEAL' && latestRoundReveal && (
        <RoundRevealScreen
          roundRecord={latestRoundReveal}
          totalRounds={totalRounds}
          cumulativeMissionScore={missionScore}
          cumulativeUndakUsukScore={undakUsukScore}
          onContinue={handleContinueAfterRoundReveal}
        />
      )}

      {phase === 'DEBRIEF' && (
        <DebriefScreen
          teamName={teamName}
          playMode={playMode}
          missionScore={missionScore}
          correctCount={correctCountTotal}
          undakUsukScore={undakUsukScore}
          rounds={completedRounds}
          leaderboard={leaderboard}
          currentEntryId={currentEntryId}
          onOpenAssessment={(tab) => setAssessmentModalState({ isOpen: true, tab })}
          onPlayAgain={() => setPhase('TITLE_MENU')}
        />
      )}

      <CheatSheetModal
        isOpen={isCheatSheetOpen}
        onClose={() => setIsCheatSheetOpen(false)}
        onInsertPhrase={phase === 'PLAYING' ? handleInsertCheatPhrase : undefined}
      />

      <AssessmentCertificateModal
        isOpen={assessmentModalState.isOpen}
        initialTab={assessmentModalState.tab}
        onClose={() => setAssessmentModalState((prev) => ({ ...prev, isOpen: false }))}
        leaderboard={leaderboard}
        selectedEntryId={currentEntryId || leaderboard[0]?.id}
      />
    </>
  );
}
