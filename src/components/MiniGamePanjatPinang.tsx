import React, { useState, useEffect, useRef } from "react";
import {
  ChevronLeft,
  RotateCcw,
  Zap,
  Flag,
  Award,
  Users,
  AlertTriangle,
  Gift,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { sound } from "../utils/audio";
import confetti from "canvas-confetti";

interface MiniGamePanjatPinangProps {
  onBack: () => void;
  onFinishGame: (score: number, stars: number) => void;
}

export const MiniGamePanjatPinang: React.FC<MiniGamePanjatPinangProps> = ({
  onBack,
  onFinishGame,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [hasWon, setHasWon] = useState(false);

  // Climbing State
  const [heightProgress, setHeightProgress] = useState(0); // 0 to 100%
  const [stamina, setStamina] = useState(100); // 0 to 100%
  const [score, setScore] = useState(0);
  const [collectedPrizes, setCollectedPrizes] = useState<string[]>([]);
  const [lastTappedHand, setLastTappedHand] = useState<"left" | "right" | null>(null);
  const [teamBoostsLeft, setTeamBoostsLeft] = useState(3);
  const [isTeamBoosting, setIsTeamBoosting] = useState(false);
  const [poleSlipWarning, setPoleSlipWarning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(50); // 50 seconds to climb

  const prizes = [
    { at: 25, name: "Kaos Merah Putih", icon: "👕", points: 100 },
    { at: 50, name: "Panci & Wajan Juara", icon: "🍳", points: 150 },
    { at: 75, name: "Radio Vintage 1945", icon: "📻", points: 200 },
    { at: 90, name: "Sepeda Mini Merdeka", icon: "🚲", points: 250 },
    { at: 100, name: "Bendera Pusaka Emas", icon: "👑", points: 400 },
  ];

  const startGame = () => {
    setIsPlaying(true);
    setIsGameOver(false);
    setHasWon(false);
    setHeightProgress(0);
    setStamina(100);
    setScore(0);
    setCollectedPrizes([]);
    setLastTappedHand(null);
    setTeamBoostsLeft(3);
    setIsTeamBoosting(false);
    setPoleSlipWarning(false);
    setTimeLeft(50);
  };

  // Keyboard navigation for climbing (ArrowLeft / ArrowRight or A / D)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying || isGameOver || hasWon) return;

      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        handleClimbTap("left");
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        handleClimbTap("right");
      } else if (e.code === "Space" && teamBoostsLeft > 0 && !isTeamBoosting) {
        e.preventDefault();
        handleTeamBoost();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, isGameOver, hasWon, lastTappedHand, stamina, teamBoostsLeft, isTeamBoosting]);

  // Climb Action with alternating hands
  const handleClimbTap = (hand: "left" | "right") => {
    if (!isPlaying || isGameOver || hasWon) return;

    if (stamina < 5) {
      sound.playSlip();
      setPoleSlipWarning(true);
      return;
    }

    sound.playClimb();

    // Alternating bonus
    const isAlternating = lastTappedHand !== hand;
    const climbStep = isAlternating ? 2.6 : 1.2;
    const staminaCost = isAlternating ? 3 : 5;

    setLastTappedHand(hand);
    setStamina((prev) => Math.max(0, prev - staminaCost));

    setHeightProgress((prev) => {
      const nextHeight = Math.min(100, prev + climbStep);

      // Check prize collections
      prizes.forEach((pz) => {
        if (nextHeight >= pz.at && !collectedPrizes.includes(pz.name)) {
          sound.playCatch();
          setCollectedPrizes((prevPz) => [...prevPz, pz.name]);
          setScore((s) => s + pz.points);
        }
      });

      // Win condition: Reach 100%
      if (nextHeight >= 100) {
        endClimb(true);
      }

      return nextHeight;
    });
  };

  // Team Gotong Royong Booster
  const handleTeamBoost = () => {
    if (teamBoostsLeft <= 0 || isTeamBoosting || !isPlaying || isGameOver || hasWon) return;

    sound.playCorrect();
    setTeamBoostsLeft((prev) => prev - 1);
    setIsTeamBoosting(true);

    // Boost height and recover stamina
    setHeightProgress((prev) => {
      const nextH = Math.min(100, prev + 12);
      prizes.forEach((pz) => {
        if (nextH >= pz.at && !collectedPrizes.includes(pz.name)) {
          sound.playCatch();
          setCollectedPrizes((prevPz) => [...prevPz, pz.name]);
          setScore((s) => s + pz.points);
        }
      });
      if (nextH >= 100) endClimb(true);
      return nextH;
    });

    setStamina(100);

    setTimeout(() => {
      setIsTeamBoosting(false);
    }, 1500);
  };

  // Physics loop: Slippery Pole & Stamina Recovery & Timer
  useEffect(() => {
    if (!isPlaying || isGameOver || hasWon) return;

    const interval = setInterval(() => {
      // Natural stamina recovery if not tapping
      setStamina((prev) => Math.min(100, prev + 1.8));

      // Slippery pole downward drift (oli)
      setHeightProgress((prev) => {
        if (prev > 0 && prev < 100) {
          const slipRate = isTeamBoosting ? 0 : 0.35;
          return Math.max(0, prev - slipRate);
        }
        return prev;
      });

      // Timer countdown
      setTimeLeft((t) => {
        if (t <= 1) {
          endClimb(false);
          return 0;
        }
        return t - 1;
      });
    }, 300);

    return () => clearInterval(interval);
  }, [isPlaying, isGameOver, hasWon, isTeamBoosting]);

  const endClimb = (won: boolean) => {
    setIsPlaying(false);
    setIsGameOver(true);
    setHasWon(won);

    if (won) {
      sound.playGrandFanfare();
      try {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.5 },
          colors: ["#10b981", "#f59e0b", "#dc2626", "#ffffff"],
        });
      } catch {
        // ignore
      }

      const finalScore = score + 450 + timeLeft * 10;
      let stars = 1;
      if (finalScore >= 900) stars = 3;
      else if (finalScore >= 550) stars = 2;

      onFinishGame(finalScore, stars);
    } else {
      sound.playWrong();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => {
            sound.playClick();
            onBack();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Kembali</span>
        </button>

        <span className="px-3 py-1 rounded-full bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
          <span>🎋</span>
          <span>Panjat Pinang Digital 17-an</span>
        </span>
      </div>

      {!isPlaying && !isGameOver ? (
        /* Intro Screen */
        <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-emerald-500/40 rounded-3xl p-6 sm:p-10 text-center shadow-2xl space-y-6">
          <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-5xl shadow-xl shadow-emerald-950/50 border border-emerald-400/40">
            🎋
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="text-2xl sm:text-4xl font-black text-white">Panjat Pinang Digital</h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Taklukkan pohon pinang berlumur oli licin dengan kerja sama regu pejuang! Tap tangan
              kiri dan kanan bergantian, atur stamina, dan gunakan bantuan Gotong Royong untuk
              meraih hadiah di puncak!
            </p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 max-w-md mx-auto grid grid-cols-2 gap-3 text-xs text-left">
            <div className="flex items-center gap-2 text-slate-300">
              <span className="text-lg">🤲</span>
              <span>Tap Kiri &amp; Kanan Bergantian</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-300 font-bold">
              <span className="text-lg">🤝</span>
              <span>Gotong Royong Booster (Spasi)</span>
            </div>
            <div className="flex items-center gap-2 text-amber-300 font-bold">
              <span className="text-lg">⚡</span>
              <span>Jaga stamina jangan sampai 0!</span>
            </div>
            <div className="flex items-center gap-2 text-red-300 font-bold">
              <span className="text-lg">👑</span>
              <span>Puncak: Bendera Emas (+400)</span>
            </div>
          </div>

          <button
            id="btn-start-panjat-pinang"
            onClick={() => {
              sound.playClick();
              startGame();
            }}
            className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-black text-base shadow-xl shadow-emerald-950/50 border border-emerald-400/40 transition-all hover:scale-105 active:scale-95"
          >
            Mulai Panjat Pinang!
          </button>
        </div>
      ) : isPlaying ? (
        /* Active Climbing Stage */
        <div className="space-y-4">
          {/* HUD Bar */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            {/* Height Indicator */}
            <div className="flex items-center gap-2">
              <Flag className="w-4 h-4 text-emerald-400" />
              <span className="font-bold text-slate-300">Ketinggian:</span>
              <span className="font-black text-white text-base">
                {Math.floor(heightProgress)}%
              </span>
            </div>

            {/* Stamina Bar */}
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <div className="w-24 sm:w-32 bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-700">
                <div
                  className={`h-full transition-all rounded-full ${
                    stamina < 20
                      ? "bg-red-500 animate-pulse"
                      : "bg-gradient-to-r from-amber-500 to-emerald-400"
                  }`}
                  style={{ width: `${stamina}%` }}
                />
              </div>
              <span className="text-[11px] font-bold text-slate-400">{Math.floor(stamina)}%</span>
            </div>

            {/* Gotong Royong Booster remaining */}
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-cyan-400" />
              <span className="font-bold text-cyan-300 text-xs">
                Booster Tim: {teamBoostsLeft}x
              </span>
            </div>

            {/* Score & Time */}
            <div className="flex items-center gap-3">
              <div className="bg-slate-800 px-3 py-1 rounded-xl border border-slate-700 font-extrabold text-amber-400">
                Skor: {score}
              </div>
              <div className="bg-slate-800 px-3 py-1 rounded-xl border border-slate-700 font-bold text-slate-200">
                ⏱️ {timeLeft}s
              </div>
            </div>
          </div>

          {/* Interactive Climbing Tower Layout */}
          <div className="relative w-full h-80 sm:h-96 bg-gradient-to-b from-sky-950 via-slate-900 to-emerald-950/90 rounded-3xl border-2 border-emerald-500/30 overflow-hidden shadow-2xl flex items-center justify-center p-4">
            {/* Top Wheel of Prizes */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 flex flex-col items-center select-none z-10">
              <div className="px-3 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-xs shadow-lg border border-amber-300 flex items-center gap-1 animate-bounce">
                <span>👑</span>
                <span>PUNCAK PINANG 17 AGUSTUS</span>
              </div>
              <div className="flex gap-2 text-2xl mt-1">
                <span>🚲</span>
                <span>📻</span>
                <span>🍳</span>
                <span>👕</span>
                <span>🇮🇩</span>
              </div>
            </div>

            {/* Greased Betel Nut Pole (Pinang) in center */}
            <div className="relative w-12 sm:w-16 h-full bg-gradient-to-r from-amber-900 via-amber-800 to-amber-950 rounded-full border-2 border-amber-950 shadow-2xl flex flex-col justify-between items-center py-6">
              {/* Slippery grease shine markings */}
              <div className="w-1.5 h-16 bg-black/40 rounded-full" />
              <div className="w-1.5 h-20 bg-black/40 rounded-full" />
              <div className="w-1.5 h-16 bg-black/40 rounded-full" />

              {/* Prize checkpoints on the pole */}
              {prizes.map((pz, idx) => (
                <div
                  key={idx}
                  className="absolute left-16 sm:left-20 transition-all flex items-center gap-1.5 text-xs select-none"
                  style={{ bottom: `${pz.at}%` }}
                >
                  <span className="text-lg">{pz.icon}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      collectedPrizes.includes(pz.name)
                        ? "bg-emerald-900 text-emerald-300 border border-emerald-500"
                        : "bg-slate-900/80 text-slate-400 border border-slate-700"
                    }`}
                  >
                    {pz.name} ({pz.at}%)
                  </span>
                </div>
              ))}

              {/* Climbing Character with Team stack */}
              <div
                className="absolute left-1/2 -translate-x-1/2 transition-all duration-150 flex flex-col items-center select-none z-20"
                style={{
                  bottom: `${Math.max(4, heightProgress * 0.82)}%`,
                }}
              >
                {isTeamBoosting && (
                  <div className="px-2 py-0.5 rounded-full bg-cyan-400 text-slate-950 font-extrabold text-[10px] mb-1 animate-bounce">
                    GOTONG ROYONG BOOST!
                  </div>
                )}
                {/* Climber avatar */}
                <div className="text-3xl sm:text-4xl filter drop-shadow-xl animate-pulse">
                  🧑‍🤝‍🧑
                </div>
                <div className="text-xl -mt-2">🏋️</div>
              </div>
            </div>
          </div>

          {/* Dual Action Controls: LEFT HAND - TEAM BOOST - RIGHT HAND */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <button
              id="btn-panjat-left"
              onClick={() => handleClimbTap("left")}
              className={`py-5 sm:py-6 rounded-2xl font-black text-base sm:text-lg shadow-xl border-2 flex flex-col items-center justify-center gap-1 transition-transform active:scale-90 ${
                lastTappedHand === "left"
                  ? "bg-slate-800 text-slate-400 border-slate-700 opacity-80"
                  : "bg-gradient-to-br from-emerald-600 to-teal-700 text-white border-emerald-300 hover:from-emerald-500"
              }`}
            >
              <ArrowLeft className="w-6 h-6" />
              <span>TANGAN KIRI</span>
            </button>

            <button
              id="btn-panjat-boost"
              onClick={handleTeamBoost}
              disabled={teamBoostsLeft <= 0 || isTeamBoosting}
              className="py-5 sm:py-6 rounded-2xl bg-gradient-to-br from-cyan-600 to-blue-700 hover:from-cyan-500 hover:to-blue-600 text-white font-black text-xs sm:text-sm shadow-xl border-2 border-cyan-300 flex flex-col items-center justify-center gap-1 transition-transform active:scale-95 disabled:opacity-40"
            >
              <Users className="w-5 h-5" />
              <span>DORONG TIM ({teamBoostsLeft})</span>
            </button>

            <button
              id="btn-panjat-right"
              onClick={() => handleClimbTap("right")}
              className={`py-5 sm:py-6 rounded-2xl font-black text-base sm:text-lg shadow-xl border-2 flex flex-col items-center justify-center gap-1 transition-transform active:scale-90 ${
                lastTappedHand === "right"
                  ? "bg-slate-800 text-slate-400 border-slate-700 opacity-80"
                  : "bg-gradient-to-br from-emerald-600 to-teal-700 text-white border-emerald-300 hover:from-emerald-500"
              }`}
            >
              <ArrowRight className="w-6 h-6" />
              <span>TANGAN KANAN</span>
            </button>
          </div>
        </div>
      ) : (
        /* Result Screen */
        <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-emerald-500/40 rounded-3xl p-6 sm:p-10 text-center shadow-2xl space-y-6">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-4xl shadow-xl border border-emerald-400/40">
            {hasWon ? "👑" : "🎋"}
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold uppercase">
              {hasWon ? "Puncak Berhasil Ditaklukkan!" : "Waktu Habis di Tengah Pohon"}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              {hasWon ? "Juara Panjat Pinang 17-an!" : "Perjuangan Hebat!"}
            </h2>
            <p className="text-slate-300 text-sm max-w-md mx-auto">
              {hasWon
                ? "Dengan kekompakan gotong royong dan ketahanan luar biasa, regumu sukses meraih hadiah tertinggi!"
                : "Pohon pinang memang sangat licin! Terus latih ritme tap tangan kiri dan kanan bergantian!"}
            </p>
          </div>

          {hasWon && (
            <div className="bg-slate-800/70 border border-slate-700 rounded-2xl p-5 max-w-md mx-auto grid grid-cols-2 gap-4">
              <div className="border-r border-slate-700">
                <span className="text-xs text-slate-400 block">Total Skor Panjat</span>
                <span className="text-3xl font-black text-amber-400">{score + 450}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Bintang Diperoleh</span>
                <span className="text-2xl font-black text-yellow-400">
                  {score + 450 >= 900 ? "★★★" : score + 450 >= 550 ? "★★☆" : "★☆☆"}
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <button
              onClick={() => {
                sound.playClick();
                startGame();
              }}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 flex items-center gap-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Panjat Lagi</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                onBack();
              }}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-extrabold text-sm shadow-lg shadow-red-950/40 border border-red-400/40 flex items-center gap-2 transition-all"
            >
              <span>Kembali ke Menu</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
