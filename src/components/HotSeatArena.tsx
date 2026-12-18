import { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Pause,
  Play,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { ARTWORK_PATHS, type RoleCard } from '../data/roles';
import type { InterviewTurnLog, PlayMode, RegisterStatus } from '../types/game';
import { ResilientImage } from './ResilientImage';

interface HotSeatArenaProps {
  teamName: string;
  playMode: PlayMode;
  roundNumber: number;
  totalRounds: number;
  missionScore: number;
  activeRole: RoleCard;
  score: number;
  timeLeft: number;
  isPaused: boolean;
  onTogglePause: () => void;
  trustLevel: number;
  moodLabel: string;
  lastRegisterStatus: RegisterStatus | null;
  twistBonusAwarded: boolean;
  revealedFactIndices: number[];
  logs: InterviewTurnLog[];
  chatChoices: string[];
  onSelectChoice: (choice: string) => void;
  questionInput: string;
  pendingQuestion: string | null;
  onQuestionInputChange: (val: string) => void;
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmitQuestion: () => void;
  onOpenGuessModal: () => void;
  onOpenCheatSheet: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onRestartToLobby: () => void;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getRegisterDisplay(status: RegisterStatus | null): {
  label: string;
  sublabel: string;
  lampColor: string;
  textColor: string;
} {
  if (status === 'lemes_tepat') {
    return {
      label: 'Hijau · Basa Lemes Tepat',
      sublabel: 'Tatakrama hormat terjaga (+10 poin)',
      lampColor: 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.7)]',
      textColor: 'text-emerald-400',
    };
  }
  if (status === 'loma_kurang_sesuai') {
    return {
      label: 'Merah · Basa Loma Tak Sesuai',
      sublabel: 'Ganti kosakata kasar ke basa lemes (-10 poin)',
      lampColor: 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.7)]',
      textColor: 'text-rose-400',
    };
  }
  if (status === 'netral') {
    return {
      label: 'Kuning · Netral / Campuran',
      sublabel: 'Tambahkan sapaan atau kata lemes (+0 poin)',
      lampColor: 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.65)]',
      textColor: 'text-amber-300',
    };
  }
  return {
    label: 'Siap Menilai Undak Usuk',
    sublabel: 'Mulai dengan sapaan basa lemes',
    lampColor: 'bg-[#D9A956]/40',
    textColor: 'text-[#B6A68E]',
  };
}

export function HotSeatArena({
  teamName,
  playMode,
  roundNumber,
  totalRounds,
  missionScore,
  activeRole,
  score,
  timeLeft,
  isPaused,
  onTogglePause,
  trustLevel,
  moodLabel,
  lastRegisterStatus,
  twistBonusAwarded,
  revealedFactIndices,
  logs,
  chatChoices,
  onSelectChoice,
  questionInput,
  pendingQuestion,
  onQuestionInputChange,
  isSubmitting,
  errorMessage,
  onSubmitQuestion,
  onOpenGuessModal,
  onOpenCheatSheet,
  isMuted,
  onToggleMute,
  onRestartToLobby,
}: HotSeatArenaProps) {
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const isTwistActive = timeLeft <= 60;
  const registerInfo = getRegisterDisplay(lastRegisterStatus);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs.length, isSubmitting]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isSubmitting && !isPaused && questionInput.trim().length > 0) {
        onSubmitQuestion();
      }
    }
  };

  return (
    <div className="h-screen w-full flex flex-col bg-[#140E0A] overflow-hidden">
      {/* Compact Top Game HUD */}
      <header className="shrink-0 h-16 px-4 sm:px-6 bg-[#1B120D] border-b border-[#D9A956]/25 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display text-base sm:text-lg font-bold text-[#F5ECD8] truncate">
            {teamName}
          </span>
          <span className="hidden sm:inline text-xs text-[#B6A68E] whitespace-nowrap">
            · Narasumber {roundNumber}/{totalRounds} ({playMode === 'kelompok' ? 'Kelompok' : 'Solo'})
          </span>
        </div>

        {/* Center Metrics: Mission Score (0-100), Undak Usuk Points & Countdown Timer */}
        <div className="flex items-center gap-4 sm:gap-7 shrink-0">
          <div className="text-right">
            <div className="text-[11px] text-[#B6A68E] leading-none">Skor Peran</div>
            <div className="font-mono-tabular text-lg sm:text-xl font-bold text-[#D9A956] leading-tight">
              {missionScore}/100
            </div>
          </div>

          <div className="hidden md:block h-8 w-px bg-[#D9A956]/20" aria-hidden="true" />

          <div className="hidden md:block text-right">
            <div className="text-[11px] text-[#B6A68E] leading-none">Poin Basa</div>
            <div className="font-mono-tabular text-lg sm:text-xl font-bold text-emerald-400 leading-tight">
              {score}
            </div>
          </div>

          <div className="h-8 w-px bg-[#D9A956]/20" aria-hidden="true" />

          <div className="text-right">
            <div className="text-[11px] text-[#B6A68E] leading-none">Sisa Waktu</div>
            <div
              className={`font-mono-tabular text-lg sm:text-xl font-bold leading-tight ${
                timeLeft <= 15
                  ? 'text-rose-400'
                  : timeLeft <= 60
                    ? 'text-amber-300'
                    : 'text-[#F5ECD8]'
              }`}
            >
              {formatTimer(timeLeft)}
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCheatSheet}
            className="min-h-[40px] px-3 py-2 rounded-lg bg-[#261B14] border border-[#D9A956]/25 text-xs font-semibold text-[#F5ECD8] hover:border-[#D9A956]/60 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-[#D9A956]" />
            <span className="hidden md:inline">Panduan Basa</span>
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            className="min-h-[40px] min-w-[40px] px-3 py-2 rounded-lg bg-[#261B14] border border-[#D9A956]/25 text-[#F5ECD8] hover:border-[#D9A956]/60 transition-colors inline-flex items-center justify-center"
            aria-label={isPaused ? 'Lanjutkan timer' : 'Jeda timer'}
            title={isPaused ? 'Lanjutkan (P)' : 'Jeda (P)'}
          >
            {isPaused ? <Play className="w-4 h-4 text-[#D9A956]" /> : <Pause className="w-4 h-4 text-[#D9A956]" />}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="min-h-[40px] min-w-[40px] px-3 py-2 rounded-lg bg-[#261B14] border border-[#D9A956]/25 text-[#F5ECD8] hover:border-[#D9A956]/60 transition-colors inline-flex items-center justify-center"
            aria-label={isMuted ? 'Aktifkan suara' : 'Bisukan suara'}
            title={isMuted ? 'Aktifkan suara (M)' : 'Bisukan suara (M)'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-[#B6A68E]" /> : <Volume2 className="w-4 h-4 text-[#D9A956]" />}
          </button>
        </div>
      </header>

      {/* Main Split Arena */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[340px_1fr] xl:grid-cols-[370px_1fr]">
        {/* Left Panel: Mysterious Informant Silhouette, Trust Bar & Undak Usuk Lamp */}
        <aside className="bg-[#18110C] border-b lg:border-b-0 lg:border-r border-[#D9A956]/20 p-4 sm:p-5 overflow-y-auto warm-scrollbar flex flex-col gap-5">
          {/* Avatar Frame */}
          <div className="relative rounded-xl overflow-hidden border border-[#D9A956]/30 bg-[#120B08] aspect-square max-h-[260px] lg:max-h-none w-full mx-auto">
            <ResilientImage
              src={ARTWORK_PATHS.silhouetteMisterius}
              alt="Siluet Narasumber Misterius"
              className="w-full h-full object-cover"
              fallbackLabel="Narasumber ???"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#140E0A] via-[#140E0A]/80 to-transparent p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#D9A956]">Narasumber Misterius</p>
                  <p className="font-display text-xl font-bold text-[#F5ECD8]">Tokoh ???</p>
                </div>
                <HelpCircle className="w-6 h-6 text-[#D9A956]/80" />
              </div>
            </div>
          </div>

          {/* Emosi & Kepercayaan Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#B6A68E]">Kepercayaan Narasumber</span>
              <span className="font-mono-tabular font-semibold text-[#F5ECD8]">
                {trustLevel}% · {moodLabel}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#2B1F17] overflow-hidden border border-[#D9A956]/15">
              <div
                className={`h-full transition-all duration-300 ${
                  trustLevel >= 65
                    ? 'bg-emerald-500'
                    : trustLevel >= 40
                      ? 'bg-[#D9A956]'
                      : 'bg-rose-500'
                }`}
                style={{ width: `${Math.max(5, Math.min(100, trustLevel))}%` }}
              />
            </div>
          </div>

          {/* Undak Usuk Lamp Indicator */}
          <div className="p-3.5 rounded-lg bg-[#211711] border border-[#D9A956]/20 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#B6A68E]">Lampu Undak Usuk</span>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    lastRegisterStatus === 'lemes_tepat' ? 'bg-emerald-400' : 'bg-emerald-950'
                  }`}
                />
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    lastRegisterStatus === 'netral' ? 'bg-amber-400' : 'bg-amber-950'
                  }`}
                />
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    lastRegisterStatus === 'loma_kurang_sesuai' ? 'bg-rose-400' : 'bg-rose-950'
                  }`}
                />
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className={`w-3.5 h-3.5 rounded-full shrink-0 mt-0.5 ${registerInfo.lampColor}`} />
              <div>
                <p className={`text-sm font-semibold ${registerInfo.textColor}`}>
                  {registerInfo.label}
                </p>
                <p className="text-xs text-[#B6A68E] mt-0.5">{registerInfo.sublabel}</p>
              </div>
            </div>
          </div>

          {/* Jejak Fakta Kunci */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#B6A68E]">Fakta Profesi Tersentuh</span>
              <span className="font-mono-tabular text-[#D9A956] font-semibold">
                {revealedFactIndices.length}/3
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((idx) => {
                const found = revealedFactIndices.includes(idx);
                return (
                  <div
                    key={idx}
                    className={`py-2 px-2 rounded-lg border text-center text-xs font-medium ${
                      found
                        ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                        : 'bg-[#211711] border-[#D9A956]/15 text-[#B6A68E]/70'
                    }`}
                  >
                    Fakta {idx + 1}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Early Guess Action */}
          <div className="mt-auto pt-2">
            <button
              type="button"
              onClick={onOpenGuessModal}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#D9A956]/15 hover:bg-[#D9A956]/25 border border-[#D9A956]/50 text-sm font-semibold text-[#D9A956] transition-colors cursor-pointer"
            >
              Tebak Profesi Sekarang
            </button>
          </div>
        </aside>

        {/* Right Panel: Flash Card Plot Twist + Chat Log + Input */}
        <section className="flex flex-col min-h-0 bg-[#140E0A]">
          {/* Scene 4: Automatic TANTANGAN KILAT Banner at <= 60s */}
          {isTwistActive && (
            <div className="shrink-0 px-4 sm:px-6 py-3 bg-gradient-to-r from-amber-950/90 via-[#38230C] to-amber-950/90 border-b border-[#D9A956]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 animate-turn-in">
              <div className="flex items-start sm:items-center gap-3">
                <Zap className="w-5 h-5 text-[#D9A956] shrink-0 mt-0.5 sm:mt-0" />
                <div>
                  <p className="text-sm font-bold text-[#F5ECD8]">
                    TANTANGAN KILAT (Sisa ≤ 1 Menit)
                  </p>
                  <p className="text-xs text-[#E8D7B9]">
                    Ajukan pertanyaan klarifikasi / follow-up dari jawaban sebelumnya tanpa mengulang pertanyaan lama!
                  </p>
                </div>
              </div>
              <span
                className={`text-xs font-mono-tabular font-bold whitespace-nowrap shrink-0 ${
                  twistBonusAwarded ? 'text-emerald-300' : 'text-[#D9A956]'
                }`}
              >
                {twistBonusAwarded ? 'Bonus +15 Diraih' : 'Bonus +15 Aktif'}
              </span>
            </div>
          )}

          {/* Interview Transcript */}
          <div className="flex-1 min-h-0 overflow-y-auto warm-scrollbar p-4 sm:p-6 space-y-5">
            {/* Opening Greeting from Mysterious Informant */}
            <div className="flex justify-start">
              <div className="max-w-2xl rounded-xl bg-[#211711] border border-[#D9A956]/25 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-[#D9A956] font-semibold">
                  <span>Narasumber Misterius</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-[#B6A68E]">03:00</span>
                </div>
                <p className="text-sm sm:text-base text-[#F5ECD8] leading-relaxed">
                  "{activeRole.openingGreeting}"
                </p>
              </div>
            </div>

            {logs.map((turn) => {
              const registerLabel =
                turn.registerStatus === 'lemes_tepat'
                  ? 'Basa Lemes Tepat'
                  : turn.registerStatus === 'loma_kurang_sesuai'
                    ? 'Basa Loma Tak Sesuai'
                    : 'Netral';
              const registerColor =
                turn.registerStatus === 'lemes_tepat'
                  ? 'text-emerald-400'
                  : turn.registerStatus === 'loma_kurang_sesuai'
                    ? 'text-rose-400'
                    : 'text-amber-300';

              return (
                <div key={turn.id} className="space-y-3 animate-turn-in">
                  {/* Student Question + AI Judge Feedback */}
                  <div className="flex justify-end">
                    <div className="max-w-2xl w-full sm:w-auto rounded-xl bg-[#2A1E16] border border-[#D9A956]/30 p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-4 text-xs">
                        <span className="font-semibold text-[#D9A956]">{teamName}</span>
                        <span className="font-mono-tabular text-[#B6A68E]">
                          Sisa {formatTimer(turn.timestampRemaining)}
                        </span>
                      </div>

                      <p className="text-sm sm:text-base text-[#F5ECD8] leading-relaxed">
                        {turn.question}
                      </p>

                      {/* Structured Evaluation Feedback */}
                      <div className="pt-2 border-t border-[#D9A956]/15 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className={`font-semibold ${registerColor}`}>{registerLabel}</span>
                          <span
                            className={`font-mono-tabular font-bold ${
                              turn.scoreDelta > 0
                                ? 'text-emerald-400'
                                : turn.scoreDelta < 0
                                  ? 'text-rose-400'
                                  : 'text-[#B6A68E]'
                            }`}
                          >
                            {turn.scoreDelta >= 0 ? `+${turn.scoreDelta}` : turn.scoreDelta} poin
                          </span>
                        </div>

                        <p className="text-xs text-[#B6A68E]">
                          <span className="text-[#DDD0BA] font-medium">Catatan Juri:</span>{' '}
                          {turn.correctionNote}
                        </p>

                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-mono-tabular text-[#B6A68E]">
                          <span>Undak usuk: {turn.breakdown.registerPoints >= 0 ? `+${turn.breakdown.registerPoints}` : turn.breakdown.registerPoints}</span>
                          <span>·</span>
                          <span>Relevan: +{turn.breakdown.relevancePoints}</span>
                          <span>·</span>
                          <span>Penutup santun: +{turn.breakdown.politenessPoints}</span>
                          {turn.breakdown.twistBonusPoints > 0 && (
                            <>
                              <span>·</span>
                              <span className="text-[#D9A956] font-semibold">
                                Tantangan Kilat: +{turn.breakdown.twistBonusPoints}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Informant Reply */}
                  <div className="flex justify-start">
                    <div className="max-w-2xl rounded-xl bg-[#211711] border border-[#D9A956]/20 p-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-semibold text-[#D9A956]">Narasumber ???</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#B6A68E]">Sikap: {turn.moodLabel}</span>
                      </div>
                      <p className="text-sm sm:text-base text-[#F5ECD8] leading-relaxed">
                        "{turn.informantReply}"
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            {isSubmitting && (
              <div className="space-y-3 animate-turn-in">
                {pendingQuestion && (
                  <div className="flex justify-end">
                    <div className="max-w-2xl rounded-xl bg-[#2A1E16] border border-[#D9A956]/25 p-4 space-y-1.5 opacity-90">
                      <div className="text-xs font-semibold text-[#D9A956]">{teamName}</div>
                      <p className="text-sm sm:text-base text-[#F5ECD8] leading-relaxed">
                        {pendingQuestion}
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex justify-start">
                  <div className="rounded-xl bg-[#211711] border border-[#D9A956]/20 px-4 py-3 text-xs text-[#D9A956] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Narasumber misterius sedang menjawab...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Input Bar + 3 Pilihan Jawaban di Kolom Chat */}
          <div className="shrink-0 p-4 sm:px-6 sm:py-4 bg-[#1B120D] border-t border-[#D9A956]/25 space-y-3">
            {errorMessage && (
              <div className="px-3.5 py-2 rounded-lg bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {chatChoices.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#B6A68E]">
                  <span className="font-semibold text-[#D9A956]">
                    Pilih 1 dari 3 kalimat wawancara (atau ketik sendiri):
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {chatChoices.slice(0, 3).map((choice, idx) => (
                    <button
                      key={`${idx}-${choice.slice(0, 24)}`}
                      type="button"
                      disabled={isSubmitting || isPaused}
                      onClick={() => onSelectChoice(choice)}
                      className="min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#241A13] hover:bg-[#2F2219] border border-[#D9A956]/25 hover:border-[#D9A956]/70 disabled:opacity-45 disabled:cursor-not-allowed text-left transition-colors flex items-start gap-2.5 cursor-pointer"
                    >
                      <span className="font-mono-tabular text-xs font-bold text-[#D9A956] mt-0.5 shrink-0">
                        {idx + 1}.
                      </span>
                      <span className="text-xs sm:text-[13px] text-[#F5ECD8] leading-snug">
                        {choice}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!isSubmitting && !isPaused && questionInput.trim().length > 0) {
                  onSubmitQuestion();
                }
              }}
              className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
            >
              <div className="flex-1">
                <label htmlFor="sunda-question-input" className="sr-only">
                  Ketik pertanyaan wawancara dalam Bahasa Sunda
                </label>
                <textarea
                  id="sunda-question-input"
                  rows={2}
                  value={questionInput}
                  onChange={(e) => onQuestionInputChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isSubmitting || isPaused}
                  placeholder="Ketik pertanyaan dalam Bahasa Sunda lemes... (misal: Sampurasun, punten badé tumaros, naon padamelan Bapa/Ibu sadidinten? Hatur nuhun.)"
                  className="w-full px-4 py-2.5 rounded-lg bg-[#140E0A] border border-[#D9A956]/25 text-sm text-[#F5ECD8] placeholder-[#B6A68E]/50 focus:outline-none focus:border-[#D9A956] resize-none disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isPaused || questionInput.trim().length < 2}
                className="min-h-[48px] px-5 py-2.5 rounded-lg bg-[#D9A956] hover:bg-[#E4B86B] disabled:opacity-45 disabled:cursor-not-allowed text-[#140E0A] font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Kirim Pertanyaan</span>
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* Pause Modal */}
      {isPaused && (
        <div
          className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-modal-title"
        >
          <div className="w-full max-w-md rounded-xl bg-[#1F1610] border border-[#D9A956]/35 p-6 space-y-5 shadow-2xl">
            <div className="space-y-1.5">
              <h2 id="pause-modal-title" className="font-display text-2xl font-bold text-[#F5ECD8]">
                Wawancara Dijeda
              </h2>
              <p className="text-sm text-[#B6A68E]">
                Timer sementara dihentikan. Gunakan kesempatan ini untuk berdiskusi singkat dengan kelompok atau membuka Panduan Basa.
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onTogglePause}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#D9A956] text-[#140E0A] font-semibold text-sm hover:bg-[#E4B86B] transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Lanjutkan Wawancara</span>
              </button>
              <button
                type="button"
                onClick={onRestartToLobby}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#140E0A] border border-[#D9A956]/25 text-sm font-medium text-[#B6A68E] hover:text-[#F5ECD8] transition-colors"
              >
                Kembali ke Lobby
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
