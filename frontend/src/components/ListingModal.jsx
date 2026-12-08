import React, { useState } from 'react';
import { X, MapPin, Tag, Shield, Repeat, CheckCircle2, User, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ListingModal({ listing, onClose, onSwapClick }) {
  const { user } = useAuth();
  const [activeImage, setActiveImage] = useState(0);

  if (!listing) return null;

  const isOwner = user && String(listing.owner?._id || listing.owner) === String(user._id);
  const images = listing.images?.length > 0
    ? listing.images
    : ['https://images.unsplash.com/photo-1523381294911-8d3cead13475?auto=format&fit=crop&w=800&q=80'];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              {listing.category}
            </span>
            <span className="text-xs text-stone-400">•</span>
            <span className="text-xs font-semibold text-stone-600">{listing.clothingType}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Gallery Side */}
          <div className="space-y-3">
            <div className="aspect-square rounded-2xl overflow-hidden bg-stone-100 border border-stone-200">
              <img
                src={images[activeImage]}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition ${
                      activeImage === idx ? 'border-emerald-600' : 'border-stone-200 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details Side */}
          <div className="flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-sm font-bold uppercase tracking-wider text-emerald-700">{listing.brand}</span>
                <div className="flex items-baseline space-x-1">
                  <span className="text-xs text-stone-400 uppercase font-bold">Barter Value</span>
                  <span className="text-2xl font-black text-stone-900">${listing.estimatedValue}</span>
                </div>
              </div>

              <h2 className="text-xl font-extrabold text-stone-900 leading-tight mb-3">{listing.title}</h2>

              <p className="text-sm text-stone-600 leading-relaxed mb-6">{listing.description}</p>

              {/* Garment Spec Pills */}
              <div className="grid grid-cols-2 gap-2.5 p-3.5 bg-stone-50 rounded-2xl border border-stone-200 text-xs">
                <div>
                  <span className="text-stone-400 block font-medium">Garment Size</span>
                  <span className="font-bold text-stone-800">{listing.size}</span>
                </div>
                <div>
                  <span className="text-stone-400 block font-medium">Condition</span>
                  <span className="font-bold text-stone-800">{listing.condition}</span>
                </div>
                <div>
                  <span className="text-stone-400 block font-medium">Brand Tier</span>
                  <span className="font-bold text-stone-800">{listing.brandTier || 'High Street'}</span>
                </div>
                <div>
                  <span className="text-stone-400 block font-medium">Status</span>
                  <span className="font-bold text-emerald-700 capitalize">{listing.status.replace('_', ' ')}</span>
                </div>
              </div>

              {/* Owner Info Box */}
              <div className="mt-6 p-4 rounded-2xl border border-stone-200 flex items-center space-x-3 bg-white">
                <img
                  src={listing.owner?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                  alt={listing.owner?.name}
                  className="w-11 h-11 rounded-full object-cover ring-2 ring-emerald-500"
                />
                <div className="flex-1 text-xs">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-sm text-stone-900">{listing.owner?.name}</p>
                    <span className="text-[11px] text-emerald-700 font-semibold">
                      {listing.owner?.ecoImpact?.itemsSwapped || 0} Swaps Completed
                    </span>
                  </div>
                  <p className="text-stone-500 flex items-center space-x-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-stone-400" />
                    <span>{listing.location?.city}, {listing.location?.state}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <div>
              {listing.status === 'available' && !isOwner && (
                <button
                  onClick={() => {
                    onClose();
                    onSwapClick(listing);
                  }}
                  className="w-full py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center space-x-2 shadow-lg shadow-emerald-600/25 transition transform active:scale-95"
                >
                  <Repeat className="w-5 h-5" />
                  <span>Propose Clothing Swap</span>
                </button>
              )}

              {isOwner && (
                <div className="text-center p-3 rounded-xl bg-stone-100 text-xs font-semibold text-stone-500">
                  You are the owner of this listed item.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
