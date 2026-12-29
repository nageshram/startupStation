import { useState } from 'react';
import { authFetch } from '../utils/authFetch.js';
import { toast } from 'react-toastify';

const ResignModal = ({ isOpen, onClose, startupId }) => {
  const [desc, setDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleResignSubmit = async () => {
    if (!desc.trim()) return toast.info('Please enter a reason for resignation');
    setSubmitting(true);

    try {
      const response = await authFetch('/api/requests/resign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startupId, desc: desc.trim() }),
      });

      const data = await response.json();
      if (response.ok) {
        toast.success('Resignation request sent');
        setDesc('');
        onClose();
      } else {
        toast.error(data.message || data.msg || 'Failed to send resignation request');
      }
    } catch {
      toast.error('Error submitting resignation request');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4 fade-in">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Submit Resignation</h2>
          <p className="text-xs text-gray-500 mt-1">
            Your founder will review and approve this request.
          </p>
        </div>
        <textarea
          rows={4}
          className="w-full border border-gray-200 p-3 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500 resize-none"
          placeholder="Why do you want to resign?"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleResignSubmit}
            disabled={submitting}
            className="px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-xl hover:bg-red-700 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResignModal;
