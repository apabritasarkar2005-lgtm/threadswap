import React, { useState, useEffect } from 'react';
import { X, Repeat, ArrowRightLeft, MapPin, Truck, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function SwapRequestModal({ targetListing, onClose, onSuccess }) {
  const { user } = useAuth();
  const [userListings, setUserListings] = useState([]);
  const [selectedOfferId, setSelectedOfferId] = useState('');
  const [exchangeMethod, setExchangeMethod] = useState('local_meetup');
  const [meetupLocation, setMeetupLocation] = useState('Local Public Safe Exchange Spot');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingListings, setFetchingListings] = useState(true);
  const [error, setError] = useState('');

  // Fetch available items owned by the logged-in user
  useEffect(() => {
    async function loadUserItems() {
      try {
        const res = await api.getListings({ ownerId: user._id, status: 'available' });
        if (res.success) {
          setUserListings(res.listings);
          if (res.listings.length > 0) {
            setSelectedOfferId(res.listings[0]._id);
          }
        }
      } catch (err) {
        console.error('Failed to load user garments:', err);
      } finally {
        setFetchingListings(false);
      }
    }
    if (user) {
      loadUserItems();
    }
  }, [user]);

  const selectedOfferedListing = userListings.find(l => l._id === selectedOfferId);

  // Compute live fairness comparison
  const targetVal = targetListing?.estimatedValue || 0;
  const offeredVal = selectedOfferedListing?.estimatedValue || 0;
  const diff = Math.abs(targetVal - offeredVal);
  const maxVal = Math.max(targetVal, offeredVal) || 1;
  const pctDiff = Math.round((diff / maxVal) * 100);

  let fairnessVerdict = 'Fair Swap';
  let badgeColor = 'bg-emerald-100 text-emerald-800 border-emerald-300';

  if (pctDiff > 20) {
    if (targetVal > offeredVal) {
      fairnessVerdict = 'Favors Target Owner';
      badgeColor = 'bg-amber-100 text-amber-800 border-amber-300';
    } else {
      fairnessVerdict = 'Favors Requester';
      badgeColor = 'bg-blue-100 text-blue-800 border-blue-300';
    }
  }

  const handleSubmit = async e => {
    e.preventDefault();
    if (!selectedOfferId) {
      setError('Please select an item from your wardrobe to offer.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api.createSwap({
        targetListingId: targetListing._id,
        offeredListingId: selectedOfferId,
        requesterNote: note.trim() || `Proposed swap: "${selectedOfferedListing?.title}" for your "${targetListing.title}".`,
        exchangeMethod,
        meetupLocation
      });

      if (res.success) {
        onSuccess(res.swapRequest);
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Failed to submit swap proposal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-stone-50/50">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-emerald-600 text-white rounded-xl">
              <Repeat className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-stone-900">Propose Clothing Swap</h2>
              <p className="text-xs text-stone-500">Zero-cash barter exchange between swappers</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Comparison Cards: You Want vs You Offer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative">
            {/* Target Item Card */}
            <div className="p-4 rounded-2xl border border-stone-200 bg-stone-50/60">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-2">You Want</span>
              <div className="flex space-x-3">
                <img
                  src={targetListing?.images?.[0] || 'https://images.unsplash.com/photo-1523381294911-8d3cead13475?auto=format&fit=crop&w=400&q=80'}
                  alt={targetListing?.title}
                  className="w-16 h-16 rounded-xl object-cover border border-stone-200 flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-stone-900 truncate">{targetListing?.title}</p>
                  <p className="text-[11px] text-stone-500">{targetListing?.brand} • Size {targetListing?.size}</p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-xs font-extrabold text-emerald-700">${targetVal} Value</span>
                    <span className="text-[10px] text-stone-400">{targetListing?.location?.city}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Offered Item Selector Card */}
            <div className="p-4 rounded-2xl border-2 border-emerald-500 bg-emerald-50/30">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block mb-2">You Offer</span>
              {fetchingListings ? (
                <p className="text-xs text-stone-400 py-4">Loading your wardrobe items...</p>
              ) : userListings.length === 0 ? (
                <div className="text-xs text-stone-600 py-2">
                  <p className="font-semibold text-amber-800 mb-1">No garments available to swap!</p>
                  <p className="text-[11px]">Please list at least one garment from your wardrobe before sending swap proposals.</p>
                </div>
              ) : (
                <div>
                  <select
                    value={selectedOfferId}
                    onChange={e => setSelectedOfferId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-xs font-semibold bg-white focus:ring-2 focus:ring-emerald-500 mb-2 truncate"
                  >
                    {userListings.map(item => (
                      <option key={item._id} value={item._id}>
                        {item.title} (${item.estimatedValue} - {item.size})
                      </option>
                    ))}
                  </select>

                  {selectedOfferedListing && (
                    <div className="flex space-x-3 items-center">
                      <img
                        src={selectedOfferedListing.images?.[0]}
                        alt={selectedOfferedListing.title}
                        className="w-10 h-10 rounded-lg object-cover border border-stone-200 flex-shrink-0"
                      />
                      <div className="text-xs">
                        <span className="font-bold text-emerald-800">${offeredVal} Est. Value</span>
                        <span className="text-stone-500 text-[11px] block">{selectedOfferedListing.condition}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Value Comparison & Fairness Meter */}
          {selectedOfferedListing && (
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-600 uppercase tracking-wide">Fairness Assessment</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${badgeColor}`}>
                  {fairnessVerdict} ({pctDiff}% variance)
                </span>
              </div>

              {/* Progress Comparison Bar */}
              <div className="w-full bg-stone-200 h-2.5 rounded-full overflow-hidden flex">
                <div
                  className="bg-stone-600 h-full"
                  style={{ width: `${(targetVal / (targetVal + offeredVal || 1)) * 100}%` }}
                  title={`Target: $${targetVal}`}
                ></div>
                <div
                  className="bg-emerald-500 h-full"
                  style={{ width: `${(offeredVal / (targetVal + offeredVal || 1)) * 100}%` }}
                  title={`Offered: $${offeredVal}`}
                ></div>
              </div>

              <div className="flex justify-between text-[11px] text-stone-500 font-medium">
                <span>Target item: ${targetVal}</span>
                <span>Difference: ${diff}</span>
                <span>Your item: ${offeredVal}</span>
              </div>
            </div>
          )}

          {/* Exchange Method */}
          <div>
            <label className="block text-xs font-bold uppercase text-stone-600 mb-2">Exchange Logistics Preference</label>
            <div className="grid grid-cols-2 gap-3">
              <div
                onClick={() => setExchangeMethod('local_meetup')}
                className={`p-3 rounded-2xl border-2 cursor-pointer transition flex items-center space-x-3 ${
                  exchangeMethod === 'local_meetup' ? 'border-emerald-600 bg-emerald-50/50' : 'border-stone-200 bg-white hover:bg-stone-50'
                }`}
              >
                <MapPin className={`w-5 h-5 ${exchangeMethod === 'local_meetup' ? 'text-emerald-600' : 'text-stone-400'}`} />
                <div>
                  <p className="text-xs font-bold text-stone-900">Local Hand-off</p>
                  <p className="text-[11px] text-stone-500">Meet in public space</p>
                </div>
              </div>

              <div
                onClick={() => setExchangeMethod('courier_shipping')}
                className={`p-3 rounded-2xl border-2 cursor-pointer transition flex items-center space-x-3 ${
                  exchangeMethod === 'courier_shipping' ? 'border-emerald-600 bg-emerald-50/50' : 'border-stone-200 bg-white hover:bg-stone-50'
                }`}
              >
                <Truck className={`w-5 h-5 ${exchangeMethod === 'courier_shipping' ? 'text-emerald-600' : 'text-stone-400'}`} />
                <div>
                  <p className="text-xs font-bold text-stone-900">Courier Shipping</p>
                  <p className="text-[11px] text-stone-500">Tracked domestic mail</p>
                </div>
              </div>
            </div>
          </div>

          {/* Negotiation note */}
          <div>
            <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Message to Item Owner</label>
            <textarea
              rows="2"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Hi! I'd love to swap my jacket for your trench. Both items are in great condition..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-emerald-500"
            ></textarea>
          </div>

          {/* Buttons */}
          <div className="pt-2 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-sm font-semibold hover:bg-stone-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || userListings.length === 0}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md shadow-emerald-600/20 disabled:opacity-50 transition"
            >
              {loading ? 'Sending Request...' : 'Send Swap Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
