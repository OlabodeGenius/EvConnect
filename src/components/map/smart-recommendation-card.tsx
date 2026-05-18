"use client";

import { motion } from "framer-motion";
import { Sparkles, Zap } from "lucide-react";
import { StationResponse } from "@/types/domain";

type Props = {
  station: StationResponse;
  score: number;
  reliability: number;
  noQueuePredicted: boolean;
  fastestCompletion: boolean;
  onSelect: () => void;
};

export function SmartRecommendationCard({ station, score, reliability, noQueuePredicted, fastestCompletion, onSelect }: Props) {
  return (
    <motion.button
      onClick={onSelect}
      whileHover={{ y: -2 }}
      className="glass-card neon-ring w-full rounded-3xl p-4 text-left transition"
    >
      <div className="mb-2 flex items-center gap-2 text-emerald-300">
        <Sparkles size={14} />
        <span className="text-xs font-semibold uppercase tracking-wide">Recommended For You</span>
      </div>
      <p className="text-lg font-semibold text-white">{station.name}</p>
      <p className="mt-1 text-sm text-emerald-100/75">
        {station.distanceKm.toFixed(1)} km away • {station.etaMinutes} min • {station.availableChargers}/{station.totalChargers} available
      </p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        {noQueuePredicted ? (
          <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-1 text-emerald-200">No queue predicted</span>
        ) : null}
        {fastestCompletion ? (
          <span className="rounded-full border border-teal-400/30 bg-teal-400/10 px-2 py-1 text-teal-100">Fastest charging completion</span>
        ) : null}
        <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-1 text-emerald-200">Reliability: {reliability}%</span>
        <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-1 text-emerald-200">Match score: {score}%</span>
      </div>
      <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 px-3 py-1.5 text-xs font-semibold text-slate-900">
        <Zap size={12} /> Reserve smartest slot
      </p>
    </motion.button>
  );
}
