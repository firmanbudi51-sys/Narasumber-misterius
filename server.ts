import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { INITIAL_CHAT_CHOICES, ROLE_CARDS, shuffleStringList } from './src/data/roles.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY belum tersedia di lingkungan server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface HistoryItem {
  sender: 'student' | 'informant';
  text: string;
}

interface JudgeResult {
  register_status: 'lemes_tepat' | 'loma_kurang_sesuai' | 'netral';
  is_relevant: boolean;
  has_closing_politeness: boolean;
  is_twist_followup_valid: boolean;
  matched_fact_index: number;
  correction_note: string;
}

interface InformantResult {
  reply: string;
  mood_delta: number;
  mood_label: string;
  next_choices: string[];
}

function extractApiError(error: unknown): { status: number; message: string } {
  if (error instanceof Error) {
    const msg = error.message || 'Terjadi kesalahan pada server.';
    if (msg.includes('GEMINI_API_KEY')) {
      return {
        status: 503,
        message: 'Kunci API Gemini belum diatur di panel Settings > Secrets.',
      };
    }
    if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
      return {
        status: 400,
        message: 'API key Gemini tidak valid atau tidak memiliki izin. Periksa panel Settings > Secrets.',
      };
    }
    if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
      return {
        status: 429,
        message: 'Batas kuota Gemini tercapai sementara. Coba kirim ulang beberapa detik lagi.',
      };
    }
    return { status: 500, message: msg };
  }
  return { status: 500, message: 'Gagal memproses permintaan ke server AI.' };
}

app.post('/api/interview/turn', async (req, res) => {
  try {
    const {
      roleId,
      question,
      history = [],
      trustLevel = 55,
      isTwistActive = false,
      twistBonusAwarded = false,
      previousQuestions = [],
    } = req.body as {
      roleId?: string;
      question?: string;
      history?: HistoryItem[];
      trustLevel?: number;
      isTwistActive?: boolean;
      twistBonusAwarded?: boolean;
      previousQuestions?: string[];
    };

    if (!roleId || !question || typeof question !== 'string' || question.trim().length < 2) {
      res.status(400).json({ error: 'Pertanyaan wawancara tidak boleh kosong.' });
      return;
    }

    const roleCard = ROLE_CARDS.find((r) => r.id === roleId);
    if (!roleCard) {
      res.status(404).json({ error: 'Kartu peran narasumber tidak ditemukan.' });
      return;
    }

    const ai = getGeminiClient();
    const cleanedQuestion = question.trim();
    const recentHistoryText = history
      .slice(-8)
      .map((item) => `${item.sender === 'student' ? 'Siswa' : 'Narasumber'}: ${item.text}`)
      .join('\n');

    // Combined structured turn with strictly separated Juri Bahasa & Narasumber Misterius roles
    const turnSystemInstruction = `Anjeun ngajalankeun dua peran anu dipisahkeun sacara tegas dina kaulinan wawancara "Misi Narasumber Misterius" pikeun murid SMA kelas 11:

=== PERAN 1: JURI BASA SUNDA (evaluation) ===
Peunteun kalimah patarosan murid sacara objektif, adil, jeung konsisten:
1. register_status:
   - "lemes_tepat": Ngagunakeun basa Sunda lemes/hormat anu merenah ka narasumber (contona: punten, mangga, badé tumaros/naros, dupi Bapa/Ibu, uninga, damel, rorompok, sapopoé, hatur nuhun).
   - "loma_kurang_sesuai": Maké basa loma atawa kasar anu teu merenah ka narasumber sepuh/dihormat (contona: manéh, sia, aing, nyaho, nanya, dahar, imah, gawé kasar, naon sih, kudu).
   - "netral": Campuran basa Indonésia-Sunda nétral, pondok teuing tanpa penanda hormat/kasar, atawa can katingali undak usuk lemesna.
2. is_relevant: true lamun patarosan relevan pikeun ngagali kahirupan/padamelan/fakta narasumber sarta henteu sarua persis jeung patarosan saméméhna.
3. has_closing_politeness: true lamun aya ungkapan sopan/panutup santun dina kalimahna (contona: hatur nuhun, nuhun, mangga, punten, hapunten, mugia).
4. is_twist_followup_valid: lamun Mode Tantangan Kilat aktif, pariksa naha patarosan ieu bener mangrupa klarifikasi/follow-up tina jawaban narasumber saméméhna sarta henteu ngulang patarosan lila. Lamun Mode Tantangan Kilat teu aktif, eusian false.
5. matched_fact_index: pilih 0, 1, atawa 2 lamun patarosan nyabak salah sahiji tina 3 fakta konci narasumber; lamun tacan nyabak fakta konci, eusian -1.
6. correction_note: Tulis MAKSIMAL 1 kalimah pondok dina basa Indonésia/Sunda pikeun saran perbaikan kecap undak usuk (contona: "Ganti kecap 'nyaho' jadi 'uninga' jeung 'nanya' jadi 'naros' sangkan leuwih lemes." atawa upami tos saé: "Pamakéan basa lemes jeung tatakrama naros geus merenah.").

=== PERAN 2: NARASUMBER MISTERIUS (informant) ===
Anjeun merankeun tokoh "${roleCard.personaName}" ti "${roleCard.region}" anu identitas aslina nyaéta "${roleCard.title}".
ATURAN ANTI-BOCOR (WAJIB DIPATUHI):
${roleCard.antiLeakRules}

Fakta kahirupan anjeun:
- ${roleCard.facts[0]}
- ${roleCard.facts[1]}
- ${roleCard.facts[2]}

Petunjuk halus anu meunang dibagikeun saeutik-saeutik:
- ${roleCard.subtleClues.join('\n- ')}

Aturan Ngawaler Langsung:
1. reply: Jawab langsung sacara singget tur natural dina basa Sunda (2–3 kalimah) salaku ${roleCard.personaName} anu ngawaler langsung patarosan murid ayeuna. Saluyukeun nada ramah dumasar kana evaluation.register_status:
   - "lemes_tepat": ngarasa diapresiasi, ramah, muka diri, jeung méré pituduh halus ngeunaan fakta kahirupan anjeun.
   - "loma_kurang_sesuai": nada rada kaget/kasinggung sacara halus, ngingetan kalayan bijak sangkan maké basa lemes, jeung nahan informasi penting.
   - "netral": ngawaler sopan tapi singget jeung teu acan muka pituduh jero.
2. mood_delta: integer antara -18 nepi ka +18 (tingkat kapercayaan ayeuna: ${trustLevel}/100).
3. mood_label: 1–2 kecap sikap tokoh (misal: "Antusias", "Ramah", "Hati-hati", "Kasinggung Halus").
4. next_choices: tepat 3 pilihan patarosan lanjutan dina basa Sunda pikeun giliran saterusna dumasar kana waleran anjeun (ulah nyebatkeun ngaran profesi sacara langsung):
   - Pilihan 1: Patarosan lanjutan/klarifikasi dina basa Sunda lemes anu sopan tur aya panutup santun.
   - Pilihan 2: Patarosan nétral campuran basa Indonésia-Sunda anu pondok.
   - Pilihan 3: Patarosan basa loma/kasar anu kirang merenah ka sepuh (contona maké manéh, nyaho, nanya, imah).`;

    const turnPrompt = `Data Konteks:
- Peran Narasumber (rahasia keur murid): ${roleCard.title}
- 3 Fakta Konci:
  [0] ${roleCard.facts[0]}
  [1] ${roleCard.facts[1]}
  [2] ${roleCard.facts[2]}
- Mode Tantangan Kilat Aktif: ${isTwistActive ? 'YA (sisa waktu <= 60 detik; fokuskeun pilihan 1 kana follow-up jawaban ayeuna)' : 'TIDAK'}
- Daftar pertanyaan sebelumnya: ${JSON.stringify(previousQuestions)}
- Riwayat obrolan terakhir:
${recentHistoryText || '(Nembé dimimitian)'}

Pertanyaan murid ayeuna:
"${cleanedQuestion}"`;

    const turnInteraction = await ai.interactions.create({
      model: 'gemini-3.5-flash-lite',
      system_instruction: turnSystemInstruction,
      input: turnPrompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            evaluation: {
              type: 'object',
              properties: {
                register_status: {
                  type: 'string',
                  enum: ['lemes_tepat', 'loma_kurang_sesuai', 'netral'],
                },
                is_relevant: { type: 'boolean' },
                has_closing_politeness: { type: 'boolean' },
                is_twist_followup_valid: { type: 'boolean' },
                matched_fact_index: { type: 'integer' },
                correction_note: { type: 'string' },
              },
              required: [
                'register_status',
                'is_relevant',
                'has_closing_politeness',
                'is_twist_followup_valid',
                'matched_fact_index',
                'correction_note',
              ],
            },
            informant: {
              type: 'object',
              properties: {
                reply: { type: 'string' },
                mood_delta: { type: 'integer' },
                mood_label: { type: 'string' },
                next_choices: {
                  type: 'array',
                  items: { type: 'string' },
                },
              },
              required: ['reply', 'mood_delta', 'mood_label', 'next_choices'],
            },
          },
          required: ['evaluation', 'informant'],
        },
      },
    });

    const rawTurnText = turnInteraction.output_text?.trim();
    if (!rawTurnText) {
      throw new Error('Narasumber tidak mengembalikan jawaban.');
    }

    const parsedTurn = JSON.parse(rawTurnText) as {
      evaluation: JudgeResult;
      informant: InformantResult;
    };
    const { evaluation, informant } = parsedTurn;

    // Deterministic score calculation (prevents double-counting)
    const registerPoints =
      evaluation.register_status === 'lemes_tepat'
        ? 10
        : evaluation.register_status === 'loma_kurang_sesuai'
          ? -10
          : 0;
    const relevancePoints = evaluation.is_relevant ? 10 : 0;
    const politenessPoints = evaluation.has_closing_politeness ? 5 : 0;
    const twistBonusGranted =
      Boolean(isTwistActive) && !Boolean(twistBonusAwarded) && evaluation.is_twist_followup_valid;
    const twistBonusPoints = twistBonusGranted ? 15 : 0;

    const score_delta = registerPoints + relevancePoints + politenessPoints + twistBonusPoints;

    const sanitizedChoices = Array.isArray(informant.next_choices)
      ? informant.next_choices
          .map((c) => (typeof c === 'string' ? c.trim() : ''))
          .filter(Boolean)
          .slice(0, 3)
      : [];

    const finalChoices = shuffleStringList(
      sanitizedChoices.length === 3 ? sanitizedChoices : INITIAL_CHAT_CHOICES
    );

    res.json({
      evaluation,
      score_delta,
      breakdown: {
        registerPoints,
        relevancePoints,
        politenessPoints,
        twistBonusPoints,
      },
      twistBonusGranted,
      informant: {
        reply: informant.reply,
        mood_delta: informant.mood_delta,
        mood_label: informant.mood_label,
      },
      next_choices: finalChoices,
    });
  } catch (error) {
    const { status, message } = extractApiError(error);
    res.status(status).json({ error: message });
  }
});

app.post('/api/interview/guess', async (req, res) => {
  try {
    const { roleId, guessedRoleId, closingStatement } = req.body as {
      roleId?: string;
      guessedRoleId?: string;
      closingStatement?: string;
    };

    const actualRole = ROLE_CARDS.find((r) => r.id === roleId);
    if (!actualRole) {
      res.status(404).json({ error: 'Kartu peran narasumber tidak ditemukan.' });
      return;
    }

    if (!guessedRoleId) {
      res.status(400).json({ error: 'Pilih salah satu profesi narasumber terlebih dahulu.' });
      return;
    }

    const ai = getGeminiClient();
    const cleanedClosing = (closingStatement || '').trim();

    let hasPoliteClosing = false;
    let feedbackNote = 'Kalimat penutup belum menyertakan ungkapan hormat basa Sunda.';

    if (cleanedClosing.length >= 4) {
      const closingJudge = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        system_instruction:
          'Anjeun Juri Tatakrama Basa Sunda. Pariksa naha kalimah panutup wawancara ti murid ngandung basa Sunda hormat/santun (contona: hatur nuhun, hapunten, mangga, mugia, wilujeng, Bapa/Ibu). Balikeun JSON.',
        input: `Kalimah panutup murid: "${cleanedClosing}"`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              has_polite_closing: { type: 'boolean' },
              feedback_note: { type: 'string' },
            },
            required: ['has_polite_closing', 'feedback_note'],
          },
        },
      });

      const parsed = JSON.parse(closingJudge.output_text?.trim() || '{}') as {
        has_polite_closing?: boolean;
        feedback_note?: string;
      };
      hasPoliteClosing = Boolean(parsed.has_polite_closing);
      if (parsed.feedback_note) {
        feedbackNote = parsed.feedback_note;
      }
    }

    const isCorrectGuess = guessedRoleId === actualRole.id;
    const rolePoints = isCorrectGuess ? 20 : 0;
    const politenessBonus = hasPoliteClosing ? 5 : 0;

    res.json({
      isCorrectGuess,
      hasPoliteClosing,
      rolePoints,
      politenessBonus,
      guessScoreDelta: rolePoints,
      feedbackNote,
      revealedRole: actualRole,
    });
  } catch (error) {
    const { status, message } = extractApiError(error);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
