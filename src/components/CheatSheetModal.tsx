import { X, BookOpen, ArrowRight } from 'lucide-react';
import { CHEAT_SHEET_PHRASES, KOSAKATA_PAIRS } from '../data/roles';

interface CheatSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertPhrase?: (phrase: string) => void;
}

export function CheatSheetModal({ isOpen, onClose, onInsertPhrase }: CheatSheetModalProps) {
  if (!isOpen) return null;

  const openers = CHEAT_SHEET_PHRASES.filter((p) => p.category === 'pembuka');
  const closers = CHEAT_SHEET_PHRASES.filter((p) => p.category === 'penutup');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cheatsheet-title"
    >
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-xl bg-[#1D140E] border border-[#D9A956]/30 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D9A956]/20">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-[#D9A956]" />
            <h2 id="cheatsheet-title" className="font-display text-xl font-semibold text-[#F5ECD8]">
              Panduan Undak Usuk Basa Sunda
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#B6A68E] hover:text-[#F5ECD8] hover:bg-white/5 transition-colors focus-visible:outline-2 focus-visible:outline-[#D9A956]"
            aria-label="Tutup panduan"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto warm-scrollbar p-6 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-[#D9A956] mb-3">
                Frasa Pembuka Santun
              </h3>
              <div className="space-y-2.5">
                {openers.map((item) => (
                  <div
                    key={item.sunda}
                    className="p-3 rounded-lg bg-[#261B14] border border-[#D9A956]/15 flex flex-col gap-1.5"
                  >
                    <p className="text-sm font-medium text-[#F5ECD8] leading-snug">
                      "{item.sunda}"
                    </p>
                    <p className="text-xs text-[#B6A68E]">{item.indo}</p>
                    {onInsertPhrase && (
                      <button
                        type="button"
                        onClick={() => {
                          onInsertPhrase(item.sunda);
                          onClose();
                        }}
                        className="self-start mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9A956] hover:text-[#E8C17A] transition-colors whitespace-nowrap"
                      >
                        <span>Sisipkan ke pertanyaan</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#D9A956] mb-3">
                Frasa Penutup Hormat (+5 Poin)
              </h3>
              <div className="space-y-2.5">
                {closers.map((item) => (
                  <div
                    key={item.sunda}
                    className="p-3 rounded-lg bg-[#261B14] border border-[#D9A956]/15 flex flex-col gap-1.5"
                  >
                    <p className="text-sm font-medium text-[#F5ECD8] leading-snug">
                      "{item.sunda}"
                    </p>
                    <p className="text-xs text-[#B6A68E]">{item.indo}</p>
                    {onInsertPhrase && (
                      <button
                        type="button"
                        onClick={() => {
                          onInsertPhrase(item.sunda);
                          onClose();
                        }}
                        className="self-start mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9A956] hover:text-[#E8C17A] transition-colors whitespace-nowrap"
                      >
                        <span>Sisipkan ke pertanyaan</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-[#D9A956]/15 pt-6">
            <h3 className="text-sm font-semibold text-[#D9A956] mb-3">
              Daftar Kosakata Penting (Loma ke Lemes)
            </h3>
            <div className="overflow-x-auto rounded-lg border border-[#D9A956]/20">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#261B14] text-[#B6A68E] text-xs border-b border-[#D9A956]/20">
                    <th className="py-2.5 px-4 font-medium">Basa Loma (Hindari ke Narasumber)</th>
                    <th className="py-2.5 px-4 font-medium">Lemes ka Sorangan</th>
                    <th className="py-2.5 px-4 font-medium">Lemes ka Batur (Narasumber)</th>
                    <th className="py-2.5 px-4 font-medium">Arti</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D9A956]/10">
                  {KOSAKATA_PAIRS.map((row) => (
                    <tr key={row.loma} className="hover:bg-white/[0.02]">
                      <td className="py-2.5 px-4 text-rose-300 font-medium">{row.loma}</td>
                      <td className="py-2.5 px-4 text-[#F5ECD8]">{row.lemesSorangan}</td>
                      <td className="py-2.5 px-4 text-emerald-300 font-semibold">{row.lemesBatur}</td>
                      <td className="py-2.5 px-4 text-[#B6A68E]">{row.arti}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
