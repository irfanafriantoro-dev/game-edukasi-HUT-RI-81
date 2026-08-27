import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  RotateCcw,
  Sparkles,
  Check,
  HelpCircle,
  BookOpen,
  ArrowRight,
  Shuffle,
  Delete,
  Loader2,
  Trophy,
} from "lucide-react";
import { WordScrambleItem } from "../types";
import { INITIAL_WORD_PUZZLES } from "../data/independenceData";
import { sound } from "../utils/audio";
import confetti from "canvas-confetti";

interface MiniGameSusunKataProps {
  onBack: () => void;
  onFinishGame: (score: number, stars: number) => void;
  onOpenAskAI: (contextText?: string) => void;
}

interface LetterTile {
  id: number;
  char: string;
  isUsed: boolean;
}

export const MiniGameSusunKata: React.FC<MiniGameSusunKataProps> = ({
  onBack,
  onFinishGame,
  onOpenAskAI,
}) => {
  const [puzzles, setPuzzles] = useState<WordScrambleItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [availableTiles, setAvailableTiles] = useState<LetterTile[]>([]);
  const [selectedTiles, setSelectedTiles] = useState<LetterTile[]>([]);
  const [isWordSolved, setIsWordSolved] = useState(false);
  const [isWordWrong, setIsWordWrong] = useState(false);
  const [score, setScore] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [aiHint, setAiHint] = useState<string | null>(null);
  const [isLoadingHint, setIsLoadingHint] = useState(false);

  const currentPuzzle = puzzles[currentIndex];

  useEffect(() => {
    startNewGame();
  }, []);

  const startNewGame = () => {
    const shuffledPuzzles = [...INITIAL_WORD_PUZZLES].sort(() => 0.5 - Math.random()).slice(0, 6);
    setPuzzles(shuffledPuzzles);
    setCurrentIndex(0);
    setScore(0);
    setSolvedCount(0);
    setIsGameOver(false);
    loadPuzzle(shuffledPuzzles[0]);
  };

  const loadPuzzle = (puzzle: WordScrambleItem) => {
    if (!puzzle) return;
    setIsWordSolved(false);
    setIsWordWrong(false);
    setAiHint(null);
    setSelectedTiles([]);

    const chars = puzzle.scrambled.split("");
    const tiles: LetterTile[] = chars.map((ch, idx) => ({
      id: idx,
      char: ch,
      isUsed: false,
    }));
    setAvailableTiles(tiles);
  };

  // Add letter tile to answer
  const handleSelectTile = (tile: LetterTile) => {
    if (isWordSolved || tile.isUsed) return;
    sound.playClick();

    setAvailableTiles((prev) =>
      prev.map((t) => (t.id === tile.id ? { ...t, isUsed: true } : t))
    );
    setSelectedTiles((prev) => [...prev, tile]);
    setIsWordWrong(false);
  };

  // Return slotted letter back to pool
  const handleRemoveSlottedTile = (index: number) => {
    if (isWordSolved) return;
    sound.playClick();

    const tile = selectedTiles[index];
    if (!tile) return;

    setAvailableTiles((prev) =>
      prev.map((t) => (t.id === tile.id ? { ...t, isUsed: false } : t))
    );
    setSelectedTiles((prev) => prev.filter((_, idx) => idx !== index));
    setIsWordWrong(false);
  };

  // Backspace last letter
  const handleBackspace = () => {
    if (selectedTiles.length === 0 || isWordSolved) return;
    handleRemoveSlottedTile(selectedTiles.length - 1);
  };

  // Shuffle available letters
  const handleShuffle = () => {
    sound.playClick();
    setAvailableTiles((prev) => [...prev].sort(() => 0.5 - Math.random()));
  };

  // Auto-check whenever answer slots are full
  useEffect(() => {
    if (!currentPuzzle || isWordSolved) return;

    if (selectedTiles.length === currentPuzzle.word.length) {
      const userWord = selectedTiles.map((t) => t.char).join("");
      if (userWord === currentPuzzle.word) {
        // Correct!
        sound.playCorrect();
        setIsWordSolved(true);
        const earned = currentPuzzle.difficulty === "sulit" ? 150 : 100;
        setScore((prev) => prev + earned);
        setSolvedCount((prev) => prev + 1);
      } else {
        // Wrong
        sound.playWrong();
        setIsWordWrong(true);
      }
    }
  }, [selectedTiles, currentPuzzle, isWordSolved]);

  const handleNextWord = () => {
    sound.playClick();
    if (currentIndex + 1 < puzzles.length) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      loadPuzzle(puzzles[nextIdx]);
    } else {
      finishGame();
    }
  };

  const finishGame = () => {
    setIsGameOver(true);
    sound.playGrandFanfare();
    try {
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#3b82f6", "#dc2626", "#ffffff", "#f59e0b"],
      });
    } catch {
      // ignore
    }

    let stars = 1;
    if (score >= 500) stars = 3;
    else if (score >= 300) stars = 2;

    onFinishGame(score, stars);
  };

  // Request AI Clue from Gemini
  const handleRequestAIHint = async () => {
    if (isLoadingHint || !currentPuzzle) return;
    setIsLoadingHint(true);
    sound.playClick();

    try {
      const res = await fetch("/api/gemini/word-hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: currentPuzzle.word,
          category: currentPuzzle.category,
        }),
      });

      const data = await res.json();
      if (data.hint) {
        setAiHint(data.hint);
        sound.playCatch();
      }
    } catch (err) {
      console.error("AI hint error:", err);
      setAiHint(`Kata ini memiliki ${currentPuzzle.word.length} huruf dan berkaitan dengan ${currentPuzzle.category}.`);
    } finally {
      setIsLoadingHint(false);
    }
  };

  if (!currentPuzzle && !isGameOver) {
    return <div className="p-12 text-center text-slate-400">Memuat teka-teki kata...</div>;
  }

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

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-blue-600/20 border border-blue-500/30 text-blue-300 text-xs font-bold flex items-center gap-1.5">
            <span>🔤</span>
            <span>Susun Kata Kemerdekaan</span>
          </span>
        </div>
      </div>

      {!isGameOver ? (
        <div className="space-y-6">
          {/* Header Status */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase">Kata:</span>
              <span className="px-2.5 py-0.5 rounded-lg bg-slate-800 text-white font-extrabold text-sm border border-slate-700">
                {currentIndex + 1} / {puzzles.length}
              </span>
              <span className="text-xs text-blue-400 font-semibold hidden xs:inline">
                • {currentPuzzle.category}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700 font-black text-amber-400 text-sm">
                Skor: {score}
              </div>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-xl border border-emerald-500/30">
                {solvedCount} Terjawab
              </span>
            </div>
          </div>

          {/* Puzzle Box */}
          <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-blue-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            {/* Clue and Category Header */}
            <div className="space-y-2 text-center max-w-xl mx-auto">
              <span className="inline-block px-3 py-1 rounded-full bg-blue-950 text-blue-300 border border-blue-500/40 text-xs font-bold uppercase tracking-wider">
                Petunjuk Sejarah
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-200 leading-relaxed">
                "{currentPuzzle.clue}"
              </h3>
            </div>

            {/* AI Hint Section if requested */}
            {aiHint && (
              <div className="bg-amber-950/40 border border-amber-500/40 rounded-2xl p-3.5 text-xs text-amber-200 flex items-start gap-2.5 max-w-xl mx-auto animate-fadeIn">
                <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-amber-300">Petunjuk Tambahan AI:</span>
                  <p className="leading-relaxed">{aiHint}</p>
                </div>
              </div>
            )}

            {/* Selected Letters Slots */}
            <div className="flex flex-wrap justify-center items-center gap-2 sm:gap-2.5 min-h-[60px] p-3 bg-slate-950/60 rounded-2xl border border-slate-800">
              {Array.from({ length: currentPuzzle.word.length }).map((_, idx) => {
                const tile = selectedTiles[idx];
                return (
                  <button
                    key={idx}
                    onClick={() => handleRemoveSlottedTile(idx)}
                    disabled={isWordSolved || !tile}
                    className={`w-11 h-12 sm:w-13 sm:h-14 rounded-2xl font-black text-lg sm:text-xl flex items-center justify-center border-2 transition-all ${
                      tile
                        ? isWordSolved
                          ? "bg-emerald-600 text-white border-emerald-400 shadow-lg shadow-emerald-950/50"
                          : isWordWrong
                          ? "bg-red-900 text-white border-red-500 animate-shake"
                          : "bg-slate-800 text-amber-300 border-amber-500/60 shadow-md active:scale-95"
                        : "bg-slate-900/60 border-dashed border-slate-700 text-transparent"
                    }`}
                  >
                    {tile ? tile.char : ""}
                  </button>
                );
              })}
            </div>

            {/* Wrong Message feedback */}
            {isWordWrong && (
              <p className="text-center text-xs font-bold text-red-400 animate-pulse">
                Susunan huruf belum tepat! Klik huruf untuk mengembalikannya atau tekan tombol hapus.
              </p>
            )}

            {/* Available Letter Tiles Pool */}
            {!isWordSolved && (
              <div className="space-y-4">
                <div className="flex flex-wrap justify-center items-center gap-2 sm:gap-3">
                  {availableTiles.map((tile) => (
                    <button
                      key={tile.id}
                      onClick={() => handleSelectTile(tile)}
                      disabled={tile.isUsed}
                      className={`w-11 h-12 sm:w-13 sm:h-14 rounded-2xl font-black text-lg sm:text-xl flex items-center justify-center border-2 transition-all active:scale-90 ${
                        tile.isUsed
                          ? "opacity-20 border-slate-800 bg-slate-900 pointer-events-none"
                          : "bg-gradient-to-br from-slate-800 to-slate-700 text-white border-slate-600 hover:border-blue-400 shadow-lg hover:scale-105"
                      }`}
                    >
                      {tile.char}
                    </button>
                  ))}
                </div>

                {/* Auxiliary Controls: Backspace, Shuffle, AI Hint */}
                <div className="flex flex-wrap justify-center items-center gap-2 pt-2">
                  <button
                    onClick={handleBackspace}
                    disabled={selectedTiles.length === 0}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 flex items-center gap-1.5 transition-colors disabled:opacity-40"
                  >
                    <Delete className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>

                  <button
                    onClick={handleShuffle}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 flex items-center gap-1.5 transition-colors"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Acak Huruf</span>
                  </button>

                  <button
                    onClick={handleRequestAIHint}
                    disabled={isLoadingHint || !!aiHint}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-600/80 to-amber-700/80 hover:from-amber-500 hover:to-amber-600 text-white text-xs font-bold border border-amber-400/40 flex items-center gap-1.5 shadow-md transition-all disabled:opacity-50"
                  >
                    {isLoadingHint ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                    )}
                    <span>Petunjuk AI Guru</span>
                  </button>
                </div>
              </div>
            )}

            {/* Solved Celebration and Next Button */}
            {isWordSolved && (
              <div className="bg-emerald-950/70 border border-emerald-500/50 rounded-2xl p-5 text-center space-y-3 animate-fadeIn">
                <div className="flex items-center justify-center gap-2 text-emerald-300 font-extrabold text-sm sm:text-base">
                  <Check className="w-5 h-5 text-emerald-400" />
                  <span>HEBAT! Kata "{currentPuzzle.word}" Berhasil Disusun!</span>
                </div>
                <p className="text-xs text-slate-300 max-w-md mx-auto">{currentPuzzle.clue}</p>

                <button
                  id="btn-next-susun-kata"
                  onClick={handleNextWord}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-sm shadow-lg border border-emerald-300 flex items-center justify-center gap-2 mx-auto transition-transform active:scale-95"
                >
                  <span>
                    {currentIndex + 1 < puzzles.length ? "Lanjut Kata Berikutnya" : "Lihat Hasil"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Result Screen */
        <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-blue-500/40 rounded-3xl p-6 sm:p-10 text-center shadow-2xl space-y-6">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-4xl shadow-xl border border-blue-400/40">
            🏆
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-blue-600/30 text-blue-300 border border-blue-500/40 text-xs font-bold uppercase">
              Susun Kata Selesai!
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white">Pujangga Kemerdekaan!</h2>
            <p className="text-slate-300 text-sm max-w-md mx-auto">
              Kamu berhasil menyusun istilah-istilah kebangsaan dan nilai luhur Pancasila dengan
              sangat baik!
            </p>
          </div>

          <div className="bg-slate-800/70 border border-slate-700 rounded-2xl p-5 max-w-md mx-auto grid grid-cols-2 gap-4">
            <div className="border-r border-slate-700">
              <span className="text-xs text-slate-400 block">Total Skor Susun Kata</span>
              <span className="text-3xl font-black text-amber-400">{score}</span>
            </div>
            <div>
              <span className="text-xs text-slate-400 block">Bintang Diperoleh</span>
              <span className="text-2xl font-black text-yellow-400">
                {score >= 500 ? "★★★" : score >= 300 ? "★★☆" : "★☆☆"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <button
              onClick={() => {
                sound.playClick();
                startNewGame();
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
