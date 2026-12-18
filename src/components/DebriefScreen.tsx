import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Lock,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { CompletedRoundRecord, LeaderboardEntry, PlayMode } from '../types/game';
import { downloadCertificatePng } from '../utils/certificateGenerator';
import { ResilientImage } from './ResilientImage';

interface DebriefScreenProps {
  teamName: string;
  playMode: PlayMode;
  missionScore: number;
  correctCount: number;
  undakUsukScore: number;
  rounds: CompletedRoundRecord[];
  leaderboard: LeaderboardEntry[];
  currentEntryId: string;
  onOpenAssessment: (tab: 'asesmen' | 'sertifikat') => void;
  onPlayAgain: () => void;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function DebriefScreen({
  teamName,
  playMode,
  missionScore,
  correctCount,
  undakUsukScore,
  rounds,
  leaderboard,
  currentEntryId,
  onOpenAssessment,
  onPlayAgain,
}: DebriefScreenProps) {
  const allLogs = rounds.flatMap((r) =>
    r.logs.map((log) => ({ ...log, roleTitle: r.role.title }))
  );
  const lemesCount = allLogs.filter((l) => l.registerStatus === 'lemes_tepat').length;

  const dutaWinner = leaderboard.reduce<LeaderboardEntry | null>((best, entry) => {
    if (!best) return entry;
    if (entry.registerScoreTotal > best.registerScoreTotal) return entry;
    if (entry.registerScoreTotal === best.registerScoreTotal && entry.missionScore > best.missionScore) {
      return entry;
    }
    return best;
  }, null);

  const isCurrentTeamDuta = dutaWinner?.id === currentEntryId && dutaWinner.registerScoreTotal > 0;
  const isCertificateEligible = missionScore > 60;

  const handleDownloadCertificate = () => {
    if (!isCertificateEligible) return;
    downloadCertificatePng({
      teamName,
      modeLabel: playMode === 'kelompok' ? 'Kelompok' : 'Solo',
      missionScore,
      correctCount,
      totalRoles: rounds.length,
      undakUsukScore,
      lemesCount,
      totalTurns: allLogs.length,
      isDutaTatakrama: isCurrentTeamDuta,
      dateText: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    });
  };

  return (
    <div className="min-h-screen w-full bg-[#140E0A] py-8 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Result Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#D9A956]/20 pb-6">
          <div>
            <p className="text-xs font-semibold text-[#D9A956]">
              Asesmen Akhir 5 Narasumber · {teamName}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F5ECD8] mt-1">
              Rekap Misi & Sertifikat Kelulusan
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenAssessment('asesmen')}
              className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#241A13] border border-[#D9A956]/30 text-sm font-semibold text-[#F5ECD8] hover:border-[#D9A956] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4 text-[#D9A956]" />
              <span>Buka Menu Asesmen</span>
            </button>

            <button
              type="button"
              disabled={!isCertificateEligible}
              onClick={handleDownloadCertificate}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-[#241A13] disabled:text-[#B6A68E] disabled:border disabled:border-[#D9A956]/20 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              {isCertificateEligible ? <Download className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              <span>
                {isCertificateEligible ? 'Download Sertifikat (PNG)' : 'Sertifikat Terkunci (Skor ≤ 60)'}
              </span>
            </button>

            <button
              type="button"
              onClick={onPlayAgain}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#D9A956] hover:bg-[#E4B86B] text-[#140E0A] font-semibold text-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Main Lagi</span>
            </button>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-[#1F1610] border border-[#D9A956]/30">
            <div className="text-xs text-[#B6A68E]">Skor Peran Rahasia</div>
            <div className="font-mono-tabular text-3xl font-bold text-[#D9A956] mt-1">
              {missionScore} / 100
            </div>
            <div className="text-xs text-[#B6A68E] mt-1">
              {correctCount} dari 5 peran benar (×20 poin)
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#1F1610] border border-[#D9A956]/25">
            <div className="text-xs text-[#B6A68E]">Poin Undak Usuk</div>
            <div className="font-mono-tabular text-3xl font-bold text-emerald-400 mt-1">
              {undakUsukScore}
            </div>
            <div className="text-xs text-[#B6A68E] mt-1">
              {lemesCount}/{allLogs.length} giliran basa lemes tepat
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#1F1610] border border-[#D9A956]/25">
            <div className="text-xs text-[#B6A68E]">Status Sertifikat (&gt; 60)</div>
            <div
              className={`text-lg font-bold mt-2 flex items-center gap-2 ${
                isCertificateEligible ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {isCertificateEligible ? (
                <>
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Siap Diunduh</span>
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5 shrink-0" />
                  <span>Belum Memenuhi</span>
                </>
              )}
            </div>
            <div className="text-xs text-[#B6A68E] mt-1">
              {isCertificateEligible ? 'Skor melampaui 60 poin' : 'Butuh skor > 60 (min. 80/100)'}
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#1F1610] border border-[#D9A956]/25">
            <div className="text-xs text-[#B6A68E]">Predikat Tatakrama</div>
            <div className="text-lg font-bold text-[#F5ECD8] mt-2 flex items-center gap-2">
              {isCurrentTeamDuta ? (
                <>
                  <Award className="w-5 h-5 text-[#D9A956] shrink-0" />
                  <span className="text-[#D9A956]">Duta Tatakrama</span>
                </>
              ) : (
                <span>Penanya Santun</span>
              )}
            </div>
            <div className="text-xs text-[#B6A68E] mt-1">Penilaian ragam basa Sunda</div>
          </div>
        </div>

        {/* 5 Narasumber Cards Grid */}
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#F5ECD8]">
            Hasil 5 Narasumber Misterius
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {rounds.map((round) => (
              <div
                key={round.roundNumber}
                className="rounded-xl overflow-hidden bg-[#1F1610] border border-[#D9A956]/25 flex flex-col"
              >
                <div className="aspect-square bg-[#140E0A] relative">
                  <ResilientImage
                    src={round.role.portraitUrl}
                    alt={round.role.title}
                    className="w-full h-full object-cover"
                    fallbackLabel={round.role.title}
                  />
                  <div className="absolute top-2.5 right-2.5">
                    {round.isCorrectGuess ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-950/90 border border-emerald-400/50 text-[11px] font-mono-tabular font-bold text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" />
                        +20
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-rose-950/90 border border-rose-400/50 text-[11px] font-mono-tabular font-bold text-rose-300">
                        <XCircle className="w-3 h-3" />
                        0
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-3.5 space-y-1 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] text-[#D9A956] font-semibold">
                      Narasumber {round.roundNumber}
                    </div>
                    <div className="font-display text-base font-bold text-[#F5ECD8] leading-snug">
                      {round.role.title}
                    </div>
                    <div className="text-xs text-[#B6A68E]">{round.role.personaName}</div>
                  </div>
                  <div className="text-[11px] text-[#B6A68E] pt-2 border-t border-[#D9A956]/15">
                    {round.hasPoliteClosing ? 'Penutup hormat (+5 Basa)' : 'Penutup standar'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Leaderboard + Rekap Log */}
        <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-6">
          <section className="rounded-xl bg-[#1F1610] border border-[#D9A956]/25 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-[#D9A956]" />
                <h2 className="font-display text-xl font-semibold text-[#F5ECD8]">
                  Papan Peringkat Kelompok
                </h2>
              </div>
              <span className="text-xs text-[#B6A68E] font-mono-tabular">
                {leaderboard.length} sesi
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#D9A956]/20 text-xs text-[#B6A68E]">
                    <th className="py-2.5 pr-3 font-medium">#</th>
                    <th className="py-2.5 px-3 font-medium">Kelompok / Solo</th>
                    <th className="py-2.5 px-3 font-medium">Benar</th>
                    <th className="py-2.5 pl-3 text-right font-medium">Skor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D9A956]/10">
                  {leaderboard.map((entry, idx) => {
                    const isCurrent = entry.id === currentEntryId;
                    const isDuta = dutaWinner?.id === entry.id && entry.registerScoreTotal > 0;
                    return (
                      <tr key={entry.id} className={isCurrent ? 'bg-[#D9A956]/10' : ''}>
                        <td className="py-3 pr-3 font-mono-tabular text-[#D9A956] font-bold">
                          {idx + 1}
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-[#F5ECD8] flex items-center gap-2 flex-wrap">
                            <span>{entry.teamName}</span>
                            {isDuta && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D9A956]">
                                <Award className="w-3.5 h-3.5" />
                                Duta Tatakrama
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#B6A68E]">
                            {entry.mode === 'kelompok' ? 'Kelompok' : 'Solo'} · Basa Lemes {entry.lemesCount}/{entry.totalTurns}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono-tabular text-xs text-emerald-300">
                          {entry.correctCount}/5
                        </td>
                        <td className="py-3 pl-3 text-right font-mono-tabular font-bold text-[#F5ECD8]">
                          {entry.missionScore}/100
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-xl bg-[#1F1610] border border-[#D9A956]/25 p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#F5ECD8]">
              Rekap Pertanyaan & Koreksi Kosakata
            </h2>

            {allLogs.length === 0 ? (
              <p className="text-sm text-[#B6A68E] py-4">
                Belum ada pertanyaan yang diajukan pada sesi ini.
              </p>
            ) : (
              <div className="overflow-x-auto max-h-[380px] overflow-y-auto warm-scrollbar">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#D9A956]/20 text-xs text-[#B6A68E]">
                      <th className="py-2.5 pr-3 font-medium">Waktu</th>
                      <th className="py-2.5 px-3 font-medium">Pertanyaan & Koreksi</th>
                      <th className="py-2.5 px-3 font-medium">Ragam</th>
                      <th className="py-2.5 pl-3 text-right font-medium">Basa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D9A956]/10">
                    {allLogs.map((turn) => {
                      const statusText =
                        turn.registerStatus === 'lemes_tepat'
                          ? 'Lemes'
                          : turn.registerStatus === 'loma_kurang_sesuai'
                            ? 'Loma'
                            : 'Netral';
                      const statusClass =
                        turn.registerStatus === 'lemes_tepat'
                          ? 'text-emerald-400'
                          : turn.registerStatus === 'loma_kurang_sesuai'
                            ? 'text-rose-400'
                            : 'text-amber-300';

                      return (
                        <tr key={turn.id}>
                          <td className="py-3 pr-3 align-top font-mono-tabular text-xs text-[#B6A68E] whitespace-nowrap">
                            {formatTimer(turn.timestampRemaining)}
                          </td>
                          <td className="py-3 px-3 align-top space-y-1">
                            <div className="text-[11px] text-[#D9A956] font-semibold">
                              {turn.roleTitle}
                            </div>
                            <p className="text-sm text-[#F5ECD8]">{turn.question}</p>
                            <p className="text-xs text-[#B6A68E]">{turn.correctionNote}</p>
                          </td>
                          <td className={`py-3 px-3 align-top text-xs font-semibold whitespace-nowrap ${statusClass}`}>
                            {statusText}
                          </td>
                          <td className="py-3 pl-3 align-top text-right font-mono-tabular font-bold whitespace-nowrap text-[#F5ECD8]">
                            {turn.scoreDelta >= 0 ? `+${turn.scoreDelta}` : turn.scoreDelta}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
