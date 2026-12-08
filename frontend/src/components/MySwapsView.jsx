import React, { useState, useEffect } from 'react';
import { Repeat, MessageSquare, Check, X, Truck, CheckCircle2, Clock, MapPin, ArrowRight, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function MySwapsView({ onOpenChat, onSelectListing }) {
  const { user } = useAuth();
  const [swaps, setSwaps] = useState([]);
  const [activeTab, setActiveTab] = useState('incoming'); // 'incoming' | 'outgoing'
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadSwaps = async () => {
    try {
      const res = await api.getMySwaps();
      if (res.success) {
        setSwaps(res.swaps);
      }
    } catch (err) {
      console.error('Error loading my swaps:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSwaps();
  }, []);

  const handleUpdateStatus = async (swapId, newStatus) => {
    try {
      const res = await api.updateSwapStatus(swapId, { status: newStatus });
      if (res.success) {
        loadSwaps();
      }
    } catch (err) {
      alert(err.message || 'Failed to update swap status.');
    }
  };

  const incomingSwaps = swaps.filter(s => String(s.owner?._id || s.owner) === String(user?._id));
  const outgoingSwaps = swaps.filter(s => String(s.requester?._id || s.requester) === String(user?._id));
  const currentList = activeTab === 'incoming' ? incomingSwaps : outgoingSwaps;

  const filteredSwaps = currentList.filter(s => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'active') return ['pending', 'accepted', 'negotiating', 'in_transit'].includes(s.status);
    if (statusFilter === 'completed') return s.status === 'completed';
    return s.status === statusFilter;
  });

  const getStatusBadge = status => {
    switch (status) {
      case 'pending':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">Pending Review</span>;
      case 'accepted':
      case 'negotiating':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">Negotiating Terms</span>;
      case 'in_transit':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800">In Exchange / Transit</span>;
      case 'completed':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">Swap Completed</span>;
      case 'rejected':
      case 'cancelled':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-stone-100 text-stone-700">Declined</span>;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Title & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-black text-stone-900 tracking-tight">Active Swap Proposals & History</h1>
          <p className="text-xs text-stone-500">Track negotiations, exchange confirmations, and completed trades.</p>
        </div>

        {/* Incoming vs Outgoing Tabs */}
        <div className="flex items-center p-1 rounded-xl bg-stone-200/80">
          <button
            onClick={() => setActiveTab('incoming')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'incoming' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <span>Incoming Proposals</span>
            {incomingSwaps.length > 0 && (
              <span className="px-1.5 py-0.2 bg-emerald-600 text-white rounded-full text-[10px]">
                {incomingSwaps.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('outgoing')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'outgoing' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <span>Sent Requests</span>
            {outgoingSwaps.length > 0 && (
              <span className="px-1.5 py-0.2 bg-stone-700 text-white rounded-full text-[10px]">
                {outgoingSwaps.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Filter by status pills */}
      <div className="flex gap-2 text-xs overflow-x-auto pb-1">
        {['all', 'pending', 'negotiating', 'in_transit', 'completed'].map(st => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-xl font-semibold capitalize whitespace-nowrap transition ${
              statusFilter === st
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
            }`}
          >
            {st.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Swap Cards List */}
      {loading ? (
        <div className="text-center py-20 text-stone-400 text-sm">Loading your swap activities...</div>
      ) : filteredSwaps.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-stone-200 p-8">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
            <Repeat className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-stone-900">No swap proposals found in this category</h3>
          <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
            {activeTab === 'incoming'
              ? 'When other swappers offer items for your listed wardrobe, proposals will appear here.'
              : 'Browse other members wardrobes and propose your first clothing exchange!'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSwaps.map(swap => {
            const partner = activeTab === 'incoming' ? swap.requester : swap.owner;
            const target = swap.targetListing;
            const offered = swap.offeredListing;

            return (
              <div
                key={swap._id}
                className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm hover:shadow-md transition space-y-4"
              >
                {/* Header: Partner + Status */}
                <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                  <div className="flex items-center space-x-3">
                    <img
                      src={partner?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                      alt={partner?.name}
                      className="w-9 h-9 rounded-full object-cover ring-2 ring-emerald-500"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-stone-900">{partner?.name}</h4>
                      <p className="text-[11px] text-stone-400">
                        {partner?.location?.city || 'Local Area'} • Initiated {new Date(swap.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {getStatusBadge(swap.status)}
                  </div>
                </div>

                {/* Items Being Exchanged Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Your Item */}
                  <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center space-x-3">
                    <img
                      src={(activeTab === 'incoming' ? target : offered)?.images?.[0]}
                      alt="Garment"
                      className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-bold uppercase text-stone-400 block">
                        {activeTab === 'incoming' ? 'Your Listing Requested' : 'Item You Offered'}
                      </span>
                      <p className="text-xs font-bold text-stone-900 truncate">
                        {(activeTab === 'incoming' ? target : offered)?.title}
                      </p>
                      <span className="text-xs font-extrabold text-emerald-700">
                        ${(activeTab === 'incoming' ? target : offered)?.estimatedValue} Value
                      </span>
                    </div>
                  </div>

                  {/* Partner's Item */}
                  <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200 flex items-center space-x-3">
                    <img
                      src={(activeTab === 'incoming' ? offered : target)?.images?.[0]}
                      alt="Garment"
                      className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-bold uppercase text-emerald-700 block">
                        {activeTab === 'incoming' ? 'Offered to You in Trade' : 'Item You Will Receive'}
                      </span>
                      <p className="text-xs font-bold text-stone-900 truncate">
                        {(activeTab === 'incoming' ? offered : target)?.title}
                      </p>
                      <span className="text-xs font-extrabold text-emerald-800">
                        ${(activeTab === 'incoming' ? offered : target)?.estimatedValue} Value
                      </span>
                    </div>
                  </div>
                </div>

                {/* Note */}
                {swap.requesterNote && (
                  <p className="text-xs text-stone-600 bg-stone-50 p-2.5 rounded-xl border border-stone-100 italic">
                    "{swap.requesterNote}"
                  </p>
                )}

                {/* Action Toolbar */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100">
                  <div className="text-xs text-stone-500 flex items-center space-x-2">
                    <span className="font-semibold capitalize">Logistics: {swap.exchangeMethod?.replace('_', ' ')}</span>
                    {swap.agreementConfirmed?.requesterConfirmed && swap.agreementConfirmed?.ownerConfirmed && (
                      <span className="text-emerald-700 font-bold flex items-center space-x-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Terms Agreed</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {/* Incoming pending actions */}
                    {activeTab === 'incoming' && swap.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleUpdateStatus(swap._id, 'rejected')}
                          className="px-3 py-1.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 text-xs font-semibold transition"
                        >
                          Decline
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(swap._id, 'accepted')}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm"
                        >
                          Accept Proposal
                        </button>
                      </>
                    )}

                    {/* In transit completion action */}
                    {swap.status === 'in_transit' && (
                      <button
                        onClick={() => handleUpdateStatus(swap._id, 'completed')}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm flex items-center space-x-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Item Received (Complete)</span>
                      </button>
                    )}

                    {/* Chat launcher */}
                    <button
                      onClick={() => onOpenChat(swap._id)}
                      className="px-3.5 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition flex items-center space-x-1.5 shadow-sm"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Negotiation Chat</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
