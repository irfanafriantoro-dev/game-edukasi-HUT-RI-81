import React, { useState, useEffect, useRef } from "react";
import {
  ChevronLeft,
  RotateCcw,
  Zap,
  Flag,
  Heart,
  Trophy,
  ArrowUp,
  Flame,
  Award,
} from "lucide-react";
import { sound } from "../utils/audio";
import confetti from "canvas-confetti";

interface MiniGameBalapKarungProps {
  onBack: () => void;
  onFinishGame: (score: number, stars: number) => void;
}

interface Obstacle {
  x: number;
  type: "rock" | "mud" | "chicken" | "cracker" | "flag";
  passed: boolean;
  collected?: boolean;
}

export const MiniGameBalapKarung: React.FC<MiniGameBalapKarungProps> = ({
  onBack,
  onFinishGame,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [hasWon, setHasWon] = useState(false);

  // Player state
  const [distance, setDistance] = useState(0); // 0 to 100 meters
  const [playerY, setPlayerY] = useState(0); // 0 is ground, > 0 is jumping height
  const [isJumping, setIsJumping] = useState(false);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(0); // speed factor
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [boostActive, setBoostActive] = useState(false);
  const [combo, setCombo] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const obstaclesRef = useRef<Obstacle[]>([]);
  const jumpVelocityRef = useRef(0);
  const gravity = 0.55;

  const TRACK_LENGTH = 100; // 100 meters

  // Start new race
  const startGame = () => {
    setIsPlaying(true);
    setIsGameOver(false);
    setHasWon(false);
    setDistance(0);
    setPlayerY(0);
    setIsJumping(false);
    setLives(3);
    setScore(0);
    setSpeed(1.2);
    setTimeElapsed(0);
    setBoostActive(false);
    setCombo(0);

    // Generate random obstacles along 10-95 meters
    const obs: Obstacle[] = [];
    for (let d = 15; d < 95; d += 9 + Math.random() * 8) {
      const rand = Math.random();
      if (rand < 0.35) {
        obs.push({ x: d, type: "rock", passed: false });
      } else if (rand < 0.6) {
        obs.push({ x: d, type: "mud", passed: false });
      } else if (rand < 0.75) {
        obs.push({ x: d, type: "chicken", passed: false });
      } else if (rand < 0.9) {
        obs.push({ x: d, type: "cracker", passed: false });
      } else {
        obs.push({ x: d, type: "flag", passed: false });
      }
    }
    obstaclesRef.current = obs;
  };

  // Jump Trigger
  const handleJump = () => {
    if (!isPlaying || isGameOver || hasWon) return;

    if (!isJumping) {
      setIsJumping(true);
      jumpVelocityRef.current = boostActive ? 14 : 11.5;
      sound.playJump();
      setCombo((prev) => prev + 1);
    }
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        handleJump();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, isGameOver, hasWon, isJumping, boostActive]);

  // Main Game Loop
  useEffect(() => {
    if (!isPlaying || isGameOver || hasWon) return;

    const timerInterval = setInterval(() => {
      setTimeElapsed((prev) => prev + 0.1);
    }, 100);

    let currentDist = distance;
    let curY = playerY;
    let curLives = lives;
    let curScore = score;

    const updatePhysics = () => {
      // Advance distance
      const advanceRate = boostActive ? 0.38 : 0.22;
      currentDist += advanceRate;

      // Handle jumping physics
      if (jumpVelocityRef.current !== 0 || curY > 0) {
        curY += jumpVelocityRef.current;
        jumpVelocityRef.current -= gravity;

        if (curY <= 0) {
          curY = 0;
          jumpVelocityRef.current = 0;
          setIsJumping(false);
        }
      }

      // Check collision with obstacles
      obstaclesRef.current.forEach((obs) => {
        const distDiff = Math.abs(obs.x - currentDist);

        // Near obstacle
        if (distDiff < 1.4 && !obs.passed && !obs.collected) {
          if (obs.type === "rock" || obs.type === "chicken") {
            // Must jump high enough (> 20px) to clear
            if (curY < 22) {
              // Hit obstacle
              obs.passed = true;
              sound.playWrong();
              curLives -= 1;
              setLives(curLives);
              setCombo(0);
              if (curLives <= 0) {
                endGame(false, curScore);
              }
            } else {
              // Successfully cleared
              obs.passed = true;
              curScore += 50;
              setScore(curScore);
            }
          } else if (obs.type === "mud") {
            if (curY < 15) {
              obs.passed = true;
              sound.playSlip();
              // Slow down temporarily
            }
          } else if (obs.type === "cracker") {
            // Collect cracker bonus
            obs.collected = true;
            sound.playCatch();
            curScore += 80;
            setScore(curScore);
            setBoostActive(true);
            setTimeout(() => setBoostActive(false), 2500);
          } else if (obs.type === "flag") {
            // Collect flag bonus
            obs.collected = true;
            sound.playCatch();
            curScore += 120;
            setScore(curScore);
          }
        }
      });

      // Update states
      setDistance(currentDist);
      setPlayerY(curY);

      // Check finish line (100m)
      if (currentDist >= TRACK_LENGTH) {
        const timeBonus = Math.max(0, Math.floor((30 - timeElapsed) * 20));
        const finalScore = curScore + 300 + timeBonus + curLives * 100;
        endGame(true, finalScore);
        return;
      }

      animationFrameRef.current = requestAnimationFrame(updatePhysics);
    };

    animationFrameRef.current = requestAnimationFrame(updatePhysics);

    return () => {
      clearInterval(timerInterval);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isPlaying, isGameOver, hasWon, boostActive, distance, playerY, lives, score, timeElapsed]);

  const endGame = (won: boolean, finalScore: number) => {
    setIsPlaying(false);
    setIsGameOver(true);
    setHasWon(won);

    if (won) {
      sound.playGrandFanfare();
      try {
        confetti({
          particleCount: 90,
          spread: 80,
          origin: { y: 0.6 },
          colors: ["#dc2626", "#f59e0b", "#ffffff"],
        });
      } catch {
        // ignore
      }

      let stars = 1;
      if (finalScore >= 650) stars = 3;
      else if (finalScore >= 400) stars = 2;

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

        <span className="px-3 py-1 rounded-full bg-amber-600/20 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1.5">
          <span>🏃‍♂️</span>
          <span>Lomba Balap Karung 17 Agustus</span>
        </span>
      </div>

      {!isPlaying && !isGameOver ? (
        /* Intro / Ready Screen */
        <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-amber-500/40 rounded-3xl p-6 sm:p-10 text-center shadow-2xl space-y-6">
          <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-amber-600 to-red-600 flex items-center justify-center text-5xl shadow-xl shadow-amber-950/50 border border-amber-400/40">
            🏃‍♂️
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="text-2xl sm:text-4xl font-black text-white">Lomba Balap Karung</h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Kendalikan pejuang melompat dengan karung goni! Lewati bebatuan, ayam yang melintas,
              dan kumpulkan krupuk penambah kecepatan hingga garis finis 100 meter!
            </p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 max-w-md mx-auto grid grid-cols-2 gap-3 text-xs text-left">
            <div className="flex items-center gap-2 text-slate-300">
              <span className="text-lg">⌨️</span>
              <span>Spasi / Panah Atas: Lompat</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <span className="text-lg">📱</span>
              <span>Tombol Lompat Layar</span>
            </div>
            <div className="flex items-center gap-2 text-amber-300 font-bold">
              <span className="text-lg">🍘</span>
              <span>Krupuk: Speed Booster!</span>
            </div>
            <div className="flex items-center gap-2 text-red-300 font-bold">
              <span className="text-lg">🇮🇩</span>
              <span>Bendera: +120 Poin</span>
            </div>
          </div>

          <button
            id="btn-start-balap-karung"
            onClick={() => {
              sound.playClick();
              startGame();
            }}
            className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-white font-black text-base shadow-xl shadow-red-950/50 border border-amber-400/40 transition-all hover:scale-105 active:scale-95"
          >
            Mulai Balap Karung!
          </button>
        </div>
      ) : isPlaying ? (
        /* Active Game Arena */
        <div className="space-y-4">
          {/* Game HUD Bar */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            {/* Distance Progress */}
            <div className="flex items-center gap-2">
              <Flag className="w-4 h-4 text-red-400" />
              <span className="font-bold text-slate-300">Jarak:</span>
              <span className="font-black text-white text-base">
                {Math.min(100, Math.floor(distance))}m / 100m
              </span>
            </div>

            {/* Lives */}
            <div className="flex items-center gap-1">
              <span className="text-slate-400 text-xs font-semibold mr-1">Nyawa:</span>
              {[1, 2, 3].map((heartIdx) => (
                <Heart
                  key={heartIdx}
                  className={`w-4 h-4 ${
                    heartIdx <= lives
                      ? "text-red-500 fill-red-500"
                      : "text-slate-700 fill-slate-800"
                  }`}
                />
              ))}
            </div>

            {/* Boost Active Indicator */}
            {boostActive && (
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500 text-slate-950 font-black text-xs animate-pulse">
                <Flame className="w-3.5 h-3.5 fill-current" />
                <span>BOOSTER KRUPUK!</span>
              </div>
            )}

            {/* Score */}
            <div className="bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700 font-extrabold text-amber-400">
              Skor: {score}
            </div>
          </div>

          {/* 100m Progress Indicator */}
          <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-700">
            <div
              className="h-full bg-gradient-to-r from-red-600 via-amber-500 to-emerald-400 transition-all duration-100 rounded-full"
              style={{ width: `${Math.min(100, (distance / TRACK_LENGTH) * 100)}%` }}
            />
          </div>

          {/* Interactive 2D Stage Canvas */}
          <div className="relative w-full h-64 sm:h-80 bg-gradient-to-b from-sky-900 via-slate-900 to-amber-950/80 rounded-3xl border-2 border-amber-500/30 overflow-hidden shadow-2xl flex flex-col justify-end p-4">
            {/* Background village huts & 17 bunting */}
            <div className="absolute top-2 left-0 right-0 flex justify-around text-base opacity-40 select-none">
              <span>🇮🇩</span>
              <span>⭐</span>
              <span>🇮🇩</span>
              <span>⭐</span>
              <span>🇮🇩</span>
              <span>⭐</span>
              <span>🇮🇩</span>
            </div>

            {/* Finish Line Arch at the end */}
            <div
              className="absolute bottom-10 transition-all pointer-events-none"
              style={{
                left: `${Math.max(10, 100 - (TRACK_LENGTH - distance) * 8)}%`,
              }}
            >
              <div className="flex flex-col items-center">
                <div className="px-3 py-0.5 rounded bg-red-600 text-white font-extrabold text-[10px] shadow-md border border-white">
                  GARIS FINIS 100M
                </div>
                <div className="w-1.5 h-28 bg-red-500 border border-white" />
              </div>
            </div>

            {/* Obstacles along track relative to distance */}
            {obstaclesRef.current.map((obs, idx) => {
              const screenX = 25 + (obs.x - distance) * 7.5; // percentage across screen
              if (screenX < -15 || screenX > 115) return null;

              return (
                <div
                  key={idx}
                  className="absolute bottom-12 transition-transform select-none"
                  style={{ left: `${screenX}%` }}
                >
                  {obs.type === "rock" && <span className="text-2xl drop-shadow-md">🪨</span>}
                  {obs.type === "chicken" && <span className="text-2xl animate-bounce">🐔</span>}
                  {obs.type === "mud" && <span className="text-2xl opacity-80">💧</span>}
                  {obs.type === "cracker" && !obs.collected && (
                    <span className="text-2xl animate-pulse drop-shadow-lg">🍘</span>
                  )}
                  {obs.type === "flag" && !obs.collected && (
                    <span className="text-2xl animate-bounce drop-shadow-lg">🇮🇩</span>
                  )}
                </div>
              );
            })}

            {/* Track Ground */}
            <div className="absolute bottom-0 left-0 right-0 h-12 bg-amber-900 border-t-4 border-amber-600 flex items-center justify-between px-4">
              <div className="w-full border-b-2 border-dashed border-amber-400/40" />
            </div>

            {/* Jumping Player Character */}
            <div
              className="absolute left-20 transition-all select-none flex flex-col items-center"
              style={{
                bottom: `${48 + playerY * 3.2}px`,
              }}
            >
              <div className="relative">
                {/* Sweat/Booster dust effect */}
                {isJumping && (
                  <div className="absolute -bottom-2 -left-2 text-xs opacity-60">💨</div>
                )}
                {/* Character in sack */}
                <div className="text-4xl sm:text-5xl filter drop-shadow-xl animate-bounce">
                  🧑‍🌾
                </div>
                {/* Goni Sack badge */}
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 bg-amber-800 text-[9px] text-amber-100 rounded font-black border border-amber-600">
                  GONI
                </div>
              </div>
            </div>
          </div>

          {/* Big Jump Touch Button for mobile */}
          <div className="pt-2">
            <button
              id="btn-balap-jump"
              onClick={handleJump}
              className="w-full py-5 rounded-2xl bg-gradient-to-r from-red-600 via-amber-500 to-red-600 hover:from-red-500 hover:to-amber-400 text-white font-black text-xl shadow-2xl shadow-red-950/60 border-2 border-amber-300 flex items-center justify-center gap-3 transition-transform active:scale-95 select-none"
            >
              <ArrowUp className="w-6 h-6 animate-bounce" />
              <span>LOMPAT SEKARANG! (SPASI)</span>
              <ArrowUp className="w-6 h-6 animate-bounce" />
            </button>
          </div>
        </div>
      ) : (
        /* Result Screen */
        <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-amber-500/40 rounded-3xl p-6 sm:p-10 text-center shadow-2xl space-y-6">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-amber-600 to-red-600 flex items-center justify-center text-4xl shadow-xl border border-amber-400/40">
            {hasWon ? "🏁" : "💥"}
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-amber-600/30 text-amber-300 border border-amber-500/40 text-xs font-bold uppercase">
              {hasWon ? "Capai Garis Finis!" : "Terjatuh di Lintasan"}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              {hasWon ? "Juara Balap Karung!" : "Belum Berhasil Finis"}
            </h2>
            <p className="text-slate-300 text-sm max-w-md mx-auto">
              {hasWon
                ? "Semangat pantang menyerahmu membawa langkah karung goni melesat hingga 100 meter!"
                : "Jangan berkecil hati! Kunci kemenangan balap karung adalah ritme lompatan yang tepat!"}
            </p>
          </div>

          {hasWon && (
            <div className="bg-slate-800/70 border border-slate-700 rounded-2xl p-5 max-w-md mx-auto grid grid-cols-2 gap-4">
              <div className="border-r border-slate-700">
                <span className="text-xs text-slate-400 block">Total Skor Balap</span>
                <span className="text-3xl font-black text-amber-400">{score}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Bintang Diperoleh</span>
                <span className="text-2xl font-black text-yellow-400">
                  {score >= 650 ? "★★★" : score >= 400 ? "★★☆" : "★☆☆"}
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
              <span>Coba Lagi</span>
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
