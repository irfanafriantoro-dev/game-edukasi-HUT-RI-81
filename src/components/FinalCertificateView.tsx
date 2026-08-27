import React, { useState, useEffect } from "react";
import {
  Award,
  Download,
  Share2,
  Printer,
  Sparkles,
  ChevronLeft,
  Star,
  CheckCircle,
  Trophy,
  Loader2,
  Flame,
} from "lucide-react";
import { PlayerProfile } from "../types";
import { sound } from "../utils/audio";
import confetti from "canvas-confetti";

interface FinalCertificateViewProps {
  profile: PlayerProfile;
  onBack: () => void;
  onSelectGame: (gameId: any) => void;
}

export const FinalCertificateView: React.FC<FinalCertificateViewProps> = ({
  profile,
  onBack,
  onSelectGame,
}) => {
  const [heroMessage, setHeroMessage] = useState<string | null>(null);
  const [heroName, setHeroName] = useState<string>("Ir. Soekarno & Para Pejuang");
  const [heroQuote, setHeroQuote] = useState<string>("Merdeka Belajar, Merdeka Bermain!");
  const [isLoadingHero, setIsLoadingHero] = useState(false);

  const completedGames = Object.entries(profile.scores)
    .filter(([_, data]) => Boolean((data as any)?.completed))
    .map(([key]) => key);

  const currentDate = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const certificateNumber = `RI81-2026-${Math.abs(
    profile.name.split("").reduce((a, b) => (a << 5) - a + b.charCodeAt(0), 0)
  )
    .toString()
    .slice(0, 6)}`;

  useEffect(() => {
    // Confetti on load
    try {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.4 },
        colors: ["#dc2626", "#ffffff", "#f59e0b"],
      });
    } catch {
      // ignore
    }

    // Fetch personal hero AI message
    fetchHeroMessage();
  }, []);

  const fetchHeroMessage = async () => {
    setIsLoadingHero(true);
    try {
      const res = await fetch("/api/gemini/certificate-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerName: profile.name,
          score: profile.totalScore,
          rank: profile.rankTitle,
          completedGames: completedGames,
        }),
      });

      const data = await res.json();
      if (data.message) {
        setHeroMessage(data.message);
        if (data.heroName) setHeroName(data.heroName);
        if (data.quote) setHeroQuote(data.quote);
      }
    } catch (err) {
      console.error("Hero message fetch error:", err);
      setHeroMessage(
        `Selamat kepada Ananda ${profile.name}! Dengan predikat "${profile.rankTitle}" dan skor ${profile.totalScore}, kamu telah membuktikan jiwa juang dan kecintaanmu pada Tanah Air. Teruslah berkarya untuk Indonesia Maju!`
      );
    } finally {
      setIsLoadingHero(false);
    }
  };

  const handlePrint = () => {
    sound.playClick();
    window.print();
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 sm:py-8 space-y-8 print:p-0">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <button
          onClick={() => {
            sound.playClick();
            onBack();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchHeroMessage}
            disabled={isLoadingHero}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition-all disabled:opacity-50"
          >
            {isLoadingHero ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span>Pesan Baru dari Pahlawan</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md border border-red-400/40 transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak / Simpan Sertifikat</span>
          </button>
        </div>
      </div>

      {/* Official Certificate Canvas Frame */}
      <div
        id="certificate-print-area"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-4 border-amber-500/60 p-6 sm:p-12 shadow-2xl space-y-8 text-center"
      >
        {/* Ornate Gold Border & Ribbon Background Elements */}
        <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-red-600 via-amber-400 to-red-600" />
        <div className="absolute bottom-0 left-0 right-0 h-3 bg-gradient-to-r from-red-600 via-amber-400 to-red-600" />
        <div className="absolute -top-20 -left-20 w-60 h-60 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Certificate Header */}
        <div className="space-y-3 relative z-10">
          <div className="flex justify-center items-center gap-2 text-2xl sm:text-3xl">
            <span>🇮🇩</span>
            <span className="text-amber-400 font-extrabold text-sm sm:text-base tracking-widest uppercase px-3 py-1 rounded-full bg-amber-950/60 border border-amber-500/40">
              PIAGAM PENGHARGAAN RESMI
            </span>
            <span>🇮🇩</span>
          </div>

          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white uppercase">
            SERTIFIKAT PEJUANG KEMERDEKAAN
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 font-semibold tracking-wide">
            Peringatan Hari Ulang Tahun Kemerdekaan Republik Indonesia Ke-81 Tahun 2026
          </p>

          <p className="text-[11px] text-amber-300/80 font-mono">No: {certificateNumber}</p>
        </div>

        {/* Recipient Details */}
        <div className="space-y-2 py-4 relative z-10 border-y border-amber-500/30 max-w-2xl mx-auto">
          <span className="text-xs text-slate-400 uppercase tracking-widest">
            Diberikan dengan hormat dan bangga kepada:
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-amber-300 tracking-tight drop-shadow-md">
            {profile.name}
          </h2>
          <div className="flex flex-wrap justify-center items-center gap-2 pt-2">
            <span className="px-4 py-1 rounded-full bg-gradient-to-r from-red-600 to-amber-600 text-white font-extrabold text-xs sm:text-sm shadow-md border border-amber-300/40">
              Predikat: {profile.rankTitle}
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-800 text-amber-300 font-bold text-xs border border-slate-700">
              Total Skor: {profile.totalScore} Poin
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-800 text-yellow-400 font-bold text-xs border border-slate-700">
              ★ {profile.totalStars} Bintang
            </span>
          </div>
        </div>

        {/* Breakdown of 5 Mini Games */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 max-w-3xl mx-auto text-xs relative z-10">
          <div className="bg-slate-800/80 border border-slate-700 p-2.5 rounded-2xl">
            <span className="block text-slate-400 text-[10px]">Kuis Sejarah</span>
            <span className="font-extrabold text-amber-300 text-sm">
              {profile.scores.quiz.highScore} Pts
            </span>
            <span className="text-yellow-400 block text-[10px]">
              {"★".repeat(profile.scores.quiz.stars || 1)}
            </span>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 p-2.5 rounded-2xl">
            <span className="block text-slate-400 text-[10px]">Balap Karung</span>
            <span className="font-extrabold text-amber-300 text-sm">
              {profile.scores.balap_karung.highScore} Pts
            </span>
            <span className="text-yellow-400 block text-[10px]">
              {"★".repeat(profile.scores.balap_karung.stars || 1)}
            </span>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 p-2.5 rounded-2xl">
            <span className="block text-slate-400 text-[10px]">Panjat Pinang</span>
            <span className="font-extrabold text-amber-300 text-sm">
              {profile.scores.panjat_pinang.highScore} Pts
            </span>
            <span className="text-yellow-400 block text-[10px]">
              {"★".repeat(profile.scores.panjat_pinang.stars || 1)}
            </span>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 p-2.5 rounded-2xl">
            <span className="block text-slate-400 text-[10px]">Tangkap Bendera</span>
            <span className="font-extrabold text-amber-300 text-sm">
              {profile.scores.tangkap_bendera.highScore} Pts
            </span>
            <span className="text-yellow-400 block text-[10px]">
              {"★".repeat(profile.scores.tangkap_bendera.stars || 1)}
            </span>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 p-2.5 rounded-2xl col-span-2 sm:col-span-1">
            <span className="block text-slate-400 text-[10px]">Susun Kata</span>
            <span className="font-extrabold text-amber-300 text-sm">
              {profile.scores.susun_kata.highScore} Pts
            </span>
            <span className="text-yellow-400 block text-[10px]">
              {"★".repeat(profile.scores.susun_kata.stars || 1)}
            </span>
          </div>
        </div>

        {/* AI Hero Personal Amanat */}
        {heroMessage && (
          <div className="bg-slate-950/80 border border-amber-500/40 rounded-2xl p-5 max-w-2xl mx-auto text-left relative z-10 shadow-inner">
            <div className="flex items-center gap-2 text-amber-400 font-extrabold text-xs mb-1.5">
              <Sparkles className="w-4 h-4" />
              <span>Amanat &amp; Wejangan Pahlawan ({heroName}):</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed italic">
              "{heroMessage}"
            </p>
            {heroQuote && (
              <p className="text-[11px] font-bold text-amber-300 mt-2 text-right">
                — {heroQuote}
              </p>
            )}
          </div>
        )}

        {/* REQUIRED INDEPENDENCE CELEBRATION MESSAGE */}
        <div className="bg-gradient-to-r from-red-950/90 via-slate-900 to-red-950/90 border-2 border-red-500/50 rounded-2xl p-6 max-w-2xl mx-auto relative z-10 shadow-xl">
          <div className="flex items-center justify-center gap-2 text-red-400 font-black text-xs uppercase mb-2">
            <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>Pesan Kebangsaan HUT RI Ke-81</span>
            <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
          </div>
          <p className="text-sm sm:text-base md:text-lg font-black text-white leading-relaxed">
            “Selamat Hari Kemerdekaan Republik Indonesia ke-81. Teruslah berkarya, berprestasi, dan
            menjaga semangat perjuangan para pahlawan. Bersatu, Berdaulat, Rakyat Sejahtera,
            Indonesia Maju!”
          </p>
        </div>

        {/* Official Signatures & Gold Seal */}
        <div className="flex flex-wrap justify-between items-center gap-6 pt-6 border-t border-slate-800 max-w-2xl mx-auto text-xs text-slate-400 relative z-10">
          <div className="text-center">
            <p className="text-[11px]">Jakarta, {currentDate}</p>
            <div className="h-10 flex items-center justify-center font-serif text-slate-300 font-bold text-sm italic">
              Panitia HUT RI ke-81
            </div>
            <p className="font-bold text-slate-200 border-t border-slate-700 pt-1">
              Dewan Juri Perlombaan
            </p>
          </div>

          {/* Golden Garuda Stamp Seal */}
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 border-4 border-amber-300 shadow-xl flex flex-col items-center justify-center text-slate-950 font-black text-center p-1 leading-none select-none">
            <span className="text-xl">🦅</span>
            <span className="text-[7px] font-black uppercase mt-0.5">RESMI HUT RI</span>
            <span className="text-[9px] font-extrabold">KE-81</span>
          </div>

          <div className="text-center">
            <p className="text-[11px]">Pembina Semangat Belajar</p>
            <div className="h-10 flex items-center justify-center font-serif text-slate-300 font-bold text-sm italic">
              Guru Sejarah &amp; AI
            </div>
            <p className="font-bold text-slate-200 border-t border-slate-700 pt-1">
              Merdeka Belajar
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
