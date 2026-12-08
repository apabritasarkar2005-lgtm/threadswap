import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { api } from './services/api';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ImpactBanner from './components/ImpactBanner';
import ListingCard from './components/ListingCard';
import ListingModal from './components/ListingModal';
import CreateListingModal from './components/CreateListingModal';
import SwapRequestModal from './components/SwapRequestModal';
import MySwapsView from './components/MySwapsView';
import NegotiationChatModal from './components/NegotiationChatModal';
import SwapCalculatorView from './components/SwapCalculatorView';
import LocationMatchView from './components/LocationMatchView';
import AdminPanelView from './components/AdminPanelView';
import UserProfileView from './components/UserProfileView';
import AuthModal from './components/AuthModal';
import DisputeModal from './components/DisputeModal';
import { Search, Filter, Sparkles, SlidersHorizontal, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function App() {
  const { user, isAuthenticated, isAdmin } = useAuth();

  // Navigation State
  const [activeTab, setActiveTab] = useState('explore'); // 'explore' | 'calculator' | 'nearby' | 'my-swaps' | 'admin' | 'profile'

  // Listings & Filter State
  const [listings, setListings] = useState([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category: 'All',
    clothingType: 'All',
    condition: 'All',
    brandTier: 'All',
    size: 'All',
    sortBy: 'newest'
  });

  // Platform Impact Stats
  const [impactStats, setImpactStats] = useState({
    textileWasteSavedKg: 55.2,
    co2SavedKg: 690,
    successfulSwaps: 46,
    totalUsers: 12
  });

  // Active Swaps count for badge
  const [mySwapsCount, setMySwapsCount] = useState(0);

  // Modals State
  const [selectedListing, setSelectedListing] = useState(null);
  const [swapTargetListing, setSwapTargetListing] = useState(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [activeChatSwapId, setActiveChatSwapId] = useState(null);
  const [disputeSwap, setDisputeSwap] = useState(null);

  // Toast Notification
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Load Listings
  const fetchListings = async () => {
    setLoadingListings(true);
    try {
      const queryParams = {
        status: 'available',
        sortBy: filters.sortBy
      };
      if (filters.search) queryParams.search = filters.search;
      if (filters.category !== 'All') queryParams.category = filters.category;
      if (filters.clothingType !== 'All') queryParams.clothingType = filters.clothingType;
      if (filters.condition !== 'All') queryParams.condition = filters.condition;
      if (filters.brandTier !== 'All') queryParams.brandTier = filters.brandTier;
      if (filters.size !== 'All') queryParams.size = filters.size;

      const res = await api.getListings(queryParams);
      if (res.success) {
        setListings(res.listings);
      }
    } catch (err) {
      console.error('Failed to fetch listings:', err);
    } finally {
      setLoadingListings(false);
    }
  };

  // Load platform stats
  const fetchStats = async () => {
    try {
      const res = await api.getAdminKPIs().catch(() => null);
      if (res && res.success && res.kpis) {
        setImpactStats(res.kpis);
      }
    } catch (err) {}
  };

  // Load user swap count
  const fetchUserSwapsCount = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.getMySwaps();
      if (res.success) {
        const active = res.swaps.filter(s =>
          ['pending', 'accepted', 'negotiating', 'in_transit'].includes(s.status)
        ).length;
        setMySwapsCount(active);
      }
    } catch (err) {}
  };

  useEffect(() => {
    fetchListings();
  }, [filters]);

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchUserSwapsCount();
  }, [user, isAuthenticated]);

  const handleSwapClick = listing => {
    if (!isAuthenticated) {
      setAuthModalOpen(true);
      return;
    }
    setSwapTargetListing(listing);
  };

  const handleCreateSuccess = newListing => {
    showToast(`"${newListing.title}" successfully added to your wardrobe!`);
    fetchListings();
    fetchStats();
  };

  const handleSwapSentSuccess = swap => {
    showToast('Swap proposal sent! Open Negotiation Chat in My Swaps to discuss terms.');
    fetchListings();
    fetchUserSwapsCount();
    setActiveTab('my-swaps');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fafaf9]">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-2">
          <div
            className={`flex items-center space-x-2.5 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold text-white border ${
              toast.type === 'error' ? 'bg-red-600 border-red-500' : 'bg-emerald-700 border-emerald-600'
            }`}
          >
            {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenCreate={() => (isAuthenticated ? setCreateModalOpen(true) : setAuthModalOpen(true))}
        onOpenAuth={() => setAuthModalOpen(true)}
        mySwapsCount={mySwapsCount}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* VIEW 1: EXPLORE WARDROBES */}
        {activeTab === 'explore' && (
          <div className="space-y-8">
            {/* Impact Banner */}
            <ImpactBanner stats={impactStats} />

            {/* Search & Filter Header */}
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Search Box */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={filters.search}
                    onChange={e => setFilters({ ...filters, search: e.target.value })}
                    placeholder="Search brand, vintage sherpa, dress, trench coat, city..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-stone-200 bg-white text-xs shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  {filters.search && (
                    <button
                      onClick={() => setFilters({ ...filters, search: '' })}
                      className="absolute right-3.5 top-3 text-stone-400 hover:text-stone-600 text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Secondary Select Dropdowns */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <select
                    value={filters.clothingType}
                    onChange={e => setFilters({ ...filters, clothingType: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-stone-200 bg-white font-semibold text-stone-700"
                  >
                    <option value="All">All Clothing Types</option>
                    {['Jacket', 'Dress', 'Sweater', 'Jeans', 'T-Shirt', 'Shoes', 'Bag', 'Accessories'].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>

                  <select
                    value={filters.condition}
                    onChange={e => setFilters({ ...filters, condition: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-stone-200 bg-white font-semibold text-stone-700"
                  >
                    <option value="All">All Conditions</option>
                    {['Brand New with Tags', 'Like New', 'Gently Used', 'Well Worn'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>

                  <select
                    value={filters.brandTier}
                    onChange={e => setFilters({ ...filters, brandTier: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-stone-200 bg-white font-semibold text-stone-700"
                  >
                    <option value="All">All Brand Tiers</option>
                    {['Luxury', 'Premium', 'High Street', 'Vintage', 'Fast Fashion'].map(bt => (
                      <option key={bt} value={bt}>{bt}</option>
                    ))}
                  </select>

                  <select
                    value={filters.sortBy}
                    onChange={e => setFilters({ ...filters, sortBy: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-stone-200 bg-white font-semibold text-stone-700"
                  >
                    <option value="newest">Recently Listed</option>
                    <option value="value_high">Value: High to Low</option>
                    <option value="value_low">Value: Low to High</option>
                  </select>
                </div>
              </div>

              {/* Category Chips Bar */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
                {['All', 'Women', 'Men', 'Unisex', 'Outerwear', 'Footwear', 'Accessories'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setFilters({ ...filters, category: cat })}
                    className={`px-4 py-2 rounded-xl font-bold whitespace-nowrap transition ${
                      filters.category === cat
                        ? 'bg-stone-900 text-white shadow-sm'
                        : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Clothing Catalog Grid */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Showing {listings.length} sustainable garments available for barter</span>
                {(filters.category !== 'All' || filters.clothingType !== 'All' || filters.search) && (
                  <button
                    onClick={() =>
                      setFilters({
                        search: '',
                        category: 'All',
                        clothingType: 'All',
                        condition: 'All',
                        brandTier: 'All',
                        size: 'All',
                        sortBy: 'newest'
                      })
                    }
                    className="text-emerald-700 font-bold hover:underline"
                  >
                    Reset all filters
                  </button>
                )}
              </div>

              {loadingListings ? (
                <div className="text-center py-20 text-stone-400 text-sm">
                  <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                  <p>Searching wardrobes...</p>
                </div>
              ) : listings.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl border border-stone-200 p-8">
                  <p className="text-base font-bold text-stone-800">No clothing listings match your filters.</p>
                  <p className="text-xs text-stone-500 mt-1">Try relaxing some criteria or list an item to start trading!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {listings.map(item => (
                    <ListingCard
                      key={item._id}
                      listing={item}
                      onSelect={listing => setSelectedListing(listing)}
                      onSwapClick={handleSwapClick}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: SWAP VALUE CALCULATOR */}
        {activeTab === 'calculator' && (
          <SwapCalculatorView
            onSelectListing={listing => setSelectedListing(listing)}
            onSwapClick={handleSwapClick}
          />
        )}

        {/* VIEW 3: LOCATION-BASED SWAP EXPLORER */}
        {activeTab === 'nearby' && (
          <LocationMatchView
            onSelectListing={listing => setSelectedListing(listing)}
            onSwapClick={handleSwapClick}
          />
        )}

        {/* VIEW 4: MY SWAPS DASHBOARD */}
        {activeTab === 'my-swaps' && (
          <MySwapsView
            onOpenChat={swapId => setActiveChatSwapId(swapId)}
            onSelectListing={listing => setSelectedListing(listing)}
          />
        )}

        {/* VIEW 5: ADMIN PANEL */}
        {activeTab === 'admin' && <AdminPanelView />}

        {/* VIEW 6: USER PROFILE */}
        {activeTab === 'profile' && (
          <UserProfileView
            onOpenCreate={() => setCreateModalOpen(true)}
            onSelectListing={listing => setSelectedListing(listing)}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* MODALS */}
      {selectedListing && (
        <ListingModal
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
          onSwapClick={handleSwapClick}
        />
      )}

      {createModalOpen && (
        <CreateListingModal
          onClose={() => setCreateModalOpen(false)}
          onSuccess={handleCreateSuccess}
        />
      )}

      {swapTargetListing && (
        <SwapRequestModal
          targetListing={swapTargetListing}
          onClose={() => setSwapTargetListing(null)}
          onSuccess={handleSwapSentSuccess}
        />
      )}

      {activeChatSwapId && (
        <NegotiationChatModal
          swapId={activeChatSwapId}
          onClose={() => setActiveChatSwapId(null)}
          onOpenDispute={swap => setDisputeSwap(swap)}
          onSwapUpdated={() => {
            fetchUserSwapsCount();
            fetchStats();
          }}
        />
      )}

      {disputeSwap && (
        <DisputeModal
          swap={disputeSwap}
          onClose={() => setDisputeSwap(null)}
          onSuccess={() => showToast('Dispute ticket filed with platform moderator.')}
        />
      )}

      {authModalOpen && (
        <AuthModal
          onClose={() => setAuthModalOpen(false)}
          onSuccess={() => {
            showToast('Welcome to ThreadSwap!');
            fetchUserSwapsCount();
          }}
        />
      )}
    </div>
  );
}
