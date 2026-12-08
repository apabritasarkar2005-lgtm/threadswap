import React, { useState } from 'react';
import { X, AlertTriangle, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

export default function DisputeModal({ swap, onClose, onSuccess }) {
  const [reason, setReason] = useState('Item not as described');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    if (!details.trim()) {
      setError('Please provide specific details regarding the issue.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api.createDispute({
        swapRequestId: swap._id,
        reason,
        details: details.trim()
      });

      if (res.success) {
        onSuccess();
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Failed to submit dispute report.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 my-8">
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between bg-red-50/50">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-red-100 text-red-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold text-stone-900">Report Swap Issue / Dispute</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-xs text-stone-600">
            Our platform moderation team reviews all disputes to maintain high community trust, honesty, and safety.
          </p>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Reason for Complaint</label>
            <select
              value={reason}
              onChange={e => setReason(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Item not as described">Item not as described / undisclosed flaws</option>
              <option value="Item not received / ghosted">Item not received / user ghosted exchange</option>
              <option value="Counterfeit / damage not disclosed">Counterfeit brand / replica item</option>
              <option value="Inappropriate messaging">Inappropriate / abusive messaging</option>
              <option value="Other">Other issue</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Specific Incident Details</label>
            <textarea
              rows="4"
              required
              value={details}
              onChange={e => setDetails(e.target.value)}
              placeholder="Describe what occurred, discrepancy in garment condition, or courier tracking issues..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-emerald-500"
            ></textarea>
          </div>

          <div className="pt-2 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-sm disabled:opacity-50 transition"
            >
              {loading ? 'Filing...' : 'Submit Dispute to Moderator'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
