import React, { useState, useEffect } from "react";
import {
  Brain,
  HelpCircle,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Check,
  X,
  Clock,
  Zap,
  BookOpen,
  Award,
  ChevronLeft,
  Loader2,
} from "lucide-react";
import { QuizQuestion } from "../types";
import { INITIAL_QUIZ_QUESTIONS } from "../data/independenceData";
import { sound } from "../utils/audio";
import confetti from "canvas-confetti";

interface MiniGameQuizProps {
  onBack: () => void;
  onFinishGame: (score: number, stars: number) => void;
  onOpenAskAI: (contextText?: string) => void;
}

export const MiniGameQuiz: React.FC<MiniGameQuizProps> = ({
  onBack,
  onFinishGame,
  onOpenAskAI,
}) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(18);
  const [isGameOver, setIsGameOver] = useState(false);
  const [hiddenOptions, setHiddenOptions] = useState<number[]>([]);
  const [lifeline5050Used, setLifeline5050Used] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // Initialize randomized questions
  useEffect(() => {
    startNewGame();
  }, []);

  const startNewGame = () => {
    const shuffled = [...INITIAL_QUIZ_QUESTIONS].sort(() => 0.5 - Math.random()).slice(0, 8);
    setQuestions(shuffled);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setTimeLeft(18);
    setIsGameOver(false);
    setHiddenOptions([]);
    setLifeline5050Used(false);
  };

  // Timer tick
  useEffect(() => {
    if (isGameOver || isAnswerSubmitted || questions.length === 0) return;

    if (timeLeft <= 0) {
      handleAnswer(-1); // Timeout
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isGameOver, isAnswerSubmitted, questions.length]);

  const currentQ = questions[currentIndex];

  const handleAnswer = (index: number) => {
    if (isAnswerSubmitted || !currentQ) return;

    setSelectedOption(index);
    setIsAnswerSubmitted(true);

    const isCorrect = index === currentQ.correctIndex;
    if (isCorrect) {
      sound.playCorrect();
      const streakBonus = streak * 15;
      const timeBonus = Math.max(0, timeLeft * 5);
      const earned = 100 + streakBonus + timeBonus;
      setScore((prev) => prev + earned);
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > maxStreak) setMaxStreak(newStreak);
    } else {
      sound.playWrong();
      setStreak(0);
    }
  };

  const handleNext = () => {
    sound.playClick();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
      setTimeLeft(18);
      setHiddenOptions([]);
    } else {
      // Finished all questions
      finishGame();
    }
  };

  const finishGame = () => {
    setIsGameOver(true);
    sound.playGrandFanfare();
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#dc2626", "#ffffff", "#f59e0b"],
      });
    } catch {
      // ignore
    }

    // Calculate stars
    let stars = 1;
    if (score >= 600) stars = 3;
    else if (score >= 350) stars = 2;

    onFinishGame(score, stars);
  };

  // 50:50 Lifeline
  const use5050 = () => {
    if (lifeline5050Used || isAnswerSubmitted || !currentQ) return;
    sound.playClick();
    setLifeline5050Used(true);

    const wrongIndexes = currentQ.options
      .map((_, idx) => idx)
      .filter((idx) => idx !== currentQ.correctIndex);

    // Pick 2 random wrong options to hide
    const toHide = wrongIndexes.sort(() => 0.5 - Math.random()).slice(0, 2);
    setHiddenOptions(toHide);
  };

  // Generate dynamic AI questions with Gemini
  const handleGenerateAIQuestions = async () => {
    if (isGeneratingAI) return;
    setIsGeneratingAI(true);
    sound.playClick();

    try {
      const res = await fetch("/api/gemini/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: "Perjuangan Kemerdekaan RI ke-81",
          difficulty: "sedang",
          count: 5,
        }),
      });

      const data = await res.json();
      if (data.questions && data.questions.length > 0) {
        setQuestions((prev) => [...prev, ...data.questions]);
        sound.playCatch();
      }
    } catch (err) {
      console.error("AI quiz generation error:", err);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  if (!currentQ && !isGameOver) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-300">
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => {
            sound.playClick();
            onBack();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Kembali ke Menu</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-red-600/20 border border-red-500/30 text-red-300 text-xs font-bold flex items-center gap-1.5">
            <Brain className="w-3.5 h-3.5" />
            <span>Kuis Kemerdekaan</span>
          </span>

          <button
            onClick={handleGenerateAIQuestions}
            disabled={isGeneratingAI}
            className="flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition-colors disabled:opacity-50"
            title="Tambah Soal Dinamis Menggunakan Gemini AI"
          >
            {isGeneratingAI ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span className="hidden sm:inline">Tambah Soal AI</span>
          </button>
        </div>
      </div>

      {!isGameOver ? (
        <div className="space-y-6">
          {/* Status Header: Question Progress, Timer, Score, Streak */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase">Soal:</span>
                <span className="px-2.5 py-0.5 rounded-lg bg-slate-800 text-white font-extrabold text-xs sm:text-sm border border-slate-700">
                  {currentIndex + 1} / {questions.length}
                </span>
                <span className="text-xs text-red-400 font-semibold hidden xs:inline">
                  • {currentQ.category}
                </span>
              </div>

              <div className="flex items-center gap-3">
                {/* Streak Badge */}
                {streak > 1 && (
                  <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-950/80 text-amber-300 border border-amber-500/40 text-xs font-black animate-bounce">
                    <Zap className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{streak}x Combo!</span>
                  </div>
                )}

                {/* Score */}
                <div className="flex items-center gap-1 bg-slate-800 px-3 py-1 rounded-xl border border-slate-700">
                  <span className="text-xs text-slate-400">Skor:</span>
                  <span className="font-black text-amber-400 text-sm">{score}</span>
                </div>

                {/* Timer */}
                <div
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-xl border font-bold text-xs ${
                    timeLeft <= 5
                      ? "bg-red-950 text-red-400 border-red-500 animate-pulse"
                      : "bg-slate-800 text-slate-300 border-slate-700"
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{timeLeft}s</span>
                </div>
              </div>
            </div>

            {/* Time progress bar */}
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-1000 ${
                  timeLeft <= 5 ? "bg-red-500" : "bg-gradient-to-r from-red-600 to-amber-500"
                }`}
                style={{ width: `${(timeLeft / 18) * 100}%` }}
              />
            </div>
          </div>

          {/* Question Box */}
          <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-red-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <h3 className="text-lg sm:text-2xl font-black text-white leading-snug">
              {currentQ.question}
            </h3>

            {/* Options Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {currentQ.options.map((option, idx) => {
                const isHidden = hiddenOptions.includes(idx);
                const isCorrect = idx === currentQ.correctIndex;
                const isSelected = selectedOption === idx;

                let btnStyle =
                  "bg-slate-800/80 hover:bg-slate-700/90 text-slate-200 border-slate-700 hover:border-slate-500";

                if (isAnswerSubmitted) {
                  if (isCorrect) {
                    btnStyle = "bg-emerald-900/90 text-emerald-100 border-emerald-400 shadow-lg shadow-emerald-950/50";
                  } else if (isSelected && !isCorrect) {
                    btnStyle = "bg-red-900/90 text-red-100 border-red-500";
                  } else {
                    btnStyle = "bg-slate-800/40 text-slate-500 border-slate-800 opacity-40";
                  }
                }

                if (isHidden) {
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl border border-slate-800/40 bg-slate-900/30 opacity-20 pointer-events-none text-xs text-slate-600 flex items-center justify-center"
                    >
                      [Opsi Tereliminasi 50:50]
                    </div>
                  );
                }

                return (
                  <button
                    key={idx}
                    id={`btn-quiz-opt-${idx}`}
                    disabled={isAnswerSubmitted}
                    onClick={() => handleAnswer(idx)}
                    className={`p-4 rounded-2xl border-2 text-left font-semibold text-sm sm:text-base flex items-start gap-3 transition-all duration-200 active:scale-98 ${btnStyle}`}
                  >
                    <span className="w-6 h-6 rounded-lg bg-slate-900/80 border border-slate-700 flex-shrink-0 flex items-center justify-center text-xs font-bold text-slate-300">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1 leading-snug">{option}</span>
                    {isAnswerSubmitted && isCorrect && (
                      <Check className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    )}
                    {isAnswerSubmitted && isSelected && !isCorrect && (
                      <X className="w-5 h-5 text-red-400 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Lifelines & Explanation Box */}
            <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              {/* 50:50 Lifeline Button */}
              <div className="flex items-center gap-2">
                <button
                  onClick={use5050}
                  disabled={lifeline5050Used || isAnswerSubmitted}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                    lifeline5050Used
                      ? "bg-slate-800/40 text-slate-600 border-slate-800 cursor-not-allowed"
                      : "bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 border-indigo-500/40 shadow-sm"
                  }`}
                  title="Bantuan 50:50 menghapus 2 jawaban salah"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Bantuan 50:50</span>
                </button>

                {/* Ask AI Button */}
                <button
                  onClick={() =>
                    onOpenAskAI(
                      `Topik Pertanyaan: ${currentQ.question}. Pilihan: ${currentQ.options.join(", ")}`
                    )
                  }
                  className="px-3 py-1.5 rounded-xl bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-500/40 text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Tanya Guru AI</span>
                </button>
              </div>

              {/* Next Button */}
              {isAnswerSubmitted && (
                <button
                  id="btn-quiz-next"
                  onClick={handleNext}
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-sm shadow-lg shadow-red-950/50 border border-red-400/40 flex items-center gap-2 transition-transform active:scale-95"
                >
                  <span>
                    {currentIndex + 1 < questions.length ? "Lanjut Soal Berikutnya" : "Lihat Hasil"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Explanation card after submit */}
            {isAnswerSubmitted && (
              <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 sm:p-5 space-y-2 text-xs sm:text-sm text-slate-200">
                <div className="flex items-center gap-2 font-bold text-amber-400">
                  <BookOpen className="w-4 h-4" />
                  <span>Fakta Sejarah &amp; Pembelajaran:</span>
                </div>
                <p className="leading-relaxed text-slate-300">{currentQ.explanation}</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Quiz Finished View */
        <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-red-500/40 rounded-3xl p-6 sm:p-10 text-center shadow-2xl space-y-6">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-red-600 to-amber-600 flex items-center justify-center text-4xl shadow-xl shadow-red-950/50 border border-amber-400/40">
            🏆
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-red-600/30 text-red-300 border border-red-500/40 text-xs font-bold uppercase tracking-wider">
              Kuis Kemerdekaan Selesai!
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white">Luar Biasa, Pejuang!</h2>
            <p className="text-slate-300 text-sm max-w-md mx-auto">
              Kamu telah menyelesaikan seluruh pertanyaan sejarah kemerdekaan dengan gemilang!
            </p>
          </div>

          {/* Score & Stars Display */}
          <div className="bg-slate-800/70 border border-slate-700 rounded-2xl p-5 max-w-md mx-auto grid grid-cols-2 gap-4">
            <div className="border-r border-slate-700">
              <span className="text-xs text-slate-400 block">Total Skor Kuis</span>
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
              <span>Selesai &amp; Kembali ke Menu</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
