import React, { useState } from 'react';
import { customerRequestProduct } from '../api/shopApi';

const CommissionModal = ({ isOpen, onClose, vendorId, itemTitle }) => {
  const [formData, setFormData] = useState({
    description: '',
    material: 'PLA',
    quantity: 1,
    budget: '',
    deliveryDays: 7
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      // Calls the customer request endpoint with vendorId and payload from shopApi.js[cite: 17]
      await customerRequestProduct(vendorId || 1, formData);
      setSuccessMessage('Commission request sent successfully!');
      setTimeout(() => {
        setSuccessMessage('');
        onClose();
      }, 2000);
    } catch (err) {
      console.error('Failed to submit commission request:', err);
      setError('Failed to send request. Please check your inputs and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-lg w-full p-6 text-slate-100 shadow-2xl space-y-6">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b border-slate-800 pb-4">
          <h2 className="text-xl font-bold">Request Custom Commission</h2>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-100 text-sm font-semibold cursor-pointer"
          >
            ✕
          </button>
        </div>

        {itemTitle && (
          <p className="text-sm text-slate-400">
            Inquiring about listing: <span className="text-emerald-400 font-medium">{itemTitle}</span>
          </p>
        )}

        {successMessage ? (
          <div className="bg-emerald-950/50 border border-emerald-800 text-emerald-200 p-4 rounded-lg text-center font-medium">
            {successMessage}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-950/50 border border-red-800 text-red-200 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Project Description & Requirements</label>
              <textarea 
                name="description"
                rows="3"
                required
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your model specifications, dimensions, or special instructions..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-100 focus:outline-none focus:border-emerald-500 text-sm"
              />
            </div>

            {/* Material & Quantity Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Preferred Material</label>
                <select
                  name="material"
                  value={formData.material}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-emerald-500 text-sm"
                >
                  <option value="PLA">PLA</option>
                  <option value="ABS">ABS</option>
                  <option value="PETG">PETG</option>
                  <option value="TPU">TPU</option>
                  <option value="Resin">Resin</option>
                  <option value="Nylon">Nylon</option>
                  <option value="Carbon Fiber">Carbon Fiber</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Quantity</label>
                <input 
                  type="number"
                  name="quantity"
                  min="1"
                  required
                  value={formData.quantity}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-emerald-500 text-sm"
                />
              </div>
            </div>

            {/* Budget & Delivery Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Target Budget ($)</label>
                <input 
                  type="number"
                  name="budget"
                  placeholder="e.g. 50"
                  required
                  value={formData.budget}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-emerald-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Target Delivery (Days)</label>
                <input 
                  type="number"
                  name="deliveryDays"
                  min="1"
                  required
                  value={formData.deliveryDays}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-emerald-500 text-sm"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Submit Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CommissionModal;