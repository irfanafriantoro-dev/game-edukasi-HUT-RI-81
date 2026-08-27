import React from "react";
import { X, Trophy, Star, Medal, Award, Crown } from "lucide-react";
import { LeaderboardEntry } from "../types";
import { sound } from "../utils/audio";

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: LeaderboardEntry[];
  currentPlayerScore: number;
  currentPlayerName: string;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  onClose,
  entries,
  currentPlayerScore,
  currentPlayerName,
}) => {
  if (!isOpen) return null;

  const sorted = [...entries].sort((a, b) => b.totalScore - a.totalScore);

  const getRankMedal = (index: number) => {
    switch (index) {
      case 0:
        return (
          <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-black text-sm shadow-md shadow-amber-500/30">
            🥇
          </div>
        );
      case 1:
        return (
          <div className="w-8 h-8 rounded-xl bg-slate-300 text-slate-950 flex items-center justify-center font-black text-sm shadow-md">
            🥈
          </div>
        );
      case 2:
        return (
          <div className="w-8 h-8 rounded-xl bg-amber-700 text-white flex items-center justify-center font-black text-sm shadow-md">
            🥉
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center font-bold text-xs">
            #{index + 1}
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-xl bg-slate-900 border-2 border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-red-600 flex items-center justify-center text-2xl shadow-lg border border-amber-400/40">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white">Papan Peringkat Pejuang</h2>
            <p className="text-xs text-slate-400">
              Klasemen Lomba Kemerdekaan RI ke-81 Tahun 2026
            </p>
          </div>
        </div>

        {/* Leaderboard List */}
        <div className="space-y-2.5">
          {sorted.map((item, idx) => {
            const isMe = item.name === currentPlayerName || item.isCurrentPlayer;
            return (
              <div
                key={item.id || idx}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                  isMe
                    ? "bg-red-950/80 border-red-500/60 shadow-lg shadow-red-950/40"
                    : idx < 3
                    ? "bg-slate-800/80 border-slate-700/80"
                    : "bg-slate-900/60 border-slate-800"
                }`}
              >
                <div className="flex items-center gap-3">
                  {getRankMedal(idx)}
                  <span className="text-2xl">{item.avatar}</span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-extrabold text-sm text-white">{item.name}</h4>
                      {isMe && (
                        <span className="px-1.5 py-0.2 text-[9px] font-black rounded bg-red-600 text-white">
                          SAYA
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-amber-400/90 font-medium">
                      {item.rankTitle}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-base font-black text-amber-300 block">
                    {item.totalScore} Pts
                  </span>
                  <span className="text-[11px] text-yellow-400 font-bold">
                    ★ {item.totalStars}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 transition-colors"
        >
          Tutup Papan Peringkat
        </button>
      </div>
    </div>
  );
};
