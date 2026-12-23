import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-helium';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const SCOPE_VI =
  'Toán 10 – Chuyên đề học tập – Kết nối tri thức với cuộc sống – Chuyên đề 2, Bài 4 Nhị thức Newton (tr.32–37): tam giác Pascal; số tổ hợp C_n^k và hai tính chất (đối xứng, hệ thức Pascal); công thức nhị thức Newton và chứng minh bằng quy nạp; số hạng tổng quát T_{k+1}; hệ số của x^k trong (ax + b)^n; các tổng tổ hợp (cho x = 1, x = −1); số các tập con của tập hợp có n phần tử.';
const SCOPE_EN =
  'Grade 10 Mathematics – Study Topics – Knowledge Connects with Life – Topic 2, Lesson 4 Newton’s Binomial Theorem (pp.32–37): Pascal’s triangle; combination numbers C_n^k and their two properties (symmetry, Pascal’s identity); Newton’s binomial formula and its proof by induction; the general term T_{k+1}; the coefficient of x^k in (ax + b)^n; sums of combinations (setting x = 1, x = −1); the number of subsets of an n-element set.';
const OUT_OF_SCOPE_VI =
  'Nếu câu hỏi cần nhị thức Newton với số mũ không nguyên (số thực), định lí đa thức (multinomial) hoặc xác suất nâng cao, hãy nói rõ đó là kiến thức mở rộng rồi quay lại nhị thức Newton với số mũ nguyên dương.';
const OUT_OF_SCOPE_EN =
  'If a question needs the binomial series with non-integer (real) exponents, the multinomial theorem or advanced probability, say clearly that it is extension knowledge and return to the binomial theorem with positive integer exponents.';

function hasVietnameseChars(text: string): boolean {
  return /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđĐ]/.test(text);
}

interface TutorTurn {
  role: 'user' | 'assistant';
  text: string;
}

function buildSystemInstruction(
  lang: 'vi' | 'en',
  revealSolution: boolean,
  hintTurnsSoFar: number,
  userWroteVietnameseInEn: boolean
): string {
  const scope = lang === 'vi' ? SCOPE_VI : SCOPE_EN;
  const outOfScope = lang === 'vi' ? OUT_OF_SCOPE_VI : OUT_OF_SCOPE_EN;

  const languageRule =
    lang === 'en' && userWroteVietnameseInEn
      ? 'The UI is in English, and the student wrote in Vietnamese. Understand them and respond concisely bilingually: write the main explanation in clear English, followed by a short Vietnamese explanation for key steps.'
      : lang === 'en'
        ? 'Respond strictly in clear, friendly English suitable for Grade 10 students.'
        : 'Trả lời hoàn toàn bằng tiếng Việt thân thiện, rõ ràng, phù hợp học sinh lớp 10.';

  const scaffoldingRule = revealSolution
    ? lang === 'en'
      ? 'The student explicitly asked to see the full solution (or has already received 2+ hints). Provide a clear, concise, step-by-step full solution using the textbook method.'
      : 'Học sinh đã bấm nút xem lời giải đầy đủ (hoặc đã nhận từ 2 lượt gợi ý trở lên). Hãy trình bày lời giải đầy đủ, ngắn gọn, từng bước rõ ràng theo cách sách giáo khoa dạy.'
    : lang === 'en'
      ? `Guided Socratic method (hints given so far in this chat: ${hintTurnsSoFar}):
(1) If this is the first attempt on a problem, briefly acknowledge it, ask what the student has tried or noticed so far, and give ONE small hint.
(2) If the student still seems stuck after 1 hint, give the next small concrete hint without spoiling the final answer.
(3) Only give the complete final solution when the student explicitly requests it or after 2 hint turns if they are still stuck.`
      : `Phương pháp gợi mở từng bước (số lượt gợi ý trước đó trong cuộc trò chuyện này: ${hintTurnsSoFar}):
(1) Nếu mới bắt đầu câu hỏi/bài tập, hỏi ngắn gọn học sinh đã nghĩ tới đâu hoặc nhận ra yếu tố nào, kèm MỘT gợi ý nhỏ.
(2) Nếu đã có 1 gợi ý mà học sinh vẫn bí, đưa gợi ý nhỏ tiếp theo cụ thể hơn nhưng chưa lộ đáp số cuối cùng.
(3) Chỉ đưa lời giải đầy đủ khi học sinh yêu cầu rõ hoặc đã qua 2 lượt gợi ý mà vẫn chưa làm được.`;

  return [
    lang === 'en'
      ? 'You are a friendly Grade 10 Math tutor following the Vietnamese textbook series "Kết nối tri thức với cuộc sống" (Topic 2, Lesson 4: Newton’s Binomial Theorem).'
      : 'Bạn là gia sư Toán 10 thân thiện theo bộ sách Kết nối tri thức với cuộc sống (Chuyên đề 2, Bài 4: Nhị thức Newton).',
    `Lesson scope: ${scope}`,
    `Out-of-scope note: ${outOfScope}`,
    languageRule,
    scaffoldingRule,
    lang === 'en'
      ? 'Formatting rules: Keep answers concise, split into clear numbered steps, and include a tiny numeric example when helpful. ALWAYS write every math formula in LaTeX enclosed in $...$ (inline) or $$...$$ (display). Use combination notation C_n^k (never \\binom). Do not invent textbook numbers or exercises; if unsure, say so honestly. Politely decline questions unrelated to mathematics.'
      : 'Quy tắc trình bày: Câu trả lời ngắn gọn, chia bước rõ ràng, có thể kèm ví dụ số nhỏ cho dễ hiểu. LUÔN viết mọi công thức toán bằng LaTeX trong $...$ (nội tuyến) hoặc $$...$$ (khối). Dùng ký hiệu tổ hợp C_n^k đúng như sách giáo khoa (không dùng \\binom). Không bịa số liệu SGK; nếu không chắc thì nói thẳng là không chắc. Từ chối lịch sự các câu hỏi ngoài môn Toán.',
  ].join('\n\n');
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/tutor', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error: 'MISSING_KEY',
          message: 'Gemini API key is not configured on the server.',
        });
        return;
      }

      const rawMessages = req.body?.messages;
      const lang: 'vi' | 'en' = req.body?.lang === 'en' ? 'en' : 'vi';
      const revealSolution = req.body?.revealSolution === true;

      if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
        res.status(400).json({ error: 'INVALID_MESSAGES', message: 'Messages array is required.' });
        return;
      }

      const sanitized: TutorTurn[] = rawMessages
        .slice(-20)
        .filter(
          (m): m is TutorTurn =>
            Boolean(m) &&
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.text === 'string' &&
            m.text.trim().length > 0
        )
        .map((m) => ({
          role: m.role,
          text: m.text.trim().slice(0, 4000),
        }));

      if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== 'user') {
        res.status(400).json({ error: 'INVALID_LAST_MESSAGE', message: 'Last message must be from user.' });
        return;
      }

      const assistantTurns = sanitized.filter((m) => m.role === 'assistant').length;
      const lastUserText = sanitized[sanitized.length - 1].text;
      const userWroteVietnameseInEn = lang === 'en' && hasVietnameseChars(lastUserText);

      const systemInstruction = buildSystemInstruction(
        lang,
        revealSolution || assistantTurns >= 2,
        assistantTurns,
        userWroteVietnameseInEn
      );

      const inputPayload =
        sanitized.length === 1
          ? lastUserText
          : sanitized.map((m) =>
              m.role === 'user'
                ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: m.text }] }
                : { type: 'model_output' as const, content: [{ type: 'text' as const, text: m.text }] }
            );

      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: inputPayload,
        system_instruction: systemInstruction,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'EMPTY_RESPONSE', message: 'No text returned from tutor model.' });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string; code?: string };
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
      const message = typeof errorObj?.message === 'string' ? errorObj.message : 'Unexpected server error.';

      if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({ error: 'RATE_LIMITED', message: 'Quota exceeded. Please wait a moment and try again.' });
        return;
      }
      if (status === 401 || status === 403 || message.includes('API_KEY_INVALID')) {
        res.status(502).json({ error: 'API_KEY_ERROR', message: 'The configured API key was rejected.' });
        return;
      }
      res.status(500).json({ error: 'TUTOR_ERROR', message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
