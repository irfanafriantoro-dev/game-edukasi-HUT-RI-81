import React, { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { HeroHome } from "./components/HeroHome";
import { MiniGameQuiz } from "./components/MiniGameQuiz";
import { MiniGameBalapKarung } from "./components/MiniGameBalapKarung";
import { MiniGamePanjatPinang } from "./components/MiniGamePanjatPinang";
import { MiniGameTangkapBendera } from "./components/MiniGameTangkapBendera";
import { MiniGameSusunKata } from "./components/MiniGameSusunKata";
import { FinalCertificateView } from "./components/FinalCertificateView";
import { LeaderboardModal } from "./components/LeaderboardModal";
import { HelpInstructionsModal } from "./components/HelpInstructionsModal";
import { AskHistorianModal } from "./components/AskHistorianModal";
import { GameMode, PlayerProfile, LeaderboardEntry } from "./types";
import { INITIAL_LEADERBOARD, calculateRank } from "./data/independenceData";
import { sound } from "./utils/audio";

const PROFILE_STORAGE_KEY = "merdeka81_player_profile_v1";
const LEADERBOARD_STORAGE_KEY = "merdeka81_leaderboard_v1";

const DEFAULT_PROFILE: PlayerProfile = {
  name: "Pejuang Merah Putih",
  avatar: "🇮🇩",
  totalScore: 0,
  totalStars: 0,
  rankTitle: "Pejuang Pemula",
  scores: {
    quiz: { highScore: 0, stars: 0, completed: false },
    balap_karung: { highScore: 0, stars: 0, completed: false },
    panjat_pinang: { highScore: 0, stars: 0, completed: false },
    tangkap_bendera: { highScore: 0, stars: 0, completed: false },
    susun_kata: { highScore: 0, stars: 0, completed: false },
  },
  achievements: ["first_login"],
};

export default function App() {
  const [currentMode, setCurrentMode] = useState<GameMode>("home");
  const [profile, setProfile] = useState<PlayerProfile>(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    try {
      const saved = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_LEADERBOARD;
    } catch {
      return INITIAL_LEADERBOARD;
    }
  });

  // Modals state
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isAskAIOpen, setIsAskAIOpen] = useState(false);
  const [aiInitialQuery, setAiInitialQuery] = useState<string | undefined>(undefined);

  // Audio toggles state
  const [isMuted, setIsMuted] = useState(false);
  const [isBgmPlaying, setIsBgmPlaying] = useState(false);

  // Sync profile to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {
      console.error("Save profile error:", e);
    }
  }, [profile]);

  // Sync player to leaderboard
  useEffect(() => {
    setLeaderboard((prev) => {
      const filtered = prev.filter((e) => e.id !== "player-me");
      const playerEntry: LeaderboardEntry = {
        id: "player-me",
        name: profile.name,
        avatar: profile.avatar,
        totalScore: profile.totalScore,
        totalStars: profile.totalStars,
        rankTitle: profile.rankTitle,
        date: "Hari Ini",
        isCurrentPlayer: true,
      };
      const updated = [...filtered, playerEntry].sort((a, b) => b.totalScore - a.totalScore);
      try {
        localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        // ignore
      }
      return updated;
    });
  }, [profile.totalScore, profile.totalStars, profile.name, profile.rankTitle, profile.avatar]);

  const handleUpdateName = (newName: string) => {
    if (!newName.trim()) return;
    setProfile((prev) => ({ ...prev, name: newName.trim() }));
  };

  const handleToggleSound = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  const handleToggleMusic = () => {
    const playing = sound.toggleBGM();
    setIsBgmPlaying(playing);
  };

  const handleFinishMiniGame = (gameKey: keyof PlayerProfile["scores"], score: number, stars: number) => {
    setProfile((prev) => {
      const prevGame = prev.scores[gameKey] || { highScore: 0, stars: 0, completed: false };
      const newHighScore = Math.max(prevGame.highScore, score);
      const newStars = Math.max(prevGame.stars, stars);

      const updatedScores = {
        ...prev.scores,
        [gameKey]: {
          highScore: newHighScore,
          stars: newStars,
          completed: true,
        },
      };

      const scoreList = Object.values(updatedScores) as { highScore?: number; stars?: number }[];
      const calculatedTotalScore: number = scoreList.reduce(
        (acc: number, item) => acc + (item?.highScore || 0),
        0
      );
      const calculatedTotalStars: number = scoreList.reduce(
        (acc: number, item) => acc + (item?.stars || 0),
        0
      );

      const newRank = calculateRank(calculatedTotalScore);

      return {
        ...prev,
        totalScore: calculatedTotalScore,
        totalStars: calculatedTotalStars,
        rankTitle: newRank,
        scores: updatedScores,
      };
    });
  };

  const handleOpenAskAIWithContext = (contextText?: string) => {
    setAiInitialQuery(contextText);
    setIsAskAIOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-red-600 selection:text-white relative overflow-x-hidden font-sans">
      {/* Background Patriotic Ambient Glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-red-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-red-700/10 rounded-full blur-3xl" />
      </div>

      {/* Main Navbar */}
      <Navbar
        profile={profile}
        currentMode={currentMode}
        onSelectMode={(mode) => {
          sound.playClick();
          setCurrentMode(mode);
        }}
        onOpenLeaderboard={() => {
          sound.playClick();
          setIsLeaderboardOpen(true);
        }}
        onOpenHelp={() => {
          sound.playClick();
          setIsHelpOpen(true);
        }}
        onOpenAskAI={() => {
          sound.playClick();
          setAiInitialQuery(undefined);
          setIsAskAIOpen(true);
        }}
        isMuted={isMuted}
        isBgmPlaying={isBgmPlaying}
        onToggleSound={handleToggleSound}
        onToggleMusic={handleToggleMusic}
      />

      {/* Main Content Area */}
      <main className="flex-1 relative z-10 flex flex-col items-center justify-start pb-12">
        {currentMode === "home" && (
          <HeroHome
            profile={profile}
            onSelectGame={(gameKey) => {
              sound.playClick();
              setCurrentMode(gameKey);
            }}
            onOpenLeaderboard={() => {
              sound.playClick();
              setIsLeaderboardOpen(true);
            }}
            onOpenHelp={() => {
              sound.playClick();
              setIsHelpOpen(true);
            }}
            onOpenAskAI={() => {
              sound.playClick();
              setAiInitialQuery(undefined);
              setIsAskAIOpen(true);
            }}
            onUpdateName={handleUpdateName}
          />
        )}

        {currentMode === "quiz" && (
          <MiniGameQuiz
            onBack={() => setCurrentMode("home")}
            onFinishGame={(score, stars) => handleFinishMiniGame("quiz", score, stars)}
            onOpenAskAI={handleOpenAskAIWithContext}
          />
        )}

        {currentMode === "balap_karung" && (
          <MiniGameBalapKarung
            onBack={() => setCurrentMode("home")}
            onFinishGame={(score, stars) => handleFinishMiniGame("balap_karung", score, stars)}
          />
        )}

        {currentMode === "panjat_pinang" && (
          <MiniGamePanjatPinang
            onBack={() => setCurrentMode("home")}
            onFinishGame={(score, stars) => handleFinishMiniGame("panjat_pinang", score, stars)}
          />
        )}

        {currentMode === "tangkap_bendera" && (
          <MiniGameTangkapBendera
            onBack={() => setCurrentMode("home")}
            onFinishGame={(score, stars) => handleFinishMiniGame("tangkap_bendera", score, stars)}
          />
        )}

        {currentMode === "susun_kata" && (
          <MiniGameSusunKata
            onBack={() => setCurrentMode("home")}
            onFinishGame={(score, stars) => handleFinishMiniGame("susun_kata", score, stars)}
            onOpenAskAI={handleOpenAskAIWithContext}
          />
        )}

        {currentMode === "certificate" && (
          <FinalCertificateView
            profile={profile}
            onBack={() => setCurrentMode("home")}
            onSelectGame={(gameKey) => setCurrentMode(gameKey)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-800/80 bg-slate-950/80 py-6 text-center text-xs text-slate-400">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-red-500 font-extrabold text-sm">🇮🇩 HUT RI KE-81 (2026)</span>
            <span>•</span>
            <span className="text-slate-400">Merdeka Belajar, Merdeka Bermain</span>
          </div>
          <p className="text-slate-400">
            Didukung oleh <span className="text-amber-400 font-bold">Google Gemini AI</span>
          </p>
        </div>
      </footer>

      {/* Global Modals */}
      <LeaderboardModal
        isOpen={isLeaderboardOpen}
        onClose={() => setIsLeaderboardOpen(false)}
        entries={leaderboard}
        currentPlayerScore={profile.totalScore}
        currentPlayerName={profile.name}
      />

      <HelpInstructionsModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />

      <AskHistorianModal
        isOpen={isAskAIOpen}
        onClose={() => setIsAskAIOpen(false)}
        initialQuery={aiInitialQuery}
      />
    </div>
  );
}
