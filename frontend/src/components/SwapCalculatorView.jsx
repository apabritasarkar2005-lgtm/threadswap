import React, { useState, useEffect } from 'react';
import { Calculator, Sparkles, ArrowRightLeft, CheckCircle2, Search, Tag, ShieldCheck, Repeat } from 'lucide-react';
import { api } from '../services/api';

export default function SwapCalculatorView({ onSelectListing, onSwapClick }) {
  const [calcType, setCalcType] = useState('estimate'); // 'estimate' | 'compare' | 'matches'

  // Garment Estimator Form State
  const [estimator, setEstimator] = useState({
    clothingType: 'Jacket',
    brand: 'Patagonia',
    brandTier: 'Premium',
    condition: 'Like New',
    originalPrice: 160
  });

  const [estimateResult, setEstimateResult] = useState(null);
  const [loadingEstimate, setLoadingEstimate] = useState(false);

  // Compare Tool State
  const [compareA, setCompareA] = useState({ title: 'Vintage Denim Sherpa', value: 85 });
  const [compareB, setCompareB] = useState({ title: 'Reformation Midi Dress', value: 90 });
  const [compareResult, setCompareResult] = useState(null);

  // Fair Matches State
  const [matchTargetValue, setMatchTargetValue] = useState(85);
  const [matchesList, setMatchesList] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(false);

  // Run initial estimate
  useEffect(() => {
    runEstimate();
  }, [estimator.clothingType, estimator.brandTier, estimator.condition]);

  // Run initial compare
  useEffect(() => {
    runCompare();
  }, [compareA.value, compareB.value]);

  const runEstimate = async () => {
    setLoadingEstimate(true);
    try {
      const res = await api.estimateValue({
        clothingType: estimator.clothingType,
        brand: estimator.brand,
        brandTier: estimator.brandTier,
        condition: estimator.condition,
        originalRetailPrice: estimator.originalPrice
      });
      if (res.success) {
        setEstimateResult(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingEstimate(false);
    }
  };

  const runCompare = async () => {
    try {
      const res = await api.compareItems({
        itemAValue: Number(compareA.value) || 0,
        itemBValue: Number(compareB.value) || 0
      });
      if (res.success) {
        setCompareResult(res.comparison);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMatches = async (val = matchTargetValue) => {
    setLoadingMatches(true);
    try {
      const res = await api.getFairMatches({ value: val, tolerance: 25 });
      if (res.success) {
        setMatchesList(res.matches);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMatches(false);
    }
  };

  useEffect(() => {
    if (calcType === 'matches') {
      fetchMatches();
    }
  }, [calcType]);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
          <Calculator className="w-3.5 h-3.5" />
          <span>Fair Barter Valuation Algorithm</span>
        </div>
        <h1 className="text-3xl font-black text-stone-900 tracking-tight">Clothing Swap Value Calculator</h1>
        <p className="text-xs sm:text-sm text-stone-600">
          Sustainable clothing barter relies on transparent, fair valuation based on garment category, brand tier prestige, and physical condition.
        </p>

        {/* Tool Switcher Tabs */}
        <div className="flex justify-center pt-4">
          <div className="p-1 rounded-2xl bg-stone-200/80 inline-flex space-x-1">
            <button
              onClick={() => setCalcType('estimate')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                calcType === 'estimate' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              1. Garment Estimator
            </button>
            <button
              onClick={() => setCalcType('compare')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                calcType === 'compare' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              2. Barter Fairness Meter
            </button>
            <button
              onClick={() => setCalcType('matches')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                calcType === 'matches' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              3. Marketplace Match Finder
            </button>
          </div>
        </div>
      </div>

      {/* 1. ESTIMATOR TAB */}
      {calcType === 'estimate' && (
        <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Controls */}
          <div className="space-y-4">
            <h3 className="font-extrabold text-stone-900 text-sm uppercase tracking-wider">Garment Attributes</h3>

            <div>
              <label className="block text-xs font-bold text-stone-600 mb-1">Garment Category</label>
              <select
                value={estimator.clothingType}
                onChange={e => setEstimator({ ...estimator, clothingType: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white focus:ring-2 focus:ring-emerald-500 font-semibold"
              >
                {['Outerwear', 'Jacket', 'Dress', 'Footwear', 'Jeans', 'Sweater', 'Hoodie', 'Pants', 'T-Shirt', 'Bag', 'Accessories'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-600 mb-1">Brand Name</label>
                <input
                  type="text"
                  value={estimator.brand}
                  onChange={e => setEstimator({ ...estimator, brand: e.target.value })}
                  placeholder="e.g. Patagonia"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-600 mb-1">Brand Tier</label>
                <select
                  value={estimator.brandTier}
                  onChange={e => setEstimator({ ...estimator, brandTier: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white focus:ring-2 focus:ring-emerald-500 font-semibold"
                >
                  {['Luxury', 'Premium', 'High Street', 'Fast Fashion', 'Vintage'].map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-600 mb-1">Physical Condition</label>
              <select
                value={estimator.condition}
                onChange={e => setEstimator({ ...estimator, condition: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white focus:ring-2 focus:ring-emerald-500 font-semibold"
              >
                {['Brand New with Tags', 'Like New', 'Gently Used', 'Well Worn'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-600 mb-1">Original Retail Price (USD - Optional)</label>
              <input
                type="number"
                value={estimator.originalPrice}
                onChange={e => setEstimator({ ...estimator, originalPrice: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Results Visualizer Card */}
          <div className="bg-gradient-to-br from-emerald-950 to-stone-900 rounded-3xl p-6 sm:p-8 text-white flex flex-col justify-between shadow-xl">
            <div>
              <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider">Estimated Swap Value</span>
              <div className="flex items-baseline space-x-2 mt-2">
                <span className="text-5xl font-black text-white">${estimateResult?.estimatedValue || 65}</span>
                <span className="text-xs text-emerald-300 font-semibold uppercase">Barter Credit Equivalence</span>
              </div>
              <p className="text-xs text-stone-300 mt-2 leading-relaxed">
                Fair barter worth for exchange within the ThreadSwap network without monetary depreciation.
              </p>
            </div>

            {/* Formula breakdown */}
            <div className="space-y-2.5 my-6 p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 text-xs">
              <div className="flex justify-between text-stone-300">
                <span>Base Category Baseline:</span>
                <span className="font-bold text-white">${estimateResult?.baseValue || 65}</span>
              </div>
              <div className="flex justify-between text-stone-300">
                <span>Brand Tier Multiplier ({estimator.brandTier}):</span>
                <span className="font-bold text-white">{estimateResult?.tierMultiplier || 2.0}x</span>
              </div>
              <div className="flex justify-between text-stone-300">
                <span>Condition Retention ({estimator.condition}):</span>
                <span className="font-bold text-white">{Math.round((estimateResult?.conditionMultiplier || 0.85) * 100)}%</span>
              </div>
            </div>

            <button
              onClick={() => {
                setMatchTargetValue(estimateResult?.estimatedValue || 65);
                setCalcType('matches');
              }}
              className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-extrabold text-xs transition flex items-center justify-center space-x-2 shadow-lg"
            >
              <Search className="w-4 h-4" />
              <span>Find Matching Items for this Value</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. BARTER FAIRNESS METER TAB */}
      {calcType === 'compare' && (
        <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl border-2 border-stone-200 bg-stone-50/50 space-y-3">
              <span className="text-xs font-bold text-stone-500 uppercase">Item A (Your Offer)</span>
              <input
                type="text"
                value={compareA.title}
                onChange={e => setCompareA({ ...compareA, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-bold"
              />
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-stone-600">Value ($):</span>
                <input
                  type="number"
                  value={compareA.value}
                  onChange={e => setCompareA({ ...compareA, value: Number(e.target.value) })}
                  className="w-28 px-3 py-1.5 rounded-xl border border-stone-300 text-sm font-bold text-emerald-800"
                />
              </div>
            </div>

            <div className="p-5 rounded-2xl border-2 border-emerald-500 bg-emerald-50/20 space-y-3">
              <span className="text-xs font-bold text-emerald-800 uppercase">Item B (Partner Garment)</span>
              <input
                type="text"
                value={compareB.title}
                onChange={e => setCompareB({ ...compareB, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-xs font-bold"
              />
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-stone-600">Value ($):</span>
                <input
                  type="number"
                  value={compareB.value}
                  onChange={e => setCompareB({ ...compareB, value: Number(e.target.value) })}
                  className="w-28 px-3 py-1.5 rounded-xl border border-stone-300 text-sm font-bold text-emerald-800"
                />
              </div>
            </div>
          </div>

          {/* Verdict Box */}
          {compareResult && (
            <div className="p-6 rounded-2xl bg-stone-900 text-white space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs text-stone-400 uppercase font-bold">Barter Fairness Verdict</span>
                  <h3 className="text-xl font-black text-emerald-400">{compareResult.fairnessVerdict}</h3>
                </div>
                <div className="text-right">
                  <span className="text-xs text-stone-400 uppercase font-bold">Equivalence Score</span>
                  <p className="text-2xl font-black text-white">{compareResult.score}/100</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-stone-800 h-3 rounded-full overflow-hidden flex">
                <div
                  className="bg-emerald-500 h-full transition-all duration-500"
                  style={{ width: `${(compareA.value / (compareA.value + compareB.value || 1)) * 100}%` }}
                ></div>
                <div
                  className="bg-blue-500 h-full transition-all duration-500"
                  style={{ width: `${(compareB.value / (compareA.value + compareB.value || 1)) * 100}%` }}
                ></div>
              </div>

              <div className="flex justify-between text-xs text-stone-400">
                <span>{compareA.title}: ${compareA.value}</span>
                <span>Variance: ${compareResult.difference} ({compareResult.percentageDifference}%)</span>
                <span>{compareB.title}: ${compareB.value}</span>
              </div>

              <p className="text-xs text-stone-300 bg-white/5 p-3 rounded-xl border border-white/10">
                💡 <span className="font-semibold text-white">Barter Advice:</span> {compareResult.advice}
              </p>
            </div>
          )}
        </div>
      )}

      {/* 3. FAIR MATCHES TAB */}
      {calcType === 'matches' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-stone-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-sm text-stone-900">Find Items within ±25% Valuation Range</h3>
              <p className="text-xs text-stone-500">Discover clothes in the marketplace you can swap for with balanced barter equity.</p>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-stone-600">Target Value:</span>
              <input
                type="number"
                value={matchTargetValue}
                onChange={e => setMatchTargetValue(Number(e.target.value))}
                className="w-24 px-3 py-1.5 rounded-xl border border-stone-300 text-sm font-bold text-emerald-800"
              />
              <button
                onClick={() => fetchMatches(matchTargetValue)}
                className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                Search
              </button>
            </div>
          </div>

          {loadingMatches ? (
            <div className="text-center py-16 text-stone-400 text-sm">Searching marketplace catalog...</div>
          ) : matchesList.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-stone-200">
              <p className="text-sm font-bold text-stone-800">No current listings within this barter range.</p>
              <p className="text-xs text-stone-500 mt-1">Try broadening your target value or listing a new garment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {matchesList.map(item => (
                <div key={item._id} className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between">
                  <div>
                    <div className="relative aspect-[4/3] bg-stone-100 cursor-pointer" onClick={() => onSelectListing(item)}>
                      <img src={item.images?.[0]} alt={item.title} className="w-full h-full object-cover" />
                      <div className="absolute top-3 right-3 bg-white/95 px-2.5 py-1 rounded-full text-xs font-extrabold text-emerald-800 shadow">
                        ${item.estimatedValue}
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
                        <span>{item.brand}</span>
                        <span>Size: {item.size}</span>
                      </div>
                      <h4 className="font-bold text-sm text-stone-900 truncate">{item.title}</h4>
                      <p className="text-xs text-stone-500 line-clamp-2 mt-1">{item.description}</p>
                    </div>
                  </div>

                  <div className="p-4 pt-0 border-t border-stone-100 flex items-center justify-between mt-2">
                    <span className="text-[11px] font-bold text-emerald-700">
                      {item.fairness?.fairnessVerdict || 'Fair Swap'}
                    </span>
                    <button
                      onClick={() => onSwapClick(item)}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center space-x-1"
                    >
                      <Repeat className="w-3.5 h-3.5" />
                      <span>Propose Swap</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
