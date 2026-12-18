import { useState } from 'react';
import { AlertTriangle, Check, HelpCircle, Sparkles } from 'lucide-react';
import { ROLE_CARDS } from '../data/roles';

interface GuessModalProps {
  teamName: string;
  roundNumber: number;
  totalRounds: number;
  timeExpired: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmitGuess: (guessedRoleId: string, closingStatement: string) => void;
}

export function GuessModal({
  teamName,
  roundNumber,
  totalRounds,
  timeExpired,
  isSubmitting,
  errorMessage,
  onSubmitGuess,
}: GuessModalProps) {
  const [selectedGuessId, setSelectedGuessId] = useState<string>('');
  const [closingStatement, setClosingStatement] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGuessId || isSubmitting) return;
    onSubmitGuess(selectedGuessId, closingStatement);
  };

  return (
    <div className="min-h-screen w-full bg-[#140E0A] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-2xl rounded-xl bg-[#1F1610] border border-[#D9A956]/35 p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="space-y-2 border-b border-[#D9A956]/15 pb-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#D9A956]">
            <HelpCircle className="w-4 h-4" />
            <span>
              Narasumber {roundNumber}/{totalRounds} ·{' '}
              {timeExpired ? 'Waktu Wawancara Habis (00:00)' : 'Pengajuan Tebakan Peran'}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F5ECD8]">
            Tebak Identitas Narasumber Misterius
          </h1>
          <p className="text-sm text-[#B6A68E]">
            {teamName}, pilih 1 dari 5 profesi yang tepat untuk meraih{' '}
            <span className="text-[#D9A956] font-semibold">+20 poin peran rahasia</span> (maksimal 100 poin dari 5 narasumber), lalu tuliskan kalimat penutup hormat dalam Bahasa Sunda.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-[#B6A68E]">
              1. Pilih Profesi Narasumber (5 Pilihan)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ROLE_CARDS.map((role) => {
                const selected = selectedGuessId === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedGuessId(role.id)}
                    className={`min-h-[56px] p-4 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                      selected
                        ? 'bg-[#D9A956]/20 border-[#D9A956] text-[#F5ECD8]'
                        : 'bg-[#140E0A] border-[#D9A956]/20 text-[#DDD0BA] hover:border-[#D9A956]/50'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">{role.title}</div>
                      <div className="text-xs text-[#B6A68E] mt-0.5">{role.region}</div>
                    </div>
                    {selected && <Check className="w-5 h-5 text-[#D9A956] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="closing-statement" className="block text-xs font-semibold text-[#B6A68E]">
              2. Kalimat Penutup Hormat (Basa Sunda Lemes)
            </label>
            <textarea
              id="closing-statement"
              rows={2}
              value={closingStatement}
              onChange={(e) => setClosingStatement(e.target.value)}
              placeholder="Misal: Hatur nuhun pisan kana waktos sareng waleranana, Bapa/Ibu. Hapunten bilih aya cariosan anu kirang merenah."
              className="w-full px-4 py-3 rounded-lg bg-[#140E0A] border border-[#D9A956]/25 text-sm text-[#F5ECD8] placeholder-[#B6A68E]/50 focus:outline-none focus:border-[#D9A956] resize-none"
            />
          </div>

          {errorMessage && (
            <div className="px-3.5 py-2.5 rounded-lg bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!selectedGuessId || isSubmitting}
            className="w-full min-h-[48px] px-6 py-3 rounded-lg bg-[#D9A956] hover:bg-[#E4B86B] disabled:opacity-45 disabled:cursor-not-allowed text-[#140E0A] font-semibold text-base transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>Menilai Tebakan & Penutup...</span>
              </>
            ) : (
              <span>Kirim Tebakan (+20 Poin jika Benar)</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
