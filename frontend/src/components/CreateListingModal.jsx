import React, { useState, useEffect } from 'react';
import { X, Sparkles, Image, Check, Calculator, Upload } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const PRESET_IMAGES = [
  { label: 'Denim Jacket', url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80' },
  { label: 'Floral Dress', url: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80' },
  { label: 'Cozy Fleece', url: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80' },
  { label: 'Retro Sneakers', url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80' },
  { label: 'Wool Trench', url: 'https://images.unsplash.com/photo-1539533018447-63fcce667823?auto=format&fit=crop&w=800&q=80' },
  { label: 'Selvedge Jeans', url: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80' }
];

export default function CreateListingModal({ onClose, onSuccess }) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Women',
    clothingType: 'Jacket',
    size: 'M',
    brand: '',
    brandTier: 'High Street',
    condition: 'Like New',
    estimatedValue: 45,
    customImageUrl: '',
    selectedPreset: PRESET_IMAGES[0].url,
    city: user?.location?.city || 'New York',
    state: user?.location?.state || 'NY'
  });

  const [recommendedValue, setRecommendedValue] = useState(45);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Automatically recalculate recommended barter value as user changes type, brand, condition
  useEffect(() => {
    async function fetchRecommendation() {
      try {
        const res = await api.estimateValue({
          clothingType: formData.clothingType,
          brand: formData.brand,
          brandTier: formData.brandTier,
          condition: formData.condition
        });
        if (res.success && res.data?.estimatedValue) {
          setRecommendedValue(res.data.estimatedValue);
        }
      } catch (err) {
        // silent fallback
      }
    }
    fetchRecommendation();
  }, [formData.clothingType, formData.brand, formData.brandTier, formData.condition]);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.brand) {
      setError('Please provide a title, brand name, and garment description.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const finalImage = formData.customImageUrl.trim() || formData.selectedPreset;
      const res = await api.createListing({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        clothingType: formData.clothingType,
        size: formData.size,
        brand: formData.brand,
        brandTier: formData.brandTier,
        condition: formData.condition,
        estimatedValue: Number(formData.estimatedValue) || recommendedValue,
        images: [finalImage],
        location: {
          city: formData.city,
          state: formData.state,
          coordinates: user?.location?.coordinates || { lat: 40.7128, lng: -74.006 }
        }
      });

      if (res.success) {
        onSuccess(res.listing);
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Failed to list garment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-stone-50/50">
          <div>
            <h2 className="text-lg font-extrabold text-stone-900">List a Garment for Swap</h2>
            <p className="text-xs text-stone-500">Put pre-loved clothes back in circulation and earn barter value.</p>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Title */}
          <div>
            <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Garment Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Patagonia Better Sweater 1/4 Zip Fleece"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Category, Type, Size */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:ring-2 focus:ring-emerald-500"
              >
                {['Women', 'Men', 'Unisex', 'Kids', 'Outerwear', 'Footwear', 'Accessories'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Clothing Type</label>
              <select
                value={formData.clothingType}
                onChange={e => setFormData({ ...formData, clothingType: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:ring-2 focus:ring-emerald-500"
              >
                {['Jacket', 'Dress', 'Sweater', 'Jeans', 'T-Shirt', 'Hoodie', 'Pants', 'Shoes', 'Bag', 'Other'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Size</label>
              <select
                value={formData.size}
                onChange={e => setFormData({ ...formData, size: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:ring-2 focus:ring-emerald-500"
              >
                {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size', 'Shoe 7', 'Shoe 8', 'Shoe 9', 'Shoe 10'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Brand, Brand Tier, Condition */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Brand Name</label>
              <input
                type="text"
                required
                value={formData.brand}
                onChange={e => setFormData({ ...formData, brand: e.target.value })}
                placeholder="e.g. Levi's, Zara, Nike"
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Brand Tier</label>
              <select
                value={formData.brandTier}
                onChange={e => setFormData({ ...formData, brandTier: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:ring-2 focus:ring-emerald-500"
              >
                {['High Street', 'Premium', 'Luxury', 'Vintage', 'Fast Fashion'].map(bt => (
                  <option key={bt} value={bt}>{bt}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Condition</label>
              <select
                value={formData.condition}
                onChange={e => setFormData({ ...formData, condition: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:ring-2 focus:ring-emerald-500"
              >
                {['Brand New with Tags', 'Like New', 'Gently Used', 'Well Worn'].map(cond => (
                  <option key={cond} value={cond}>{cond}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Valuation Helper Banner */}
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-emerald-600 text-white rounded-xl">
                <Calculator className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <span className="font-bold text-stone-800">Algorithm Fair Value Estimate: </span>
                <span className="font-black text-emerald-800 text-sm">${recommendedValue}</span>
                <p className="text-[11px] text-stone-500">Based on {formData.clothingType} • {formData.brandTier} • {formData.condition}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, estimatedValue: recommendedValue })}
              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
            >
              Apply ${recommendedValue}
            </button>
          </div>

          {/* Estimated Swap Value Input */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Final Barter Value ($)</label>
              <input
                type="number"
                min="5"
                value={formData.estimatedValue}
                onChange={e => setFormData({ ...formData, estimatedValue: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm font-bold text-emerald-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Exchange Location (City)</label>
              <input
                type="text"
                value={formData.city}
                onChange={e => setFormData({ ...formData, city: e.target.value })}
                placeholder="e.g. Brooklyn, NY"
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Garment Description</label>
            <textarea
              rows="2"
              required
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe material, fit, how many times worn, and what items you'd love to swap for..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            ></textarea>
          </div>

          {/* Image Selection Presets */}
          <div>
            <label className="block text-xs font-bold uppercase text-stone-600 mb-2">Select Garment Photo Preset or URL</label>
            <div className="grid grid-cols-6 gap-2 mb-2">
              {PRESET_IMAGES.map((preset, idx) => (
                <div
                  key={idx}
                  onClick={() => setFormData({ ...formData, selectedPreset: preset.url, customImageUrl: '' })}
                  className={`relative aspect-square rounded-xl overflow-hidden cursor-pointer border-2 transition ${
                    formData.selectedPreset === preset.url && !formData.customImageUrl
                      ? 'border-emerald-600 ring-2 ring-emerald-500/30'
                      : 'border-stone-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                  {formData.selectedPreset === preset.url && !formData.customImageUrl && (
                    <div className="absolute top-1 right-1 bg-emerald-600 text-white rounded-full p-0.5">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <input
              type="url"
              value={formData.customImageUrl}
              onChange={e => setFormData({ ...formData, customImageUrl: e.target.value })}
              placeholder="Or paste a custom image URL (https://...)"
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Submit Buttons */}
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
              disabled={loading}
              className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md shadow-emerald-600/20 disabled:opacity-50 transition"
            >
              {loading ? 'Publishing...' : 'List for Swap'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
