import React from 'react';
import { Recycle, Heart, ShieldCheck, Sparkles, Globe } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 pt-16 pb-12 mt-20 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-stone-800">
          {/* Brand & Mission */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-stone-950 font-bold">
                <Recycle className="w-5 h-5 text-stone-950" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">ThreadSwap</span>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">
              A peer-to-peer barter platform reducing fashion waste through clothing exchanges, fair value estimation, and localized swapping.
            </p>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/40 text-emerald-400 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Unified Mentor MERN Project</span>
            </div>
          </div>

          {/* Sustainable Impact Info */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Circular Mission</h4>
            <ul className="space-y-2.5 text-sm text-stone-400">
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>Zero Fast-Fashion Waste</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>1.2kg Textile Saved Per Swap</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>15kg CO2 Emissions Avoided</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>Safe Barter Economy Model</span>
              </li>
            </ul>
          </div>

          {/* Quick Platform Modules */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Features</h4>
            <ul className="space-y-2.5 text-sm text-stone-400">
              <li>Fair Swap Value Calculator</li>
              <li>Location-Based Meetup Zones</li>
              <li>Negotiation Chat & Counter-Offers</li>
              <li>Courier Shipping Tracking</li>
              <li>Moderator Dispute Center</li>
            </ul>
          </div>

          {/* Community & Safety */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Community Safety</h4>
            <div className="space-y-3 text-sm text-stone-400">
              <div className="flex items-start space-x-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed">
                  Verified user profiles and transparent garment condition scoring to ensure fair, honest exchanges.
                </p>
              </div>
              <div className="flex items-start space-x-2.5">
                <Globe className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed">
                  Local neighborhood pickups or tracked domestic parcel delivery.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500">
          <p>© {new Date().getFullYear()} ThreadSwap Platform. Designed for Sustainable Fashion Barter.</p>
          <p className="flex items-center space-x-1 mt-2 sm:mt-0">
            <span>Built with</span>
            <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400 mx-1" />
            <span>using React, Express, Node.js & MongoDB</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
