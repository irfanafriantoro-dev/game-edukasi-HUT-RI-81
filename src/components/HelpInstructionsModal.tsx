import React, { useState } from "react";
import { X, BookOpen, Brain, Zap, Users, Flag, Award, Check } from "lucide-react";
import { sound } from "../utils/audio";

interface HelpInstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpInstructionsModal: React.FC<HelpInstructionsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<"games" | "ranks">("games");

  if (!isOpen) return null;

  const gameGuides = [
    {
      title: "1. Kuis Kemerdekaan",
      icon: "🧠",
      desc: "Jawab 8 pertanyaan seputar sejarah perjuangan 1945, proklamasi, tokoh pahlawan, dan Pancasila. Manfaatkan bantuan 50:50 dan Tanya Guru AI jika membutuhkan arahan!",
      tip: "Kecepatan menjawab dan combo streak memberikan bonus poin besar!",
    },
    {
      title: "2. Lomba Balap Karung",
      icon: "🏃‍♂️",
      desc: "Tekan Spasi atau Tombol Lompat di layar untuk melompat dengan karung goni menuju garis finis 100 meter.",
      tip: "Hindari bebatuan, genangan air, dan ayam. Tangkap krupuk untuk booster kecepatan kilat!",
    },
    {
      title: "3. Panjat Pinang Digital",
      icon: "🎋",
      desc: "Tap Tangan Kiri dan Kanan secara bergantian untuk memanjat pohon pinang yang licin. Gunakan tombol Bantuan Gotong Royong saat kehabisan tenaga!",
      tip: "Jangan sampai staminamu menyentuh 0% agar tidak melorot ke bawah!",
    },
    {
      title: "4. Tangkap Bendera Merah Putih",
      icon: "🇮🇩",
      desc: "Geser keranjang ke kiri dan ke kanan untuk mengumpulkan Sang Saka Merah Putih dan mahkota garuda emas sebanyak-banyaknya.",
      tip: "Jaga streak tangkapan berturut-turut untuk melipatgandakan poin hingga 3x lipat!",
    },
    {
      title: "5. Susun Kata Kemerdekaan",
      icon: "🔤",
      desc: "Susun huruf-huruf acak menjadi istilah penting perjuangan bangsa berdasarkan petunjuk sejarah yang tersedia.",
      tip: "Gunakan tombol Petunjuk AI Guru jika mengalami kebuntuan!",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-slate-900 border-2 border-red-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-600 to-amber-600 flex items-center justify-center text-2xl shadow-lg border border-red-400/40">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white">Petunjuk &amp; Panduan Lomba</h2>
            <p className="text-xs text-slate-400">
              Konsep: Merdeka Belajar, Merdeka Bermain (HUT RI ke-81)
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800 gap-4">
          <button
            onClick={() => setActiveTab("games")}
            className={`pb-2.5 text-xs sm:text-sm font-bold transition-colors border-b-2 ${
              activeTab === "games"
                ? "border-red-500 text-red-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            Cara Bermain 5 Lomba
          </button>
          <button
            onClick={() => setActiveTab("ranks")}
            className={`pb-2.5 text-xs sm:text-sm font-bold transition-colors border-b-2 ${
              activeTab === "ranks"
                ? "border-red-500 text-red-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            Jenjang Predikat Pejuang
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "games" ? (
          <div className="space-y-4">
            {gameGuides.map((guide, idx) => (
              <div
                key={idx}
                className="bg-slate-800/70 border border-slate-700/80 rounded-2xl p-4 space-y-1.5"
              >
                <h4 className="font-extrabold text-sm text-white flex items-center gap-2">
                  <span>{guide.icon}</span>
                  <span>{guide.title}</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">{guide.desc}</p>
                <div className="text-[11px] font-bold text-amber-300 bg-amber-950/40 px-2.5 py-1 rounded-lg border border-amber-500/20">
                  💡 Tips: {guide.tip}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-between">
              <div>
                <h4 className="font-black text-sm text-white">1. Pejuang Pemula 🎖️</h4>
                <p className="text-slate-400 text-[11px]">
                  Skor 0 - 500 Poin • Memulai langkah awal perjuangan
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-slate-700 text-slate-300 font-bold">
                0 - 500 Pts
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-between">
              <div>
                <h4 className="font-black text-sm text-amber-400">2. Pejuang Tangguh 🥉</h4>
                <p className="text-slate-400 text-[11px]">
                  Skor 501 - 1200 Poin • Berjiwa gigih dan pantang menyerah
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-amber-950 text-amber-300 border border-amber-500/30 font-bold">
                501 - 1200 Pts
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-between">
              <div>
                <h4 className="font-black text-sm text-rose-400">3. Pejuang Nasional 🥈</h4>
                <p className="text-slate-400 text-[11px]">
                  Skor 1201 - 2200 Poin • Menguasai wawasan sejarah &amp; lomba 17-an
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-rose-950 text-rose-300 border border-rose-500/30 font-bold">
                1201 - 2200 Pts
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/80 to-red-950/80 border-2 border-amber-500/50 flex items-center justify-between shadow-lg">
              <div>
                <h4 className="font-black text-sm text-amber-300 flex items-center gap-1.5">
                  <span>👑</span>
                  <span>4. Pahlawan Kemerdekaan RI ke-81 🥇</span>
                </h4>
                <p className="text-slate-300 text-[11px]">
                  Skor 2201+ Poin • Memperoleh Piagam Emas Kehormatan Resmi!
                </p>
              </div>
              <span className="px-3 py-1 rounded bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black">
                2201+ Pts
              </span>
            </div>
          </div>
        )}

        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm shadow-md transition-colors"
        >
          Mengerti, Siap Bertanding!
        </button>
      </div>
    </div>
  );
};
