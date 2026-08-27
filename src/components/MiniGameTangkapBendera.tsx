import React, { useState, useEffect, useRef } from "react";
import {
  ChevronLeft,
  RotateCcw,
  Flag,
  Trophy,
  Zap,
  Clock,
  Heart,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { sound } from "../utils/audio";
import confetti from "canvas-confetti";

interface MiniGameTangkapBenderaProps {
  onBack: () => void;
  onFinishGame: (score: number, stars: number) => void;
}

interface FallingItem {
  id: number;
  x: number; // 5% to 95%
  y: number; // 0% to 100%
  speed: number;
  type: "flag" | "gold_flag" | "star" | "cracker" | "water_bomb";
  icon: string;
  points: number;
}

export const MiniGameTangkapBendera: React.FC<MiniGameTangkapBenderaProps> = ({
  onBack,
  onFinishGame,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);

  const [basketX, setBasketX] = useState(50); // percentage 5-95
  const [score, setScore] = useState(0);
  const [flagsCaught, setFlagsCaught] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const [lives, setLives] = useState(3);

  const itemsRef = useRef<FallingItem[]>([]);
  const nextItemIdRef = useRef(1);
  const animationFrameRef = useRef<number | null>(null);

  const startGame = () => {
    setIsPlaying(true);
    setIsGameOver(false);
    setBasketX(50);
    setScore(0);
    setFlagsCaught(0);
    setCombo(0);
    setMaxCombo(0);
    setTimeLeft(45);
    setLives(3);
    itemsRef.current = [];
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying || isGameOver) return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        setBasketX((prev) => Math.max(8, prev - 7));
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        setBasketX((prev) => Math.min(92, prev + 7));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, isGameOver]);

  // Main game loop: Spawning & Falling Items
  useEffect(() => {
    if (!isPlaying || isGameOver) return;

    // Timer Interval
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          finishGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Item Spawner Interval
    const spawner = setInterval(() => {
      const rand = Math.random();
      let type: FallingItem["type"] = "flag";
      let icon = "🇮🇩";
      let points = 20;

      if (rand < 0.5) {
        type = "flag";
        icon = "🇮🇩";
        points = 20;
      } else if (rand < 0.7) {
        type = "cracker";
        icon = "🍘";
        points = 30;
      } else if (rand < 0.85) {
        type = "star";
        icon = "⭐";
        points = 40;
      } else if (rand < 0.93) {
        type = "gold_flag";
        icon = "👑";
        points = 70;
      } else {
        type = "water_bomb";
        icon = "💣";
        points = -50;
      }

      const newItem: FallingItem = {
        id: nextItemIdRef.current++,
        x: 8 + Math.random() * 84,
        y: 0,
        speed: 0.8 + Math.random() * 0.9,
        type,
        icon,
        points,
      };

      itemsRef.current.push(newItem);
    }, 600);

    // Physics Animation Frame
    const updateFalling = () => {
      const updated: FallingItem[] = [];

      itemsRef.current.forEach((item) => {
        item.y += item.speed;

        // Catch collision near bottom (y > 80% and close to basketX)
        if (item.y >= 80 && item.y <= 92) {
          const dist = Math.abs(item.x - basketX);
          if (dist < 9) {
            // Caught!
            if (item.type === "water_bomb") {
              sound.playWrong();
              setLives((l) => {
                const nextL = l - 1;
                if (nextL <= 0) finishGame();
                return nextL;
              });
              setCombo(0);
              return;
            } else {
              sound.playCatch();
              setFlagsCaught((c) => c + 1);
              setCombo((c) => {
                const nextC = c + 1;
                if (nextC > maxCombo) setMaxCombo(nextC);
                return nextC;
              });

              const comboMultiplier = Math.min(3, 1 + Math.floor(combo / 5) * 0.5);
              const earned = Math.floor(item.points * comboMultiplier);
              setScore((s) => s + earned);
              return;
            }
          }
        }

        // Keep item if not off-screen
        if (item.y < 98) {
          updated.push(item);
        } else {
          // Missed positive item resets combo
          if (item.type !== "water_bomb") {
            setCombo(0);
          }
        }
      });

      itemsRef.current = updated;
      animationFrameRef.current = requestAnimationFrame(updateFalling);
    };

    animationFrameRef.current = requestAnimationFrame(updateFalling);

    return () => {
      clearInterval(timer);
      clearInterval(spawner);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isPlaying, isGameOver, basketX, combo, maxCombo]);

  const finishGame = () => {
    setIsPlaying(false);
    setIsGameOver(true);
    sound.playGrandFanfare();

    try {
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#dc2626", "#ffffff", "#f59e0b"],
      });
    } catch {
      // ignore
    }

    let stars = 1;
    if (score >= 600) stars = 3;
    else if (score >= 350) stars = 2;

    onFinishGame(score, stars);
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

        <span className="px-3 py-1 rounded-full bg-rose-600/20 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-1.5">
          <span>🇮🇩</span>
          <span>Tangkap Bendera Merah Putih</span>
        </span>
      </div>

      {!isPlaying && !isGameOver ? (
        /* Intro Screen */
        <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-rose-500/40 rounded-3xl p-6 sm:p-10 text-center shadow-2xl space-y-6">
          <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-rose-600 to-red-700 flex items-center justify-center text-5xl shadow-xl shadow-rose-950/50 border border-rose-400/40">
            🇮🇩
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="text-2xl sm:text-4xl font-black text-white">
              Tangkap Bendera Merah Putih
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Kumpulkan sebanyak mungkin Bendera Sang Saka, lencana garuda emas, dan krupuk yang
              jatuh dari langit kemerdekaan! Jaga combo streak dan hindari bom air!
            </p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 max-w-md mx-auto grid grid-cols-2 gap-3 text-xs text-left">
            <div className="flex items-center gap-2 text-red-300 font-bold">
              <span className="text-lg">🇮🇩</span>
              <span>Bendera: +20 Poin</span>
            </div>
            <div className="flex items-center gap-2 text-amber-300 font-bold">
              <span className="text-lg">👑</span>
              <span>Mahkota Emas: +70 Poin</span>
            </div>
            <div className="flex items-center gap-2 text-cyan-300 font-bold">
              <span className="text-lg">⚡</span>
              <span>Combo Streak Multiplier</span>
            </div>
            <div className="flex items-center gap-2 text-rose-400 font-bold">
              <span className="text-lg">💣</span>
              <span>Hindari Bom Air (-Nyawa)</span>
            </div>
          </div>

          <button
            id="btn-start-tangkap-bendera"
            onClick={() => {
              sound.playClick();
              startGame();
            }}
            className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 text-white font-black text-base shadow-xl shadow-rose-950/50 border border-rose-400/40 transition-all hover:scale-105 active:scale-95"
          >
            Mulai Tangkap Bendera!
          </button>
        </div>
      ) : isPlaying ? (
        /* Active Catcher Stage */
        <div className="space-y-4">
          {/* HUD Bar */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            {/* Score & Caught count */}
            <div className="flex items-center gap-2">
              <div className="bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700 font-black text-amber-400 text-base">
                Skor: {score}
              </div>
              <span className="text-slate-400 font-semibold">🇮🇩 {flagsCaught} Terkumpul</span>
            </div>

            {/* Streak Multiplier */}
            {combo > 2 && (
              <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500 text-slate-950 font-black text-xs animate-bounce">
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>{combo}x STREAK COMBO!</span>
              </div>
            )}

            {/* Lives */}
            <div className="flex items-center gap-1">
              {[1, 2, 3].map((hIdx) => (
                <Heart
                  key={hIdx}
                  className={`w-4 h-4 ${
                    hIdx <= lives ? "text-red-500 fill-red-500" : "text-slate-700 fill-slate-800"
                  }`}
                />
              ))}
            </div>

            {/* Timer */}
            <div className="bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700 font-bold text-slate-200 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-red-400" />
              <span>{timeLeft}s</span>
            </div>
          </div>

          {/* Falling Items Game Arena */}
          <div
            className="relative w-full h-80 sm:h-96 bg-gradient-to-b from-sky-950 via-slate-900 to-rose-950/80 rounded-3xl border-2 border-rose-500/30 overflow-hidden shadow-2xl cursor-pointer select-none"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickPercent = ((e.clientX - rect.left) / rect.width) * 100;
              setBasketX(Math.max(8, Math.min(92, clickPercent)));
            }}
          >
            {/* Top patriotic bunting */}
            <div className="absolute top-2 left-0 right-0 flex justify-around text-sm opacity-30">
              <span>🇮🇩</span>
              <span>⭐</span>
              <span>🇮🇩</span>
              <span>⭐</span>
              <span>🇮🇩</span>
              <span>⭐</span>
            </div>

            {/* Falling items */}
            {itemsRef.current.map((item) => (
              <div
                key={item.id}
                className="absolute transition-transform text-3xl sm:text-4xl drop-shadow-lg"
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                {item.icon}
              </div>
            ))}

            {/* Catcher Basket / Pejuang Basket at bottom */}
            <div
              className="absolute bottom-4 transition-all duration-75 flex flex-col items-center pointer-events-none"
              style={{
                left: `${basketX}%`,
                transform: "translateX(-50%)",
              }}
            >
              <div className="text-3xl sm:text-4xl animate-bounce">🧺</div>
              <div className="px-2 py-0.5 rounded-full bg-red-600 text-white font-extrabold text-[9px] border border-white -mt-1">
                PEJUANG 17-AN
              </div>
            </div>
          </div>

          {/* Left / Right Controls for mobile */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              id="btn-catch-left"
              onClick={() => setBasketX((prev) => Math.max(8, prev - 12))}
              className="py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold text-base border border-slate-700 flex items-center justify-center gap-2 transition-transform active:scale-95"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>GESER KIRI (A)</span>
            </button>

            <button
              id="btn-catch-right"
              onClick={() => setBasketX((prev) => Math.min(92, prev + 12))}
              className="py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold text-base border border-slate-700 flex items-center justify-center gap-2 transition-transform active:scale-95"
            >
              <span>GESER KANAN (D)</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      ) : (
        /* Result Screen */
        <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-rose-500/40 rounded-3xl p-6 sm:p-10 text-center shadow-2xl space-y-6">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-rose-600 to-red-700 flex items-center justify-center text-4xl shadow-xl border border-rose-400/40">
            🇮🇩
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-bold uppercase">
              Waktu Habis!
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              Koleksi Sang Saka Selesai!
            </h2>
            <p className="text-slate-300 text-sm max-w-md mx-auto">
              Kamu berhasil mengumpulkan {flagsCaught} Bendera Merah Putih dengan max streak {maxCombo}
              x!
            </p>
          </div>

          <div className="bg-slate-800/70 border border-slate-700 rounded-2xl p-5 max-w-md mx-auto grid grid-cols-2 gap-4">
            <div className="border-r border-slate-700">
              <span className="text-xs text-slate-400 block">Total Skor Tangkap</span>
              <span className="text-3xl font-black text-amber-400">{score}</span>
            </div>
            <div>
              <span className="text-xs text-slate-400 block">Bintang Diperoleh</span>
              <span className="text-2xl font-black text-yellow-400">
                {score >= 600 ? "★★★" : score >= 350 ? "★★☆" : "★☆☆"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <button
              onClick={() => {
                sound.playClick();
                startGame();
              }}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 flex items-center gap-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Main Lagi</span>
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
