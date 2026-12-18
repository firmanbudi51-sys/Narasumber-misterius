import {
  Award,
  BookOpen,
  ClipboardCheck,
  Lock,
  Play,
  RotateCcw,
  Trophy,
  User,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ARTWORK_PATHS } from '../data/roles';
import type { LeaderboardEntry, PlayMode } from '../types/game';
import { ResilientImage } from './ResilientImage';

interface TitleScreenProps {
  teamName: string;
  onTeamNameChange: (name: string) => void;
  playMode: PlayMode;
  onPlayModeChange: (mode: PlayMode) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenCheatSheet: () => void;
  onOpenAssessment: (tab: 'asesmen' | 'sertifikat') => void;
  onResetHome: () => void;
  onStartGame: () => void;
  leaderboard: LeaderboardEntry[];
  onClearLeaderboard: () => void;
}

export function TitleScreen({
  teamName,
  onTeamNameChange,
  playMode,
  onPlayModeChange,
  isMuted,
  onToggleMute,
  onOpenCheatSheet,
  onOpenAssessment,
  onResetHome,
  onStartGame,
  leaderboard,
  onClearLeaderboard,
}: TitleScreenProps) {

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-[#140E0A]">
      {/* Atmospheric Backdrop with Measured Scrim */}
      <div className="absolute inset-0 pointer-events-none select-none">
        <ResilientImage
          src={ARTWORK_PATHS.titleBackdrop}
          alt="Pendopo tradisional Sunda bernuansa kayu dan emas"
          className="w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#140E0A] via-[#140E0A]/85 to-[#140E0A]/65" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#140E0A] via-transparent to-[#140E0A]/65" />
      </div>

      {/* Top Bar: Left Menus (Panduan & Asesmen/Sertifikat) + Right Team Input & Reset Button */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-6 md:px-12 pt-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenCheatSheet}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-[#241A13]/90 border border-[#D9A956]/25 text-xs font-semibold text-[#F5ECD8] hover:border-[#D9A956]/60 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#D9A956]" />
            <span>Panduan Basa</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenAssessment('asesmen')}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-[#241A13]/90 border border-[#D9A956]/25 text-xs font-semibold text-[#F5ECD8] hover:border-[#D9A956]/60 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4 text-[#D9A956]" />
            <span>Asesmen & Sertifikat</span>
          </button>
        </div>

        {/* Kanan Atas Home: Input Nama Kelompok + Tombol Reset + Suara */}
        <div className="flex flex-wrap items-center gap-2.5 ml-auto">
          <div className="flex items-center gap-2">
            <label htmlFor="home-team-name-input" className="text-xs font-semibold text-[#B6A68E] whitespace-nowrap hidden sm:inline">
              {playMode === 'kelompok' ? 'Nama Kelompok:' : 'Nama Pemain:'}
            </label>
            <input
              id="home-team-name-input"
              type="text"
              maxLength={40}
              value={teamName}
              onChange={(e) => onTeamNameChange(e.target.value)}
              placeholder={playMode === 'kelompok' ? 'Nama Kelompok...' : 'Nama Pemain...'}
              className="w-48 sm:w-56 min-h-[40px] px-3.5 py-2 rounded-lg bg-[#1F1610]/95 border border-[#D9A956]/35 text-xs sm:text-sm text-[#F5ECD8] placeholder-[#B6A68E]/60 focus:outline-none focus:border-[#D9A956]"
            />
          </div>

          <button
            type="button"
            onClick={onResetHome}
            className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#241A13]/90 border border-[#D9A956]/30 text-xs font-semibold text-[#F5ECD8] hover:border-[#D9A956] hover:text-[#D9A956] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            title="Reset pengaturan dan sesi home"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#D9A956]" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="min-h-[40px] min-w-[40px] px-3 py-2 rounded-lg bg-[#241A13]/90 border border-[#D9A956]/25 text-[#F5ECD8] hover:border-[#D9A956]/60 transition-colors inline-flex items-center justify-center cursor-pointer"
            aria-label={isMuted ? 'Aktifkan suara' : 'Bisukan suara'}
            title={isMuted ? 'Aktifkan suara' : 'Bisukan suara'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-[#B6A68E]" /> : <Volume2 className="w-4 h-4 text-[#D9A956]" />}
          </button>
        </div>
      </div>

      {/* Main Content Stage */}
      <main className="relative z-10 max-w-6xl w-full mx-auto px-6 md:px-12 py-8 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-10 items-center">
        {/* Left: Title Lockup & Mission Brief */}
        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
              <circle cx="32" cy="32" r="29" fill="#1F1610" stroke="#D9A956" strokeWidth="1.5" />
              <circle cx="32" cy="32" r="24" fill="none" stroke="#D9A956" strokeOpacity="0.3" strokeWidth="1" />
              <path
                d="M32 13 C38 21, 41 29, 36 39 C34 43, 33 47, 32 51 C31 47, 28 43, 26 39 C23 32, 27 24, 32 13 Z"
                fill="#D9A956"
              />
              <circle cx="32" cy="27" r="2.5" fill="#140E0A" />
              <path d="M22 46 L42 46" stroke="#D9A956" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <div>
              <p className="text-sm font-medium text-[#D9A956]">
                Hot Seat Undak Usuk · Bahasa Sunda SMA Kelas 11
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#F5ECD8] leading-tight text-balance">
                Misi Narasumber Misterius
              </h1>
            </div>
          </div>

          <p className="text-base text-[#DDD0BA] leading-relaxed max-w-xl">
            Setiap kelompok maupun solo wajib mewawancarai dan menebak{' '}
            <span className="text-[#F5ECD8] font-semibold">5 Narasumber Misterius</span> dari Tatar Sunda. Setiap tebakan peran rahasia yang tepat bernilai{' '}
            <span className="text-[#D9A956] font-semibold">20 poin</span> (total maksimal{' '}
            <span className="text-[#D9A956] font-semibold">100 poin</span>). Raih skor lebih dari{' '}
            <span className="text-emerald-300 font-semibold">60 poin</span> untuk mengunduh sertifikat resmi.
          </p>

          {/* Compact 5-Role & Certificate Rules Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 max-w-xl">
            <div className="p-3 rounded-lg bg-[#1F1610]/90 border border-[#D9A956]/20">
              <div className="font-mono-tabular text-lg font-bold text-[#F5ECD8]">5 Tokoh</div>
              <div className="text-xs text-[#B6A68E] mt-0.5">Wajib dijawab semua</div>
            </div>
            <div className="p-3 rounded-lg bg-[#1F1610]/90 border border-[#D9A956]/20">
              <div className="font-mono-tabular text-lg font-bold text-emerald-400">+20</div>
              <div className="text-xs text-[#B6A68E] mt-0.5">Tiap peran benar</div>
            </div>
            <div className="p-3 rounded-lg bg-[#1F1610]/90 border border-[#D9A956]/20">
              <div className="font-mono-tabular text-lg font-bold text-[#D9A956]">100</div>
              <div className="text-xs text-[#B6A68E] mt-0.5">Total skor maksimal</div>
            </div>
            <div className="p-3 rounded-lg bg-[#1F1610]/90 border border-[#D9A956]/20">
              <div className="font-mono-tabular text-lg font-bold text-[#D9A956]">&gt; 60</div>
              <div className="text-xs text-[#B6A68E] mt-0.5">Unduh sertifikat</div>
            </div>
          </div>

          {/* Session Leaderboard Preview */}
          {leaderboard.length > 0 && (
            <div className="pt-2 max-w-xl">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#D9A956]">
                  <Trophy className="w-4 h-4" />
                  <span>Papan Skor Sesi ({leaderboard.length} Peserta)</span>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onOpenAssessment('sertifikat')}
                    className="text-xs text-[#D9A956] hover:text-[#E8C17A] underline underline-offset-4 cursor-pointer"
                  >
                    Buka sertifikat
                  </button>
                  <button
                    type="button"
                    onClick={onClearLeaderboard}
                    className="text-xs text-[#B6A68E] hover:text-[#F5ECD8] underline underline-offset-4 cursor-pointer"
                  >
                    Hapus riwayat
                  </button>
                </div>
              </div>
              <div className="rounded-lg bg-[#1F1610]/85 border border-[#D9A956]/20 divide-y divide-[#D9A956]/10">
                {leaderboard.slice(0, 3).map((entry, idx) => (
                  <div key={entry.id} className="flex items-center justify-between px-4 py-2 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono-tabular text-[#D9A956] font-bold">#{idx + 1}</span>
                      <span className="font-medium text-[#F5ECD8] truncate">{entry.teamName}</span>
                      <span className="text-[#B6A68E] hidden sm:inline">
                        · {entry.correctCount}/5 benar
                      </span>
                      {entry.missionScore > 60 && (
                        <Award className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-label="Lulus Sertifikat" />
                      )}
                    </div>
                    <span className="font-mono-tabular font-bold text-[#F5ECD8] shrink-0">
                      {entry.missionScore}/100
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right: Lobby & Briefing Configuration */}
        <section className="rounded-xl bg-[#1F1610]/95 border border-[#D9A956]/30 p-6 sm:p-7 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-[#D9A956]/15 pb-4">
            <h2 className="font-display text-xl font-semibold text-[#F5ECD8]">
              Persiapan Misi 5 Narasumber
            </h2>
            <span className="font-mono-tabular text-xs font-semibold text-[#D9A956]">
              5 × 20 = 100 Poin
            </span>
          </div>

          {/* Mode Bermain */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#B6A68E]">
              Mode Bermain
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#140E0A] border border-[#D9A956]/15">
              <button
                type="button"
                onClick={() => onPlayModeChange('kelompok')}
                className={`min-h-[40px] px-3 py-2 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                  playMode === 'kelompok'
                    ? 'bg-[#D9A956] text-[#140E0A] font-semibold'
                    : 'text-[#B6A68E] hover:text-[#F5ECD8]'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Kelompok</span>
              </button>
              <button
                type="button"
                onClick={() => onPlayModeChange('solo')}
                className={`min-h-[40px] px-3 py-2 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                  playMode === 'solo'
                    ? 'bg-[#D9A956] text-[#140E0A] font-semibold'
                    : 'text-[#B6A68E] hover:text-[#F5ECD8]'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Solo</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-[#140E0A] border border-[#D9A956]/15 text-xs text-[#B6A68E]">
            <Lock className="w-3.5 h-3.5 text-[#D9A956] shrink-0" />
            <span>Ke-5 kartu peran diacak dan dijawab berurutan oleh kelompok atau solo.</span>
          </div>

          <button
            type="button"
            onClick={onStartGame}
            className="w-full min-h-[48px] px-6 py-3 rounded-lg bg-[#D9A956] hover:bg-[#E4B86B] text-[#140E0A] font-semibold text-base transition-colors flex items-center justify-center gap-2.5 shadow-lg cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Mulai Misi (5 Narasumber)</span>
          </button>
        </section>
      </main>

      {/* Single Flat Control-Hint Line */}
      <footer className="relative z-10 px-6 md:px-12 pb-5 text-center text-xs text-[#B6A68E]/80">
        <span>Enter Kirim Pertanyaan</span>
        <span className="mx-2" aria-hidden="true">·</span>
        <span>P Jeda Timer</span>
        <span className="mx-2" aria-hidden="true">·</span>
        <span>M Suara</span>
        <span className="mx-2" aria-hidden="true">·</span>
        <span>5 Peran × 20 Poin = 100</span>
      </footer>
    </div>
  );
}
