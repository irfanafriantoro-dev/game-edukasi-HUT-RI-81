import React, { useState } from "react";
import {
  Trophy,
  Award,
  Play,
  Sparkles,
  Flag,
  Flame,
  Zap,
  BookOpen,
  CheckCircle,
  Star,
  Edit2,
  ChevronRight,
} from "lucide-react";
import { MiniGameType, PlayerProfile } from "../types";
import { AVATAR_LIST } from "../data/independenceData";
import { sound } from "../utils/audio";

interface HeroHomeProps {
  profile: PlayerProfile;
  onUpdateName: (name: string) => void;
  onUpdateAvatar: (avatar: string) => void;
  onSelectGame: (game: MiniGameType) => void;
  onOpenLeaderboard: () => void;
  onOpenHelp: () => void;
  onOpenCertificate: () => void;
  onOpenAskAI: () => void;
}

export const HeroHome: React.FC<HeroHomeProps> = ({
  profile,
  onUpdateName,
  onUpdateAvatar,
  onSelectGame,
  onOpenLeaderboard,
  onOpenHelp,
  onOpenCertificate,
  onOpenAskAI,
}) => {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [tempName, setTempName] = useState(profile.name);

  const gamesConfig = [
    {
      id: "quiz" as MiniGameType,
      title: "Kuis Kemerdekaan",
      subtitle: "Sejarah, Tokoh Pahlawan & Pancasila",
      icon: "🧠",
      tag: "Edukasi & AI",
      bgGradient: "from-red-900/40 via-red-800/30 to-amber-900/20",
      borderColor: "border-red-500/40",
      accentColor: "text-red-400",
      scoreKey: "quiz" as const,
      desc: "Uji wawasan perjuangan 1945, proklamasi, serta fakta sejarah dengan bantuan cerdas Gemini AI!",
    },
    {
      id: "balap_karung" as MiniGameType,
      title: "Lomba Balap Karung",
      subtitle: "Lompat Cepat & Hindari Rintangan",
      icon: "🏃‍♂️",
      tag: "Aksi & Kecepatan",
      bgGradient: "from-amber-900/40 via-orange-800/30 to-red-900/20",
      borderColor: "border-amber-500/40",
      accentColor: "text-amber-400",
      scoreKey: "balap_karung" as const,
      desc: "Kendalikan karakter melompat dengan karung goni, lewati bebatuan & genangan menuju garis finis 100m!",
    },
    {
      id: "panjat_pinang" as MiniGameType,
      title: "Panjat Pinang Digital",
      subtitle: "Kompak Mendaki Puncak Hadiah",
      icon: "🎋",
      tag: "Gotong Royong",
      bgGradient: "from-emerald-900/40 via-green-800/30 to-teal-900/20",
      borderColor: "border-emerald-500/40",
      accentColor: "text-emerald-400",
      scoreKey: "panjat_pinang" as const,
      desc: "Taklukkan pohon pinang berlapis oli licin, atur stamina, dan gapai Bendera Emas di puncak tertinggi!",
    },
    {
      id: "tangkap_bendera" as MiniGameType,
      title: "Tangkap Bendera Merah Putih",
      subtitle: "Koleksi Sang Saka dari Angkasa",
      icon: "🇮🇩",
      tag: "Refleks & Combo",
      bgGradient: "from-rose-900/40 via-red-800/30 to-pink-900/20",
      borderColor: "border-rose-500/40",
      accentColor: "text-rose-400",
      scoreKey: "tangkap_bendera" as const,
      desc: "Kumpulkan sebanyak mungkin bendera pusaka & lencana garuda sebelum batas waktu habis!",
    },
    {
      id: "susun_kata" as MiniGameType,
      title: "Susun Kata Kemerdekaan",
      subtitle: "Anagram Istilah Perjuangan Bangsa",
      icon: "🔤",
      tag: "Teka-Teki Kata",
      bgGradient: "from-blue-900/40 via-indigo-800/30 to-purple-900/20",
      borderColor: "border-blue-500/40",
      accentColor: "text-blue-400",
      scoreKey: "susun_kata" as const,
      desc: "Susun huruf acak menjadi kata penting nasionalisme dengan petunjuk sejarah dan bantuan AI Guru.",
    },
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempName.trim()) {
      onUpdateName(tempName.trim());
      setIsEditingProfile(false);
      sound.playClick();
    }
  };

  const getRankBadgeColor = (rank: string) => {
    switch (rank) {
      case "Pahlawan Kemerdekaan":
        return "bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black shadow-lg shadow-amber-500/20";
      case "Pejuang Nasional":
        return "bg-gradient-to-r from-red-500 to-rose-600 text-white font-bold";
      case "Pejuang Tangguh":
        return "bg-gradient-to-r from-orange-500 to-amber-600 text-white font-bold";
      default:
        return "bg-slate-700 text-slate-200 font-semibold";
    }
  };

  const completedGamesCount = Object.values(profile.scores).filter((s) => Boolean((s as any)?.completed)).length;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-8">
      {/* 17 Agustus Gapura Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-red-950/80 via-slate-900/90 to-slate-950 border-2 border-red-500/40 p-6 sm:p-10 shadow-2xl shadow-red-950/50">
        {/* Festive background elements */}
        <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-red-600 via-white to-red-600" />
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Decorative bunting / bendera hanging */}
        <div className="flex justify-between items-center opacity-70 mb-4 select-none">
          <div className="flex gap-1.5 sm:gap-3 text-xs sm:text-sm font-bold text-red-400">
            <span>🇮🇩</span>
            <span>⭐</span>
            <span>🇮🇩</span>
            <span>⭐</span>
            <span>🇮🇩</span>
          </div>
          <span className="px-3 py-1 rounded-full bg-red-600/30 border border-red-500/40 text-red-200 text-xs font-bold tracking-widest uppercase">
            HUT Kemerdekaan RI ke-81 • 17 Agustus 2026
          </span>
          <div className="flex gap-1.5 sm:gap-3 text-xs sm:text-sm font-bold text-red-400">
            <span>🇮🇩</span>
            <span>⭐</span>
            <span>🇮🇩</span>
            <span>⭐</span>
            <span>🇮🇩</span>
          </div>
        </div>

        <div className="text-center space-y-4 relative z-10 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-600/20 border border-red-400/30 text-red-300 text-xs sm:text-sm font-semibold">
            <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>Semangat Kemerdekaan: Merdeka Belajar, Merdeka Bermain</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-tight">
            PESTA RAKYAT &amp; EDUKASI <br />
            <span className="bg-gradient-to-r from-red-400 via-rose-300 to-amber-300 bg-clip-text text-transparent drop-shadow-sm">
              KEMERDEKAAN RI KE-81
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl mx-auto font-normal">
            Rasakan semarak perlombaan 17 Agustus dan perluas wawasan sejarah pahlawan bangsa
            Indonesia dengan 5 mini games seru serta dukungan kecerdasan buatan Google Gemini AI!
          </p>

          {/* Quick Hero Action CTAs */}
          <div className="flex flex-wrap justify-center items-center gap-3 pt-2">
            <button
              id="btn-hero-start"
              onClick={() => {
                sound.playClick();
                onSelectGame("quiz");
              }}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-extrabold text-sm sm:text-base shadow-xl shadow-red-900/50 border border-red-400/40 flex items-center gap-2.5 transition-all hover:scale-105 active:scale-95"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Mulai Petualangan 17-an</span>
            </button>

            <button
              id="btn-hero-ask-ai"
              onClick={() => {
                sound.playClick();
                onOpenAskAI();
              }}
              className="px-5 py-3 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-100 font-bold text-sm sm:text-base border border-slate-700 hover:border-red-500/40 flex items-center gap-2 transition-all active:scale-95 shadow-md"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Tanya Guru AI</span>
            </button>

            <button
              id="btn-hero-guide"
              onClick={() => {
                sound.playClick();
                onOpenHelp();
              }}
              className="px-5 py-3 rounded-2xl bg-slate-800/60 hover:bg-slate-700/80 text-slate-300 font-semibold text-sm sm:text-base border border-slate-700/80 flex items-center gap-2 transition-all active:scale-95"
            >
              <BookOpen className="w-4 h-4 text-slate-400" />
              <span>Petunjuk &amp; Hadiah</span>
            </button>
          </div>
        </div>
      </section>

      {/* Player Dashboard & Status Card */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {/* Profile Card */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-600/30 to-amber-600/20 border border-red-500/30 flex items-center justify-center text-3xl shadow-inner">
                {profile.avatar}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-lg text-white truncate max-w-[140px]">
                    {profile.name}
                  </h3>
                  <button
                    onClick={() => setIsEditingProfile(!isEditingProfile)}
                    className="p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
                    title="Ubah Profil"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span
                  className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs ${getRankBadgeColor(
                    profile.rankTitle
                  )}`}
                >
                  {profile.rankTitle}
                </span>
              </div>
            </div>
          </div>

          {/* Edit Profile Popdown */}
          {isEditingProfile && (
            <form
              onSubmit={handleSaveProfile}
              className="mt-4 pt-4 border-t border-slate-800 space-y-3"
            >
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">
                  Nama Pejuang:
                </label>
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  maxLength={20}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-sm text-white focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">
                  Pilih Avatar:
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_LIST.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => {
                        onUpdateAvatar(av.emoji);
                        sound.playClick();
                      }}
                      className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center border transition-all ${
                        profile.avatar === av.emoji
                          ? "bg-red-600/40 border-red-400 scale-110"
                          : "bg-slate-800 border-slate-700 hover:border-slate-500"
                      }`}
                      title={av.name}
                    >
                      {av.emoji}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition-colors"
              >
                Simpan Profil
              </button>
            </form>
          )}

          {/* Stats Bar */}
          <div className="mt-4 pt-4 border-t border-slate-800 grid grid-cols-3 gap-2 text-center">
            <div className="bg-slate-800/50 rounded-xl p-2 border border-slate-700/50">
              <span className="text-[11px] text-slate-400 block">Total Poin</span>
              <span className="text-base font-black text-amber-400">{profile.totalScore}</span>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-2 border border-slate-700/50">
              <span className="text-[11px] text-slate-400 block">Bintang</span>
              <span className="text-base font-black text-yellow-400">★ {profile.totalStars}</span>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-2 border border-slate-700/50">
              <span className="text-[11px] text-slate-400 block">Lomba</span>
              <span className="text-base font-black text-emerald-400">
                {completedGamesCount}/5
              </span>
            </div>
          </div>
        </div>

        {/* Level & Rank Progression Banner */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Jenjang Predikat Pejuang
              </span>
              <span className="text-xs font-bold text-red-400">
                {profile.totalScore >= 2200
                  ? "Puncak Tertinggi!"
                  : `${2200 - profile.totalScore} Poin lagi ke Pahlawan`}
              </span>
            </div>
            <h4 className="text-lg font-extrabold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              <span>{profile.rankTitle}</span>
            </h4>

            {/* Progress bar */}
            <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-700">
              <div
                className="h-full bg-gradient-to-r from-red-600 via-amber-500 to-yellow-400 transition-all duration-500 rounded-full"
                style={{
                  width: `${Math.min(100, Math.max(5, (profile.totalScore / 2200) * 100))}%`,
                }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 font-semibold">
              <span>Pemula (0)</span>
              <span>Tangguh (500)</span>
              <span>Nasional (1200)</span>
              <span>Pahlawan (2200+)</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">Sertifikat Resmi Kemerdekaan:</span>
            <button
              id="btn-view-cert"
              onClick={() => {
                sound.playClick();
                onOpenCertificate();
              }}
              className="px-3 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/30 text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Award className="w-3.5 h-3.5" />
              <span>Buka Rapor &amp; Piagam</span>
            </button>
          </div>
        </div>

        {/* 17-an Festivity & Community Card */}
        <div className="bg-gradient-to-br from-red-950/60 via-slate-900/80 to-slate-900 border border-red-500/30 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-red-300 font-bold text-xs uppercase tracking-wider">
              <Flag className="w-4 h-4 text-red-400" />
              <span>Panggung Kehormatan 17 Agustus</span>
            </div>
            <h4 className="text-lg font-extrabold text-white">Papan Juara Kemerdekaan</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Kumpulkan bintang dan raih peringkat teratas bersama pejuang muda dari seluruh
              Indonesia!
            </p>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              id="btn-open-leaderboard-home"
              onClick={() => {
                sound.playClick();
                onOpenLeaderboard();
              }}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs border border-amber-500/30 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>Papan Peringkat</span>
            </button>
            <button
              id="btn-ask-gemini-home"
              onClick={() => {
                sound.playClick();
                onOpenAskAI();
              }}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-bold text-xs shadow-md border border-red-400/40 flex items-center justify-center gap-1.5 transition-all"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              <span>Guru AI</span>
            </button>
          </div>
        </div>
      </section>

      {/* Mini Games Selection Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
              <span>🇮🇩</span>
              <span>Menu Arena Permainan 17-an</span>
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm">
              Selesaikan 5 cabang perlombaan untuk meraih predikat Pahlawan Kemerdekaan RI ke-81!
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700">
              {completedGamesCount} dari 5 Selesai
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {gamesConfig.map((game, index) => {
            const scoreData = profile.scores[game.scoreKey];
            const isCompleted = scoreData?.completed;
            const stars = scoreData?.stars || 0;
            const highScore = scoreData?.highScore || 0;

            return (
              <div
                key={game.id}
                id={`game-card-${game.id}`}
                className={`group relative rounded-3xl bg-gradient-to-br ${game.bgGradient} border-2 ${game.borderColor} p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between backdrop-blur-sm overflow-hidden`}
              >
                {/* Ribbon tag */}
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wide bg-slate-900/80 border border-slate-700 text-slate-200">
                    Lomba #{index + 1} • {game.tag}
                  </span>
                  {isCompleted && (
                    <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 text-xs font-bold">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                      Selesai
                    </span>
                  )}
                </div>

                {/* Game Icon & Title */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-slate-900/90 border border-slate-700 flex items-center justify-center text-3xl shadow-inner group-hover:scale-110 transition-transform">
                      {game.icon}
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-white group-hover:text-amber-200 transition-colors">
                        {game.title}
                      </h3>
                      <p className={`text-xs font-bold ${game.accentColor}`}>{game.subtitle}</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed pt-1">{game.desc}</p>
                </div>

                {/* Score & Launch Footer */}
                <div className="mt-5 pt-4 border-t border-slate-700/60 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((starIdx) => (
                        <Star
                          key={starIdx}
                          className={`w-4 h-4 ${
                            starIdx <= stars
                              ? "text-yellow-400 fill-yellow-400"
                              : "text-slate-700 fill-slate-800"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 text-[11px] block">Skor Terbaik</span>
                      <span className="font-extrabold text-amber-300 text-sm">{highScore} Poin</span>
                    </div>
                  </div>

                  <button
                    id={`btn-play-${game.id}`}
                    onClick={() => {
                      sound.playClick();
                      onSelectGame(game.id);
                    }}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-extrabold text-sm shadow-lg shadow-red-950/40 border border-red-400/40 flex items-center justify-center gap-2 group-hover:shadow-red-600/30 transition-all active:scale-95"
                  >
                    <span>{isCompleted ? "Mainkan Ulang" : "Mulai Bermain"}</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Inspirational Independence Banner */}
      <footer className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 text-center space-y-2">
        <p className="text-xs sm:text-sm text-slate-400 font-medium">
          “Bangsa yang besar adalah bangsa yang menghormati jasa para pahlawannya.” —{" "}
          <span className="text-slate-200 font-semibold">Ir. Soekarno</span>
        </p>
        <p className="text-[11px] text-slate-500">
          Dirgahayu Republik Indonesia ke-81 (17 Agustus 1945 – 17 Agustus 2026). Bersatu,
          Berdaulat, Rakyat Sejahtera, Indonesia Maju!
        </p>
      </footer>
    </div>
  );
};
