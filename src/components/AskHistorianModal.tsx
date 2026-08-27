import React, { useState } from "react";
import {
  X,
  Sparkles,
  Send,
  Loader2,
  BookOpen,
  HelpCircle,
  MessageSquare,
  Bot,
  User,
} from "lucide-react";
import { sound } from "../utils/audio";

interface AskHistorianModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

interface ChatMessage {
  role: "user" | "ai";
  text: string;
}

export const AskHistorianModal: React.FC<AskHistorianModalProps> = ({
  isOpen,
  onClose,
  initialQuery,
}) => {
  const [query, setQuery] = useState(initialQuery || "");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "ai",
      text: "Halo Pejuang Muda Indonesia! Saya adalah Guru Sejarah & Kebangsaan AI. Ada yang ingin kamu tanyakan mengenai sejarah perjuangan bangsa, makna kemerdekaan, tokoh pahlawan, atau tradisi 17 Agustus?",
    },
  ]);

  if (!isOpen) return null;

  const sampleQuestions = [
    "Ceritakan detik-detik Proklamasi 17 Agustus 1945",
    "Apa makna semboyan Bhinneka Tunggal Ika?",
    "Siapa saja tokoh pahlawan perempuan yang berjasa?",
    "Kenapa ada tradisi Panjat Pinang dan Balap Karung?",
    "Apa pesan penting untuk generasi muda di HUT RI ke-81?",
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || query;
    if (!text.trim() || isLoading) return;

    sound.playClick();
    const userMsg: ChatMessage = { role: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setQuery("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/gemini/ask-historian", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });

      const data = await res.json();
      const aiResponse = data.answer || "Semangat pejuang! Mari terus belajar sejarah bangsa kita.";
      setMessages((prev) => [...prev, { role: "ai", text: aiResponse }]);
      sound.playCatch();
    } catch (err) {
      console.error("AI chat error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Kemerdekaan adalah jembatan emas menuju kemakmuran bangsa. Teruslah gigih berjuang dan belajar!",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-slate-900 border-2 border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
        {/* Close Button */}
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-red-600 flex items-center justify-center text-2xl shadow-lg border border-amber-400/40">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white">Tanya Guru Sejarah AI</h2>
            <p className="text-xs text-amber-400/90 font-medium">
              Didukung oleh Google Gemini 3.7 Flash
            </p>
          </div>
        </div>

        {/* Chat Messages Log */}
        <div className="flex-1 overflow-y-auto space-y-3 p-3 bg-slate-950/60 rounded-2xl border border-slate-800 min-h-[220px] max-h-[360px]">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2.5 ${
                msg.role === "user" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  msg.role === "user"
                    ? "bg-red-600 text-white"
                    : "bg-amber-600 text-slate-950"
                }`}
              >
                {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed max-w-[80%] ${
                  msg.role === "user"
                    ? "bg-red-700/80 text-white border border-red-500/40 rounded-tr-none"
                    : "bg-slate-800/90 text-slate-200 border border-slate-700/80 rounded-tl-none"
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-amber-400 p-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Guru Sejarah AI sedang meracik jawaban...</span>
            </div>
          )}
        </div>

        {/* Sample Recommended Questions */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-slate-400 block">Pertanyaan Populer:</span>
          <div className="flex flex-wrap gap-1.5">
            {sampleQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q)}
                className="text-[11px] px-2.5 py-1 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors text-left"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2 pt-1"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tanyakan apa saja seputar kemerdekaan..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800 text-white placeholder-slate-500 border border-slate-700 focus:outline-none focus:border-amber-400 text-xs sm:text-sm"
          />

          <button
            type="submit"
            disabled={!query.trim() || isLoading}
            className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span className="hidden sm:inline">Kirim</span>
          </button>
        </form>
      </div>
    </div>
  );
};
