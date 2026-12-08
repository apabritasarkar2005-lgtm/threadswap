import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Layers, Wind, Recycle, Award, MapPin, Phone, Mail, Edit3, Trash2, PlusCircle } from 'lucide-react';

export default function UserProfileView({ onOpenCreate, onSelectListing }) {
  const { user, login } = useAuth();
  const [userListings, setUserListings] = useState([]);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    bio: user?.bio || '',
    phone: user?.phone || '',
    city: user?.location?.city || '',
    state: user?.location?.state || ''
  });
  const [saving, setSaving] = useState(false);

  const loadListings = async () => {
    if (!user) return;
    try {
      const res = await api.getListings({ ownerId: user._id, status: 'All' });
      if (res.success) {
        setUserListings(res.listings);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadListings();
  }, [user]);

  const handleUpdate = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateProfile({
        bio: formData.bio,
        phone: formData.phone,
        location: {
          city: formData.city,
          state: formData.state,
          coordinates: user.location?.coordinates || { lat: 40.7128, lng: -74.006 }
        }
      });
      if (res.success) {
        setEditing(false);
        window.location.reload(); // refresh context
      }
    } catch (err) {
      alert(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteListing = async id => {
    if (!confirm('Remove this listing from your active wardrobe?')) return;
    try {
      const res = await api.deleteListing(id);
      if (res.success) {
        setUserListings(prev => prev.filter(l => l._id !== id));
      }
    } catch (err) {
      alert(err.message || 'Failed to remove listing.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Profile Card */}
      <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-center md:items-start gap-6">
        <img
          src={user?.avatar}
          alt={user?.name}
          className="w-24 h-24 rounded-full object-cover ring-4 ring-emerald-500 shadow-md"
        />

        <div className="flex-1 text-center md:text-left space-y-2">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl font-black text-stone-900">{user?.name}</h1>
              <p className="text-xs text-stone-500 flex items-center justify-center md:justify-start space-x-2 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-stone-400" />
                <span>{user?.location?.city}, {user?.location?.state}</span>
                <span>•</span>
                <Mail className="w-3.5 h-3.5 text-stone-400" />
                <span>{user?.email}</span>
              </p>
            </div>

            <button
              onClick={() => setEditing(!editing)}
              className="px-3.5 py-1.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-bold transition flex items-center justify-center space-x-1.5 self-center md:self-auto"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{editing ? 'Cancel' : 'Edit Profile'}</span>
            </button>
          </div>

          <p className="text-xs text-stone-600 leading-relaxed max-w-2xl">{user?.bio}</p>

          {/* Edit form */}
          {editing && (
            <form onSubmit={handleUpdate} className="mt-4 p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3 text-xs text-left">
              <div>
                <label className="block font-bold text-stone-600 mb-1">Bio</label>
                <textarea
                  value={formData.bio}
                  onChange={e => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white"
                  rows="2"
                ></textarea>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-600 mb-1">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={e => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-xl border border-stone-300 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-600 mb-1">Phone</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-xl border border-stone-300 text-xs bg-white"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Personal Eco Impact Highlights */}
      <div className="space-y-3">
        <h3 className="font-extrabold text-sm text-stone-900 uppercase tracking-wider">Your Environmental Ledger</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-emerald-900 text-white p-5 rounded-2xl shadow-sm">
            <div className="flex items-center space-x-2 mb-2 text-emerald-300">
              <Recycle className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Swapped Garments</span>
            </div>
            <p className="text-3xl font-black">{user?.ecoImpact?.itemsSwapped || 0}</p>
            <p className="text-[11px] text-emerald-200 mt-1">Direct barter transactions completed</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
            <div className="flex items-center space-x-2 mb-2 text-stone-700">
              <Layers className="w-5 h-5 text-emerald-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">Textile Diverted</span>
            </div>
            <p className="text-3xl font-black text-stone-900">
              {user?.ecoImpact?.textileSavedKg || 0} <span className="text-lg text-emerald-700 font-bold">kg</span>
            </p>
            <p className="text-[11px] text-stone-400 mt-1">Kept out of municipal landfills</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
            <div className="flex items-center space-x-2 mb-2 text-stone-700">
              <Wind className="w-5 h-5 text-emerald-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">CO2 Avoided</span>
            </div>
            <p className="text-3xl font-black text-stone-900">
              {user?.ecoImpact?.co2SavedKg || 0} <span className="text-lg text-emerald-700 font-bold">kg</span>
            </p>
            <p className="text-[11px] text-stone-400 mt-1">Carbon manufacturing footprint offset</p>
          </div>
        </div>
      </div>

      {/* Wardrobe Listings Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-lg text-stone-900">Your Wardrobe Listings ({userListings.length})</h3>
            <p className="text-xs text-stone-500">Clothes you have made available for exchange</p>
          </div>

          <button
            onClick={onOpenCreate}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>List Another Item</span>
          </button>
        </div>

        {userListings.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-stone-200 p-8">
            <p className="text-sm font-bold text-stone-800">You haven't listed any garments yet.</p>
            <p className="text-xs text-stone-500 mt-1">Add items from your closet to start swapping with others!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {userListings.map(item => (
              <div
                key={item._id}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[4/3] bg-stone-100 cursor-pointer" onClick={() => onSelectListing(item)}>
                    <img src={item.images?.[0]} alt={item.title} className="w-full h-full object-cover" />
                    <div className="absolute top-3 right-3 bg-white/95 px-2.5 py-1 rounded-full text-xs font-extrabold text-emerald-800 shadow">
                      ${item.estimatedValue}
                    </div>
                    <div className="absolute top-3 left-3 bg-stone-900/80 text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize">
                      {item.status.replace('_', ' ')}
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
                  <span className="text-[11px] text-stone-400 font-semibold">{item.condition}</span>
                  <button
                    onClick={() => handleDeleteListing(item._id)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition"
                    title="Delete listing"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
