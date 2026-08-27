import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set. Gemini features will use smart fallback content.");
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "Semangat Kemerdekaan RI ke-81", time: new Date().toISOString() });
  });

  // API 1: Tanya Guru Sejarah AI
  app.post("/api/gemini/ask-historian", async (req, res) => {
    try {
      const { question, context } = req.body;
      if (!question) {
        return res.status(400).json({ error: "Pertanyaan diperlukan." });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.json({
          answer: `[Mode Edukasi Cerdas] Mengenai pertanyaan "${question}": Semangat perjuangan 17 Agustus 1945 didorong oleh persatuan seluruh rakyat Indonesia dari Sabang sampai Merauke. Para tokoh seperti Ir. Soekarno, Drs. Moh. Hatta, dan para pemuda berani mengambil langkah proklamasi untuk mewujudkan Indonesia yang berdaulat, adil, dan makmur.`,
          source: "offline-fallback",
        });
      }

      const prompt = `Anda adalah "Guru Sejarah & Pejuang Kemerdekaan AI" yang ramah, berwibawa, penuh semangat nasionalisme, dan sangat edukatif untuk siswa/pelajar Indonesia dalam rangka HUT RI ke-81 Tahun 2026.
Konteks Pembelajaran: ${context || "Game Edukasi Kemerdekaan RI ke-81"}
Pertanyaan Siswa: "${question}"

Berikan penjelasan yang:
1. Jelas, akurat secara fakta sejarah Indonesia (tokoh, tanggal, tempat, nilai luhur Pancasila).
2. Bernuansa motivasi dan inspiratif (2-3 paragraf singkat dan padat).
3. Berisi pesan moral kebangsaan untuk generasi muda Indonesia di era Indonesia Emas 2045 / HUT RI ke-81.
Gunakan bahasa Indonesia yang santun, hangat, dan membakar semangat persatuan.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      const text = response.text || "Semangat kemerdekaan selalu ada dalam dada kita!";
      res.json({ answer: text, source: "gemini-ai" });
    } catch (err: any) {
      console.error("Gemini ask-historian error:", err);
      res.status(500).json({
        error: "Gagal memproses pertanyaan.",
        fallback: "Perjuangan pahlawan mengajarkan kita pantang menyerah dan terus belajar membangun bangsa Indonesia!",
      });
    }
  });

  // API 2: Generate Soal Kuis Kemerdekaan Dinamis
  app.post("/api/gemini/generate-quiz", async (req, res) => {
    try {
      const { category, difficulty = "sedang", count = 3 } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          questions: [
            {
              id: "ai_gen_1",
              question: "Siapakah tokoh yang menjahit Bendera Pusaka Sang Saka Merah Putih?",
              options: ["Fatmawati", "R.A. Kartini", "Cut Nyak Dien", "Dewi Sartika"],
              correctIndex: 0,
              explanation: "Ibu Fatmawati, istri dari Ir. Soekarno, menjahit bendera merah putih yang dikibarkan saat proklamasi 17 Agustus 1945.",
              category: "Tokoh Nasional",
            },
            {
              id: "ai_gen_2",
              question: "Di kota manakah peristiwa penculikan Soekarno dan Hatta oleh para pemuda terjadi sebelum Proklamasi?",
              options: ["Rengasdengklok", "Surabaya", "Bandung", "Yogyakarta"],
              correctIndex: 0,
              explanation: "Peristiwa Rengasdengklok terjadi pada 16 Agustus 1945 agar proklamasi kemerdekaan segera diproklamasikan tanpa campur tangan Jepang.",
              category: "Peristiwa Sejarah",
            },
          ],
        });
      }

      const prompt = `Buatlah ${count} butir soal pilihan ganda sejarah Indonesia baru dan edukatif bertema Kemerdekaan RI (HUT RI ke-81) dengan kategori "${category || "Sejarah Perjuangan dan Pancasila"}" dan tingkat kesulitan "${difficulty}".
Format balasan WAJIB berupa JSON murni dengan format array of objects:
[
  {
    "id": "q_1",
    "question": "teks pertanyaan yang menarik dan menguji pemahaman sejarah",
    "options": ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
    "correctIndex": 0,
    "explanation": "Penjelasan singkat fakta sejarah dan nilai pembelajarannya",
    "category": "${category || "Sejarah Nasional"}"
  }
]
Pastikan index jawaban benar (correctIndex 0-3) sesuai posisi pilihan dan pilihan jawaban bervariasi.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const parsed = JSON.parse(response.text || "[]");
      res.json({ questions: parsed });
    } catch (err: any) {
      console.error("Gemini generate-quiz error:", err);
      res.status(500).json({ error: "Gagal membuat kuis dinamis.", questions: [] });
    }
  });

  // API 3: AI Clue Hint untuk Susun Kata
  app.post("/api/gemini/word-hint", async (req, res) => {
    try {
      const { word, category } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          hint: `Kata ini berkaitan erat dengan ${category || "semangat perjuangan kemerdekaan bangsa Indonesia"}. Panjang kata: ${word?.length || 0} huruf.`,
        });
      }

      const prompt = `Berikan 1 kalimat petunjuk (clue) teka-teki edukatif yang menarik tentang kata "${word}" (kategori: ${category || "Kemerdekaan RI"}). Jangan langsung menyebutkan kata tersebut secara eksplisit dalam kalimat, tapi buat pemain bisa menebaknya dari fakta sejarah atau maknanya!`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      res.json({ hint: response.text?.trim() || "Kata penting dalam sejarah perjuangan bangsa." });
    } catch (err: any) {
      console.error("Gemini word-hint error:", err);
      res.json({ hint: "Kata kunci berharga dalam membela kedaulatan tanah air Indonesia." });
    }
  });

  // API 4: Generate Pesan Sertifikat Pahlawan Kemerdekaan
  app.post("/api/gemini/certificate-message", async (req, res) => {
    const { playerName = "Pejuang Bangsa", score = 0, rank = "Pejuang", completedGames = [] } = req.body || {};
    try {
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          heroName: "Ir. Soekarno & Mohammad Hatta",
          message: `Selamat kepada Ananda ${playerName}! Dengan predikat "${rank}" dan skor ${score}, kamu telah membuktikan jiwa juang dan kecintaanmu pada Tanah Air. Teruslah belajar, bergotong royong, dan harumkan nama Indonesia!`,
        });
      }

      const prompt = `Anda berbicara mewakili Tokoh Proklamator & Pahlawan Nasional Indonesia.
Pemain bernama: "${playerName}"
Total Skor: ${score}
Predikat Juang: "${rank}"
Permainan yang Diselesaikan: ${Array.isArray(completedGames) ? completedGames.join(", ") : "Semua Lomba 17-an"}
Momen: Peringatan HUT Kemerdekaan RI ke-81 Tahun 2026

Tuliskan sebuah pesan amanat pahlawan personal (3-4 kalimat) yang membakar semangat, penuh rasa bangga, memuji kegigihan pemain dalam menyelesaikan lomba 17 Agustus & kuis sejarah, serta memberikan nasihat untuk masa depan Indonesia Maju.
Keluarkan dalam format JSON:
{
  "heroName": "Nama Tokoh Pahlawan (misal: Bung Karno / Bung Hatta / Jenderal Sudirman)",
  "message": "Isi pesan amanat pahlawan",
  "quote": "Kutipan heroik singkat"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const data = JSON.parse(response.text || "{}");
      res.json(data);
    } catch (err: any) {
      console.error("Gemini certificate-message error:", err);
      res.json({
        heroName: "Bung Karno",
        message: `Beri aku 10 pemuda niscaya akan kuguncangkan dunia! Selamat ${playerName}, kamu telah menunjukkan semangat pantang menyerah dalam memeriahkan HUT RI ke-81!`,
        quote: "Merdeka atau Mati! Teruslah belajar demi kejayaan Ibu Pertiwi!",
      });
    }
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server Semangat Kemerdekaan RI ke-81 running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
