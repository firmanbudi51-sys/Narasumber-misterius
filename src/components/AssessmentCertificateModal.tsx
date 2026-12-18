import { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, ClipboardCheck, Download, Lock, X, XCircle } from 'lucide-react';
import type { LeaderboardEntry } from '../types/game';
import {
  downloadCertificatePng,
  renderCertificateDataUrl,
  type CertificateParams,
} from '../utils/certificateGenerator';

interface AssessmentCertificateModalProps {
  isOpen: boolean;
  initialTab?: 'asesmen' | 'sertifikat';
  onClose: () => void;
  leaderboard: LeaderboardEntry[];
  selectedEntryId?: string;
}

export function AssessmentCertificateModal({
  isOpen,
  initialTab = 'asesmen',
  onClose,
  leaderboard,
  selectedEntryId,
}: AssessmentCertificateModalProps) {
  const [activeTab, setActiveTab] = useState<'asesmen' | 'sertifikat'>(initialTab);
  const [chosenId, setChosenId] = useState<string>(selectedEntryId || leaderboard[0]?.id || '');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (selectedEntryId) {
      setChosenId(selectedEntryId);
    } else if (leaderboard.length > 0 && !leaderboard.some((e) => e.id === chosenId)) {
      setChosenId(leaderboard[0].id);
    }
  }, [chosenId, leaderboard, selectedEntryId]);

  const activeEntry = useMemo(() => {
    return leaderboard.find((e) => e.id === chosenId) || leaderboard[0] || null;
  }, [chosenId, leaderboard]);

  const dutaWinnerId = useMemo(() => {
    const best = leaderboard.reduce<LeaderboardEntry | null>((acc, item) => {
      if (!acc) return item;
      if (item.registerScoreTotal > acc.registerScoreTotal) return item;
      if (item.registerScoreTotal === acc.registerScoreTotal && item.missionScore > acc.missionScore) {
        return item;
      }
      return acc;
    }, null);
    return best && best.registerScoreTotal > 0 ? best.id : '';
  }, [leaderboard]);

  const certificateParams: CertificateParams | null = useMemo(() => {
    if (!activeEntry) return null;
    return {
      teamName: activeEntry.teamName,
      modeLabel: activeEntry.mode === 'kelompok' ? 'Kelompok' : 'Solo',
      missionScore: activeEntry.missionScore,
      correctCount: activeEntry.correctCount,
      totalRoles: activeEntry.totalRoles,
      undakUsukScore: activeEntry.undakUsukScore,
      lemesCount: activeEntry.lemesCount,
      totalTurns: activeEntry.totalTurns,
      isDutaTatakrama: activeEntry.id === dutaWinnerId,
      dateText: new Date(activeEntry.playedAt).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    };
  }, [activeEntry, dutaWinnerId]);

  const previewUrl = useMemo(() => {
    if (!certificateParams || certificateParams.missionScore <= 60) return '';
    if (typeof document === 'undefined') return '';
    return renderCertificateDataUrl(certificateParams);
  }, [certificateParams]);

  if (!isOpen) return null;

  const isEligible = Boolean(activeEntry && activeEntry.missionScore > 60);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assessment-modal-title"
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl bg-[#1D140E] border border-[#D9A956]/35 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#D9A956]/20">
          <div className="flex items-center gap-3">
            <ClipboardCheck className="w-5 h-5 text-[#D9A956]" />
            <h2 id="assessment-modal-title" className="font-display text-xl font-semibold text-[#F5ECD8]">
              Menu Asesmen & Sertifikat
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#140E0A] border border-[#D9A956]/20">
              <button
                type="button"
                onClick={() => setActiveTab('asesmen')}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'asesmen'
                    ? 'bg-[#D9A956] text-[#140E0A]'
                    : 'text-[#B6A68E] hover:text-[#F5ECD8]'
                }`}
              >
                Asesmen Hasil
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('sertifikat')}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'sertifikat'
                    ? 'bg-[#D9A956] text-[#140E0A]'
                    : 'text-[#B6A68E] hover:text-[#F5ECD8]'
                }`}
              >
                Sertifikat
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#B6A68E] hover:text-[#F5ECD8] hover:bg-white/5 transition-colors"
              aria-label="Tutup menu asesmen dan sertifikat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto warm-scrollbar p-6 space-y-6">
          {!activeEntry ? (
            <div className="rounded-xl bg-[#140E0A] border border-[#D9A956]/20 p-8 text-center space-y-3">
              <Award className="w-10 h-10 text-[#D9A956] mx-auto opacity-85" />
              <h3 className="font-display text-xl font-semibold text-[#F5ECD8]">
                Belum Ada Hasil Misi Selesai
              </h3>
              <p className="text-sm text-[#B6A68E] max-w-lg mx-auto leading-relaxed">
                Selesaikan wawancara dan tebak ke-5 Narasumber Misterius (masing-masing 20 poin, total maksimal 100 poin). Kelompok atau pemain yang meraih skor lebih dari 60 dapat mengunduh sertifikat di menu ini.
              </p>
            </div>
          ) : (
            <>
              {/* Group / Player Selector if multiple sessions recorded */}
              {leaderboard.length > 1 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#D9A956]/15">
                  <label htmlFor="assessment-entry-select" className="text-xs font-semibold text-[#B6A68E]">
                    Pilih Kelompok / Pemain:
                  </label>
                  <select
                    id="assessment-entry-select"
                    value={activeEntry.id}
                    onChange={(e) => setChosenId(e.target.value)}
                    className="min-h-[40px] px-3 py-2 rounded-lg bg-[#140E0A] border border-[#D9A956]/25 text-sm text-[#F5ECD8] focus:outline-none focus:border-[#D9A956]"
                  >
                    {leaderboard.map((entry) => (
                      <option key={entry.id} value={entry.id}>
                        {entry.teamName} — Skor Peran {entry.missionScore}/100 ({entry.correctCount}/5 benar)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {activeTab === 'asesmen' ? (
                <div className="space-y-6">
                  {/* Top Assessment KPIs */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-4 rounded-lg bg-[#140E0A] border border-[#D9A956]/20">
                      <div className="text-xs text-[#B6A68E]">Skor Peran Rahasia</div>
                      <div className="font-mono-tabular text-2xl font-bold text-[#D9A956] mt-1">
                        {activeEntry.missionScore} / 100
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-[#140E0A] border border-[#D9A956]/20">
                      <div className="text-xs text-[#B6A68E]">Narasumber Benar</div>
                      <div className="font-mono-tabular text-2xl font-bold text-[#F5ECD8] mt-1">
                        {activeEntry.correctCount} / {activeEntry.totalRoles}
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-[#140E0A] border border-[#D9A956]/20">
                      <div className="text-xs text-[#B6A68E]">Poin Undak Usuk</div>
                      <div className="font-mono-tabular text-2xl font-bold text-emerald-400 mt-1">
                        {activeEntry.undakUsukScore}
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-[#140E0A] border border-[#D9A956]/20">
                      <div className="text-xs text-[#B6A68E]">Syarat Sertifikat (&gt; 60)</div>
                      <div
                        className={`text-sm font-semibold mt-2 flex items-center gap-1.5 ${
                          isEligible ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isEligible ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>Memenuhi</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-4 h-4 shrink-0" />
                            <span>Belum Memenuhi</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 5 Secret Roles Assessment Table */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-[#D9A956]">
                      Asesmen 5 Peran Rahasia (20 Poin / Jawaban Benar)
                    </h3>
                    <div className="overflow-x-auto rounded-lg border border-[#D9A956]/20">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-[#261B14] text-[#B6A68E] text-xs border-b border-[#D9A956]/20">
                            <th className="py-2.5 px-4 font-medium">No</th>
                            <th className="py-2.5 px-4 font-medium">Narasumber Asli</th>
                            <th className="py-2.5 px-4 font-medium">Status Tebakan</th>
                            <th className="py-2.5 px-4 font-medium">Penutup Hormat</th>
                            <th className="py-2.5 px-4 text-right font-medium">Skor Peran</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#D9A956]/10 bg-[#140E0A]">
                          {activeEntry.rounds.map((round) => (
                            <tr key={round.roundNumber}>
                              <td className="py-3 px-4 font-mono-tabular text-xs text-[#D9A956] font-bold">
                                0{round.roundNumber}
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-semibold text-[#F5ECD8]">{round.role.title}</div>
                                <div className="text-xs text-[#B6A68E]">{round.role.personaName}</div>
                              </td>
                              <td className="py-3 px-4">
                                {round.isCorrectGuess ? (
                                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Tepat
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                                    <XCircle className="w-3.5 h-3.5" />
                                    Kurang Tepat
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-xs text-[#B6A68E]">
                                {round.hasPoliteClosing ? 'Santun (+5 Basa)' : 'Perlu ditingkatkan'}
                              </td>
                              <td className="py-3 px-4 text-right font-mono-tabular font-bold text-[#F5ECD8]">
                                +{round.rolePoints}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Quick Switch to Certificate Tab if eligible */}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setActiveTab('sertifikat')}
                      className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#D9A956] hover:bg-[#E4B86B] text-[#140E0A] font-semibold text-sm transition-colors inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Award className="w-4 h-4" />
                      <span>Lihat Status & Unduh Sertifikat</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {isEligible && certificateParams && previewUrl ? (
                    <>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-emerald-950/35 border border-emerald-500/35">
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-semibold text-[#F5ECD8]">
                              Sertifikat Terbuka ({activeEntry.missionScore}/100 Poin)
                            </p>
                            <p className="text-xs text-[#B6A68E]">
                              {activeEntry.teamName} memenuhi syarat skor &gt; 60 dan berhak mengunduh sertifikat resmi.
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => downloadCertificatePng(certificateParams)}
                          className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#D9A956] hover:bg-[#E4B86B] text-[#140E0A] font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                          <span>Download Sertifikat (PNG)</span>
                        </button>
                      </div>

                      <div className="rounded-xl overflow-hidden border border-[#D9A956]/30 bg-[#140E0A]">
                        <img
                          src={previewUrl}
                          alt={`Pratinjau sertifikat untuk ${activeEntry.teamName}`}
                          className="w-full h-auto block"
                        />
                      </div>
                    </>
                  ) : (
                    <div className="rounded-xl bg-[#140E0A] border border-rose-500/30 p-8 text-center space-y-3">
                      <Lock className="w-10 h-10 text-rose-400 mx-auto" />
                      <h3 className="font-display text-xl font-semibold text-[#F5ECD8]">
                        Sertifikat Belum Terbuka
                      </h3>
                      <p className="text-sm text-[#B6A68E] max-w-md mx-auto leading-relaxed">
                        Skor peran rahasia <span className="text-[#F5ECD8] font-semibold">{activeEntry.teamName}</span> saat ini adalah{' '}
                        <span className="font-mono-tabular font-bold text-[#D9A956]">{activeEntry.missionScore}/100</span>. Diperlukan skor{' '}
                        <span className="text-[#F5ECD8] font-semibold">lebih dari 60</span> (minimal 4 dari 5 narasumber benar = 80 poin) untuk mengunduh sertifikat.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
