import React from 'react';
import { Sparkles, Recycle, Wind, Layers, Users } from 'lucide-react';

export default function ImpactBanner({ stats }) {
  const {
    textileWasteSavedKg = 55.2,
    co2SavedKg = 690,
    successfulSwaps = 46,
    totalUsers = 12
  } = stats || {};

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-stone-900 text-white shadow-xl mb-10">
      {/* Background eco-pattern glow */}
      <div className="absolute -right-16 -top-16 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 px-6 py-8 sm:px-8 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-6 border-b border-emerald-700/40">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Real-Time Collective Environmental Impact</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Diverting Fashion from Landfills, One Swap at a Time
            </h2>
            <p className="mt-1 text-sm text-emerald-100 max-w-2xl">
              Every garment exchanged through ThreadSwap extends the clothing lifecycle, reducing textile discard and avoiding carbon-intensive manufacturing.
            </p>
          </div>
        </div>

        {/* 4 Impact Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-300">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-emerald-200 uppercase tracking-wide">Textile Diverted</span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-white">{textileWasteSavedKg} <span className="text-lg font-semibold text-emerald-300">kg</span></p>
            <p className="text-[11px] text-emerald-200/80 mt-1">Pre-loved garments kept in rotation</p>
          </div>

          <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-300">
                <Wind className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-emerald-200 uppercase tracking-wide">CO2 Avoided</span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-white">{co2SavedKg} <span className="text-lg font-semibold text-emerald-300">kg</span></p>
            <p className="text-[11px] text-emerald-200/80 mt-1">~15kg emissions saved per item</p>
          </div>

          <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-300">
                <Recycle className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-emerald-200 uppercase tracking-wide">Successful Swaps</span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-white">{successfulSwaps}</p>
            <p className="text-[11px] text-emerald-200/80 mt-1">100% cashless barter economy</p>
          </div>

          <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-300">
                <Users className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-emerald-200 uppercase tracking-wide">Active Swappers</span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-white">{totalUsers}</p>
            <p className="text-[11px] text-emerald-200/80 mt-1">Eco-conscious fashion community</p>
          </div>
        </div>
      </div>
    </div>
  );
}
