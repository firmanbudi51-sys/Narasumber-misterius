import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import type { CompletedRoundRecord } from '../types/game';
import { ResilientImage } from './ResilientImage';

interface RoundRevealScreenProps {
  roundRecord: CompletedRoundRecord;
  totalRounds: number;
  cumulativeMissionScore: number;
  cumulativeUndakUsukScore: number;
  onContinue: () => void;
}

export function RoundRevealScreen({
  roundRecord,
  totalRounds,
  cumulativeMissionScore,
  cumulativeUndakUsukScore,
  onContinue,
}: RoundRevealScreenProps) {
  const isFinalRound = roundRecord.roundNumber >= totalRounds;

  return (
    <div className="min-h-screen w-full bg-[#140E0A] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-3xl rounded-xl bg-[#1F1610] border border-[#D9A956]/35 p-6 sm:p-8 shadow-2xl space-y-6 animate-turn-in">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A956]/20 pb-4">
          <div>
            <p className="text-xs font-semibold text-[#D9A956]">
              Hasil Narasumber {roundRecord.roundNumber} dari {totalRounds}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F5ECD8] mt-0.5">
              {roundRecord.role.title}
            </h1>
          </div>

          <div className="text-right">
            <div className="text-xs text-[#B6A68E]">Skor Peran Rahasia</div>
            <div className="font-mono-tabular text-2xl font-bold text-[#D9A956]">
              {cumulativeMissionScore} / 100
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-6 items-start">
          <div className="rounded-xl overflow-hidden border border-[#D9A956]/30 bg-[#140E0A] aspect-square">
            <ResilientImage
              src={roundRecord.role.portraitUrl}
              alt={`${roundRecord.role.title} - ${roundRecord.role.personaName}`}
              className="w-full h-full object-cover"
              fallbackLabel={roundRecord.role.title}
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-[#140E0A] border border-[#D9A956]/20">
              {roundRecord.isCorrectGuess ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-semibold text-[#F5ECD8]">
                    {roundRecord.isCorrectGuess
                      ? 'Tebakan Peran Benar!'
                      : 'Tebakan Peran Belum Tepat'}
                  </span>
                  <span
                    className={`font-mono-tabular text-sm font-bold ${
                      roundRecord.isCorrectGuess ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    +{roundRecord.rolePoints} Poin
                  </span>
                </div>
                <p className="text-xs text-[#B6A68E]">{roundRecord.feedbackNote}</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#D9A956]">
                {roundRecord.role.personaName} · {roundRecord.role.region}
              </p>
              <ul className="space-y-1.5 text-sm text-[#DDD0BA]">
                {roundRecord.role.facts.map((fact, idx) => (
                  <li key={fact} className="flex items-start gap-2">
                    <span className="font-mono-tabular text-xs font-bold text-[#D9A956] mt-0.5">
                      0{idx + 1}.
                    </span>
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="text-xs text-[#B6A68E] pt-1">
              Total Poin Undak Usuk terkumpul:{' '}
              <span className="font-mono-tabular font-semibold text-[#F5ECD8]">
                {cumulativeUndakUsukScore} poin
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="w-full min-h-[48px] px-6 py-3 rounded-lg bg-[#D9A956] hover:bg-[#E4B86B] text-[#140E0A] font-semibold text-base transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>
            {isFinalRound
              ? 'Lihat Asesmen Akhir & Sertifikat'
              : `Lanjut ke Narasumber ${roundRecord.roundNumber + 1} / ${totalRounds}`}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
