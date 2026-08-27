import React from "react";
import { Volume2, VolumeX, Trophy, Award, BookOpen, Sparkles, Home } from "lucide-react";
import { PlayerProfile } from "../types";
import { sound } from "../utils/audio";

interface NavbarProps {
  profile: PlayerProfile;
  activeView: string;
  isMuted: boolean;
  onToggleMute: () => void;
  onNavigate: (view: string) => void;
  onOpenLeaderboard: () => void;
  onOpenHelp: () => void;
  onOpenAskAI: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  profile,
  activeView,
  isMuted,
  onToggleMute,
  onNavigate,
  onOpenLeaderboard,
  onOpenHelp,
  onOpenAskAI,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-slate-900/90 backdrop-blur-md border-b border-red-500/20 px-3 sm:px-6 py-2.5 shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        {/* Brand / Logo */}
        <button
          id="btn-nav-home"
          onClick={() => {
            sound.playClick();
            onNavigate("home");
          }}
          className="flex items-center gap-2.5 text-left group transition-transform active:scale-95"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-xl shadow-md shadow-red-900/30 border border-red-400/30">
            🇮🇩
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-white group-hover:text-red-300 transition-colors">
                HUT RI KE-81
              </span>
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-red-600/80 text-white tracking-wide uppercase">
                2026
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
              Merdeka Belajar, Merdeka Bermain
            </p>
          </div>
        </button>

        {/* Player Stats Capsule */}
        <div className="flex items-center gap-2 sm:gap-3 bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-700/60 shadow-inner">
          <span className="text-base sm:text-lg" title={profile.rankTitle}>
            {profile.avatar}
          </span>
          <div className="hidden xs:block text-left">
            <div className="flex items-center gap-1">
              <span className="text-xs font-bold text-slate-200 truncate max-w-[90px] sm:max-w-[120px]">
                {profile.name}
              </span>
              <span className="text-[10px] font-semibold text-amber-400 bg-amber-950/60 px-1.5 rounded border border-amber-500/30">
                {profile.rankTitle.split(" ")[1] || profile.rankTitle}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span className="text-amber-300 font-bold">{profile.totalScore} Poin</span>
              <span>•</span>
              <span className="text-yellow-400 font-bold flex items-center gap-0.5">
                ★ {profile.totalStars}
              </span>
            </div>
          </div>
        </div>

        {/* Nav Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Ask AI Teacher Button */}
          <button
            id="btn-nav-ask-ai"
            onClick={() => {
              sound.playClick();
              onOpenAskAI();
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-600/90 to-amber-600/90 hover:from-red-500 hover:to-amber-500 text-white text-xs font-bold shadow-md shadow-red-950/40 border border-red-400/30 transition-all active:scale-95"
            title="Tanya Guru Sejarah Gemini AI"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-200 animate-pulse" />
            <span className="hidden md:inline">Tanya AI Pejuang</span>
          </button>

          {/* Leaderboard */}
          <button
            id="btn-nav-leaderboard"
            onClick={() => {
              sound.playClick();
              onOpenLeaderboard();
            }}
            className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1.5"
            title="Papan Peringkat"
          >
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="hidden lg:inline">Peringkat</span>
          </button>

          {/* Certificate / Results */}
          <button
            id="btn-nav-certificate"
            onClick={() => {
              sound.playClick();
              onNavigate("certificate");
            }}
            className={`p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
              activeView === "certificate"
                ? "bg-red-600 text-white border-red-400"
                : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"
            }`}
            title="Sertifikat & Rapor Kemerdekaan"
          >
            <Award className="w-4 h-4 text-red-400" />
            <span className="hidden lg:inline">Sertifikat</span>
          </button>

          {/* Help & Guide */}
          <button
            id="btn-nav-help"
            onClick={() => {
              sound.playClick();
              onOpenHelp();
            }}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title="Petunjuk Permainan"
          >
            <BookOpen className="w-4 h-4 text-slate-300" />
          </button>

          {/* Audio Toggle */}
          <button
            id="btn-nav-audio-toggle"
            onClick={onToggleMute}
            className={`p-2 rounded-xl border transition-colors ${
              isMuted
                ? "bg-slate-800 text-slate-400 border-slate-700"
                : "bg-red-950/60 text-red-300 border-red-500/40"
            }`}
            title={isMuted ? "Aktifkan Musik & Suara" : "Bisukan Musik & Suara"}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
