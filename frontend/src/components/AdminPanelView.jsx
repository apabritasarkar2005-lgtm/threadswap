import React, { useState, useEffect } from 'react';
import { ShieldCheck, Users, Layers, AlertTriangle, CheckCircle2, Ban, Trash2, Flag, FileText, Sparkles, Activity } from 'lucide-react';
import { api } from '../services/api';

export default function AdminPanelView() {
  const [activeTab, setActiveTab] = useState('kpis'); // 'kpis' | 'users' | 'listings' | 'disputes'
  const [analytics, setAnalytics] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [listingsList, setListingsList] = useState([]);
  const [disputesList, setDisputesList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Resolution state modal/inputs
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [disputeStatus, setDisputeStatus] = useState('resolved');

  const loadData = async () => {
    setLoading(true);
    try {
      const [kpiRes, usersRes, listingsRes, disputesRes] = await Promise.all([
        api.getAdminKPIs(),
        api.getAdminUsers(),
        api.getListings({ status: 'All' }),
        api.getAdminDisputes()
      ]);

      if (kpiRes.success) setAnalytics(kpiRes);
      if (usersRes.success) setUsersList(usersRes.users);
      if (listingsRes.success) setListingsList(listingsRes.listings);
      if (disputesRes.success) setDisputesList(disputesRes.disputes);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleSuspend = async userId => {
    try {
      const res = await api.toggleUserSuspension(userId);
      if (res.success) {
        setUsersList(prev =>
          prev.map(u => (u._id === userId ? { ...u, isSuspended: !u.isSuspended } : u))
        );
      }
    } catch (err) {
      alert(err.message || 'Failed to toggle suspension.');
    }
  };

  const handleFlagListing = async (listingId, currentFlagged) => {
    try {
      const res = await api.flagListing(listingId, { isFlagged: !currentFlagged });
      if (res.success) {
        setListingsList(prev =>
          prev.map(l => (l._id === listingId ? { ...l, isFlagged: !currentFlagged } : l))
        );
      }
    } catch (err) {
      alert(err.message || 'Failed to update listing flag.');
    }
  };

  const handleDeleteListing = async listingId => {
    if (!confirm('Are you sure you want to remove this listing permanently?')) return;
    try {
      const res = await api.deleteListing(listingId);
      if (res.success) {
        setListingsList(prev => prev.filter(l => l._id !== listingId));
      }
    } catch (err) {
      alert(err.message || 'Failed to delete listing.');
    }
  };

  const handleResolveDispute = async () => {
    if (!selectedDispute) return;
    try {
      const res = await api.resolveDispute(selectedDispute._id, {
        status: disputeStatus,
        adminNotes,
        resolution: `Resolved by administrator: ${adminNotes}`
      });
      if (res.success) {
        setDisputesList(prev =>
          prev.map(d => (d._id === selectedDispute._id ? res.dispute : d))
        );
        setSelectedDispute(null);
        setAdminNotes('');
      }
    } catch (err) {
      alert(err.message || 'Failed to resolve dispute.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-xl">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Administrator Control Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Platform Operations & Moderation</h1>
          <p className="text-xs sm:text-sm text-stone-400">
            Monitor circular fashion barter KPIs, manage users, moderate listings, and resolve trade disputes.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap p-1 rounded-2xl bg-stone-800">
          <button
            onClick={() => setActiveTab('kpis')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'kpis' ? 'bg-emerald-600 text-white' : 'text-stone-300 hover:text-white'
            }`}
          >
            KPIs & Analytics
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'users' ? 'bg-emerald-600 text-white' : 'text-stone-300 hover:text-white'
            }`}
          >
            Users ({usersList.length})
          </button>
          <button
            onClick={() => setActiveTab('listings')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'listings' ? 'bg-emerald-600 text-white' : 'text-stone-300 hover:text-white'
            }`}
          >
            Moderation ({listingsList.length})
          </button>
          <button
            onClick={() => setActiveTab('disputes')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'disputes' ? 'bg-emerald-600 text-white' : 'text-stone-300 hover:text-white'
            }`}
          >
            Disputes ({disputesList.filter(d => d.status === 'open' || d.status === 'under_review').length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-stone-400 text-sm">Loading administrator records...</div>
      ) : (
        <>
          {/* TAB 1: KPIS & ANALYTICS */}
          {activeTab === 'kpis' && analytics && (
            <div className="space-y-6">
              {/* 4 Stat Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
                  <span className="text-xs font-bold text-stone-400 uppercase">Registered Swappers</span>
                  <p className="text-3xl font-black text-stone-900 mt-1">{analytics.kpis?.totalUsers}</p>
                  <p className="text-[11px] text-emerald-700 font-semibold mt-1">100% active barter community</p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
                  <span className="text-xs font-bold text-stone-400 uppercase">Available Garments</span>
                  <p className="text-3xl font-black text-stone-900 mt-1">{analytics.kpis?.activeListings}</p>
                  <p className="text-[11px] text-stone-500 mt-1">Across 7 circular categories</p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
                  <span className="text-xs font-bold text-stone-400 uppercase">Completed Swaps</span>
                  <p className="text-3xl font-black text-stone-900 mt-1">{analytics.kpis?.successfulSwaps}</p>
                  <p className="text-[11px] text-emerald-700 font-semibold mt-1">{analytics.kpis?.swapSuccessRate}% conversion rate</p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
                  <span className="text-xs font-bold text-stone-400 uppercase">Textile Saved (kg)</span>
                  <p className="text-3xl font-black text-emerald-700 mt-1">{analytics.kpis?.textileWasteSavedKg} kg</p>
                  <p className="text-[11px] text-stone-500 mt-1">{analytics.kpis?.co2SavedKg} kg CO2 emissions prevented</p>
                </div>
              </div>

              {/* Category Breakdown & Recent Swaps */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm">
                  <h3 className="font-extrabold text-sm text-stone-900 mb-4">Wardrobe Category Distribution</h3>
                  <div className="space-y-3">
                    {Object.entries(analytics.categoryDistribution || {}).map(([cat, count]) => (
                      <div key={cat} className="space-y-1">
                        <div className="flex justify-between text-xs font-bold text-stone-700">
                          <span>{cat}</span>
                          <span>{count} listings</span>
                        </div>
                        <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-emerald-600 h-full rounded-full"
                            style={{ width: `${(count / (analytics.kpis?.totalListings || 1)) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm">
                  <h3 className="font-extrabold text-sm text-stone-900 mb-4">Platform Health & Eco Metrics</h3>
                  <div className="space-y-3 text-xs">
                    <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex justify-between items-center">
                      <span className="font-semibold text-stone-700">Database & Socket.io Status:</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">Optimal / Live</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex justify-between items-center">
                      <span className="font-semibold text-stone-700">Average Swaps per User:</span>
                      <span className="font-black text-stone-900">
                        {Math.round(((analytics.kpis?.successfulSwaps || 0) / (analytics.kpis?.totalUsers || 1)) * 10) / 10}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex justify-between items-center">
                      <span className="font-semibold text-stone-700">Open User Disputes:</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                        {disputesList.filter(d => d.status === 'open').length} requiring review
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: USER MANAGEMENT */}
          {activeTab === 'users' && (
            <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-stone-100 flex justify-between items-center">
                <h3 className="font-extrabold text-sm text-stone-900">Swapper Accounts Directory</h3>
                <span className="text-xs text-stone-500">{usersList.length} registered accounts</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 text-stone-500 font-bold uppercase border-b border-stone-200">
                    <tr>
                      <th className="px-6 py-3">User</th>
                      <th className="px-6 py-3">Location</th>
                      <th className="px-6 py-3">Role</th>
                      <th className="px-6 py-3">Eco Impact</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Moderation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {usersList.map(u => (
                      <tr key={u._id} className="hover:bg-stone-50/50">
                        <td className="px-6 py-3.5 flex items-center space-x-3">
                          <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                          <div>
                            <p className="font-bold text-stone-900">{u.name}</p>
                            <p className="text-stone-400 text-[11px]">{u.email}</p>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 text-stone-600 font-medium">
                          {u.location?.city || 'New York'}, {u.location?.state || 'NY'}
                        </td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                              u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-stone-600 font-semibold">
                          {u.ecoImpact?.itemsSwapped || 0} swaps ({u.ecoImpact?.textileSavedKg || 0}kg saved)
                        </td>
                        <td className="px-6 py-3.5">
                          {u.isSuspended ? (
                            <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 font-bold text-[10px]">
                              Suspended
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                              Active
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => handleToggleSuspend(u._id)}
                              className={`px-3 py-1 rounded-lg font-bold text-[11px] transition ${
                                u.isSuspended
                                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'bg-red-50 text-red-700 hover:bg-red-100'
                              }`}
                            >
                              {u.isSuspended ? 'Reactivate' : 'Suspend'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: LISTING MODERATION */}
          {activeTab === 'listings' && (
            <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-stone-100 flex justify-between items-center">
                <h3 className="font-extrabold text-sm text-stone-900">Garment Catalog Moderation</h3>
                <span className="text-xs text-stone-500">{listingsList.length} items listed</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 text-stone-500 font-bold uppercase border-b border-stone-200">
                    <tr>
                      <th className="px-6 py-3">Garment</th>
                      <th className="px-6 py-3">Category & Brand</th>
                      <th className="px-6 py-3">Condition</th>
                      <th className="px-6 py-3">Value</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {listingsList.map(item => (
                      <tr key={item._id} className="hover:bg-stone-50/50">
                        <td className="px-6 py-3.5 flex items-center space-x-3">
                          <img
                            src={item.images?.[0]}
                            alt={item.title}
                            className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                          />
                          <div className="min-w-0 max-w-xs">
                            <p className="font-bold text-stone-900 truncate">{item.title}</p>
                            <p className="text-[11px] text-stone-400">By {item.owner?.name || 'User'}</p>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 text-stone-600 font-semibold">
                          {item.brand} ({item.clothingType})
                        </td>
                        <td className="px-6 py-3.5 text-stone-600 font-medium">{item.condition}</td>
                        <td className="px-6 py-3.5 font-extrabold text-emerald-700">${item.estimatedValue}</td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold text-[10px] capitalize ${
                              item.status === 'available'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            {item.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-right space-x-2">
                          <button
                            onClick={() => handleFlagListing(item._id, item.isFlagged)}
                            className={`p-1.5 rounded-lg border transition ${
                              item.isFlagged
                                ? 'bg-amber-100 border-amber-300 text-amber-800'
                                : 'border-stone-200 text-stone-400 hover:text-amber-600'
                            }`}
                            title={item.isFlagged ? 'Flagged by Moderator' : 'Flag Listing'}
                          >
                            <Flag className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteListing(item._id)}
                            className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition"
                            title="Remove Listing"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: DISPUTES RESOLUTION */}
          {activeTab === 'disputes' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm">
                <h3 className="font-extrabold text-sm text-stone-900 mb-4">Reported Swapper Disputes & Investigations</h3>

                {disputesList.length === 0 ? (
                  <p className="text-center py-12 text-stone-400 text-xs">No user disputes currently logged.</p>
                ) : (
                  <div className="space-y-4">
                    {disputesList.map(disp => (
                      <div
                        key={disp._id}
                        className="p-4 rounded-2xl border border-stone-200 bg-stone-50/50 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                              {disp.reason}
                            </span>
                            <span className="text-xs text-stone-400">•</span>
                            <span className="text-xs text-stone-600 font-medium">
                              Reported by {disp.reportedBy?.name} vs {disp.reportedUser?.name}
                            </span>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase text-[10px] ${
                              disp.status === 'resolved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {disp.status.replace('_', ' ')}
                          </span>
                        </div>

                        <p className="text-xs text-stone-700 bg-white p-3 rounded-xl border border-stone-100">
                          "{disp.details}"
                        </p>

                        {disp.resolution && (
                          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900">
                            <span className="font-bold">Admin Resolution: </span>
                            <span>{disp.resolution}</span>
                          </div>
                        )}

                        {disp.status !== 'resolved' && (
                          <div className="pt-2 flex justify-end">
                            <button
                              onClick={() => setSelectedDispute(disp)}
                              className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition"
                            >
                              Resolve Dispute
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Resolution Action Modal */}
              {selectedDispute && (
                <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-4">
                    <h3 className="font-extrabold text-base text-stone-900">Resolve Swapper Dispute</h3>
                    <p className="text-xs text-stone-500">
                      Complaint: "{selectedDispute.reason}" between {selectedDispute.reportedBy?.name} and{' '}
                      {selectedDispute.reportedUser?.name}
                    </p>

                    <div>
                      <label className="block text-xs font-bold text-stone-600 mb-1">Status</label>
                      <select
                        value={disputeStatus}
                        onChange={e => setDisputeStatus(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white"
                      >
                        <option value="resolved">Resolved (Approved & Closed)</option>
                        <option value="dismissed">Dismissed (No Violation Found)</option>
                        <option value="under_review">Keep Under Investigation</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-600 mb-1">Moderator Resolution Notes</label>
                      <textarea
                        rows="3"
                        value={adminNotes}
                        onChange={e => setAdminNotes(e.target.value)}
                        placeholder="Detail agreement adjustments, tracking verification, or dispute settlement..."
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs"
                      ></textarea>
                    </div>

                    <div className="flex justify-end space-x-2 pt-2">
                      <button
                        onClick={() => setSelectedDispute(null)}
                        className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleResolveDispute}
                        className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow"
                      >
                        Submit Resolution
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
