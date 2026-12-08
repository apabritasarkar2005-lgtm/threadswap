import React from 'react';
import { MapPin, Repeat, Sparkles, Tag, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ListingCard({ listing, onSelect, onSwapClick }) {
  const { user } = useAuth();
  const isOwner = user && String(listing.owner?._id || listing.owner) === String(user._id);

  const getTierColor = tier => {
    switch (tier) {
      case 'Luxury':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Vintage':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Premium':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Fast Fashion':
        return 'bg-stone-100 text-stone-700 border-stone-200';
      default:
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    }
  };

  const getConditionColor = cond => {
    switch (cond) {
      case 'Brand New with Tags':
        return 'bg-emerald-500 text-white';
      case 'Like New':
        return 'bg-teal-600 text-white';
      case 'Gently Used':
        return 'bg-stone-700 text-white';
      default:
        return 'bg-stone-500 text-white';
    }
  };

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-stone-200/80 hover:border-emerald-400 hover:shadow-xl transition-all duration-300 flex flex-col">
      {/* Image Container with Badges */}
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100 cursor-pointer" onClick={() => onSelect(listing)}>
        <img
          src={listing.images?.[0] || 'https://images.unsplash.com/photo-1523381294911-8d3cead13475?auto=format&fit=crop&w=800&q=80'}
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Condition Badge Top Left */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm ${getConditionColor(listing.condition)}`}>
            {listing.condition}
          </span>
          {listing.brandTier && (
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shadow-sm ${getTierColor(listing.brandTier)}`}>
              {listing.brandTier}
            </span>
          )}
        </div>

        {/* Estimated Value Pill Top Right */}
        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full shadow-md border border-stone-200 flex items-center space-x-1">
          <span className="text-[10px] uppercase font-bold text-stone-400">Est.</span>
          <span className="text-sm font-extrabold text-emerald-700">${listing.estimatedValue}</span>
        </div>

        {/* Status overlay if not available */}
        {listing.status !== 'available' && (
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-[2px] flex items-center justify-center p-4">
            <span className="px-4 py-1.5 rounded-full bg-white text-stone-900 font-extrabold text-xs tracking-wider uppercase shadow-lg">
              {listing.status === 'swap_pending' ? 'Swap Pending' : 'Swapped'}
            </span>
          </div>
        )}
      </div>

      {/* Content Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Size */}
          <div className="flex items-center justify-between text-xs text-stone-500 mb-1.5">
            <span className="font-semibold text-stone-600">{listing.brand}</span>
            <span className="px-2 py-0.5 rounded-md bg-stone-100 font-medium text-stone-700">Size: {listing.size}</span>
          </div>

          {/* Title */}
          <h3
            onClick={() => onSelect(listing)}
            className="font-bold text-stone-900 text-base leading-snug line-clamp-1 hover:text-emerald-700 cursor-pointer transition-colors"
          >
            {listing.title}
          </h3>

          {/* Description snippet */}
          <p className="text-xs text-stone-500 line-clamp-2 mt-1 leading-relaxed">
            {listing.description}
          </p>
        </div>

        {/* Footer info: Owner & Actions */}
        <div className="pt-4 mt-3 border-t border-stone-100 flex items-center justify-between">
          {/* Owner info */}
          <div className="flex items-center space-x-2">
            <img
              src={listing.owner?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
              alt={listing.owner?.name || 'Owner'}
              className="w-6 h-6 rounded-full object-cover"
            />
            <div className="text-[11px] text-stone-600 leading-tight">
              <p className="font-medium truncate max-w-[100px]">{listing.owner?.name?.split(' ')[0] || 'User'}</p>
              <p className="text-stone-400 flex items-center space-x-0.5">
                <MapPin className="w-2.5 h-2.5" />
                <span>{listing.location?.city || 'NYC'}</span>
                {listing.distanceKm !== undefined && (
                  <span className="text-emerald-600 font-bold ml-1">({listing.distanceKm}km)</span>
                )}
              </p>
            </div>
          </div>

          {/* Action button */}
          {listing.status === 'available' && !isOwner && (
            <button
              onClick={() => onSwapClick(listing)}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white border border-emerald-200 hover:border-emerald-600 text-xs font-bold transition shadow-sm"
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>Swap</span>
            </button>
          )}

          {isOwner && (
            <span className="text-[11px] font-semibold text-stone-400 bg-stone-100 px-2 py-1 rounded-md">
              Your Garment
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
