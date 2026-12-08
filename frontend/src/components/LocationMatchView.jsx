import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, ShieldCheck, Compass, Sparkles, Repeat, Layers } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ListingCard from './ListingCard';

const SAFE_MEETUP_SPOTS = [
  {
    name: 'Bryant Park Reading Room & Safe Zone',
    borough: 'Midtown Manhattan',
    address: '42nd St & 6th Ave, New York, NY',
    features: 'High foot traffic, daytime security, outdoor tables'
  },
  {
    name: 'Brooklyn Public Library - Central Branch',
    borough: 'Prospect Heights, Brooklyn',
    address: '10 Grand Army Plaza, Brooklyn, NY',
    features: 'Public indoor lobby, well-lit exterior plaza'
  },
  {
    name: 'Queens Center Community Hub',
    borough: 'Elmhurst, Queens',
    address: '90-15 Queens Blvd, Elmhurst, NY',
    features: 'Indoor food court, subway adjacent, security'
  },
  {
    name: 'Exchange Place Waterfront Plaza',
    borough: 'Jersey City, NJ',
    address: '10 Exchange Pl, Jersey City, NJ',
    features: 'PATH train access, open scenic promenade'
  }
];

export default function LocationMatchView({ onSelectListing, onSwapClick }) {
  const { user } = useAuth();
  const [maxDistance, setMaxDistance] = useState(25); // km
  const [selectedCity, setSelectedCity] = useState('All');
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // User coordinates (defaults to user's location or NYC center)
  const userLat = user?.location?.coordinates?.lat || 40.7128;
  const userLng = user?.location?.coordinates?.lng || -74.006;

  useEffect(() => {
    async function fetchNearby() {
      setLoading(true);
      try {
        const params = {
          lat: userLat,
          lng: userLng,
          maxDistanceKm: maxDistance,
          sortBy: 'distance',
          status: 'available'
        };
        if (selectedCity !== 'All') {
          params.search = selectedCity;
        }

        const res = await api.getListings(params);
        if (res.success) {
          setListings(res.listings);
        }
      } catch (err) {
        console.error('Failed to fetch nearby listings:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchNearby();
  }, [maxDistance, selectedCity, userLat, userLng]);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Hero / Filter Bar */}
      <div className="bg-gradient-to-r from-emerald-800 to-stone-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="max-w-3xl space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
            <Compass className="w-3.5 h-3.5" />
            <span>Geo-Localized Sustainable Barter</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Location-Based Clothing Swaps</h1>
          <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
            Eliminate parcel shipping emissions entirely! Discover wearable treasures right in your neighborhood and arrange zero-carbon local hand-offs.
          </p>
        </div>

        {/* Filters */}
        <div className="mt-8 pt-6 border-t border-emerald-700/50 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          {/* Distance Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span>Maximum Distance Radius</span>
              <span className="text-emerald-400 font-extrabold text-sm">{maxDistance} km</span>
            </div>
            <input
              type="range"
              min="5"
              max="50"
              step="5"
              value={maxDistance}
              onChange={e => setMaxDistance(Number(e.target.value))}
              className="w-full accent-emerald-400 h-2 bg-stone-700 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>5km (Walking / Bike)</span>
              <span>25km (Metro area)</span>
              <span>50km (Greater region)</span>
            </div>
          </div>

          {/* City / Borough Pills */}
          <div className="space-y-2">
            <span className="text-xs font-bold block">Neighborhood Presets</span>
            <div className="flex flex-wrap gap-2">
              {['All', 'Brooklyn', 'Manhattan', 'Queens', 'Jersey City'].map(c => (
                <button
                  key={c}
                  onClick={() => setSelectedCity(c)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                    selectedCity === c
                      ? 'bg-emerald-500 text-stone-950 shadow-md'
                      : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Safe Swap Zones */}
      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h3 className="text-base font-extrabold text-stone-900">Recommended Safe Exchange Meetup Spots</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SAFE_MEETUP_SPOTS.map((spot, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm hover:border-emerald-400 transition">
              <span className="text-[10px] font-bold uppercase text-emerald-700 block">{spot.borough}</span>
              <h4 className="text-xs font-bold text-stone-900 mt-0.5">{spot.name}</h4>
              <p className="text-[11px] text-stone-500 mt-1 flex items-center space-x-1">
                <MapPin className="w-3 h-3 text-stone-400 flex-shrink-0" />
                <span className="truncate">{spot.address}</span>
              </p>
              <div className="mt-2 pt-2 border-t border-stone-100 text-[10px] text-stone-600 font-medium">
                ✓ {spot.features}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Nearby Listings Catalog */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-stone-900">
              Nearby Garments Available to Swap ({listings.length})
            </h3>
            <p className="text-xs text-stone-500">Sorted by proximity to your registered location</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-stone-400 text-sm">Locating neighborhood wardrobes...</div>
        ) : listings.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-stone-200 p-8">
            <MapPin className="w-8 h-8 text-stone-400 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-stone-800">No garments found within {maxDistance}km</h4>
            <p className="text-xs text-stone-500 mt-1">Try expanding your radius to 50km or check another borough.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {listings.map(item => (
              <ListingCard
                key={item._id}
                listing={item}
                onSelect={onSelectListing}
                onSwapClick={onSwapClick}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
