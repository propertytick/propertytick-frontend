'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

export default function MyAdvertisements() {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit Modal State
  const [editingAd, setEditingAd] = useState(null);
  const [pinInput, setPinInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/advertisements/my')
      .then(({ data }) => data.success && setAds(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const openEditModal = (ad) => {
    setEditingAd(ad);
    setPinInput((ad.pinCodes || []).join(', '));
    setSelectedFile(null);
    setPreviewUrl(ad.image || '');
  };

  const closeEditModal = () => {
    setEditingAd(null);
    setPinInput('');
    setSelectedFile(null);
    setPreviewUrl('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editingAd) return;

    const cleanPins = [...new Set(
      pinInput
        .split(',')
        .map((p) => p.trim())
        .filter((p) => /^\d{6}$/.test(p))
    )];

    if (cleanPins.length === 0) {
      alert('Kam se kam 1 valid 6-digit pincode enter karein.');
      return;
    }

    if (cleanPins.length > 11) {
      alert('Maximum 11 pincodes allowed (1 registered + 10 extra).');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('pinCodes', JSON.stringify(cleanPins));
      if (selectedFile) {
        formData.append('image', selectedFile);
      }

      const { data } = await api.put(`/advertisements/${editingAd._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (data.success) {
        setAds((prev) =>
          prev.map((item) => (item._id === editingAd._id ? { ...item, ...data.data } : item))
        );
        alert('Advertisement updated successfully!');
        closeEditModal();
      } else {
        alert(data.message || 'Update failed.');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating advertisement.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (ads.length === 0) return <p className="text-gray-500">No advertisements found.</p>;

  return (
    <div className="space-y-4">
      {ads.map((ad) => (
        <div key={ad._id} className="bg-white border rounded-xl p-4">
          {/* Main Ad Info */}
          <div className="flex flex-wrap items-center gap-4">
            <img src={ad.image} alt="Ad" className="w-20 h-20 object-cover rounded-lg" />
            <div className="flex-1 min-w-[180px]">
              <p className="font-semibold">
                {ad.project?.title || ad.property?.title || 'Advertisement'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Pins: {(ad.pinCodes || []).join(', ')}
              </p>
            </div>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                ad.status === 'pending'
                  ? 'bg-yellow-100 text-yellow-700'
                  : ad.status === 'active'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100'
              }`}
            >
              {ad.status === 'pending'
                ? '⏳ Pending'
                : ad.status === 'active'
                ? '✅ Published'
                : ad.status}
            </span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => openEditModal(ad)}
                className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-sm font-semibold"
              >
                Edit
              </button>

              {ad.status === 'active' && (
                <Link
                  href={`/ad/preview/${ad._id}`}
                  className="text-blue-600 text-sm font-semibold"
                >
                  View →
                </Link>
              )}
            </div>
          </div>

          {/* Ad Summary Box */}
          {ad.status === 'active' && (
            <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
              <h4 className="font-bold text-gray-800 mb-3 text-sm">Ad Summary</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-gray-600">
                <div>
                  Base Rate:{' '}
                  <span className="font-semibold text-gray-900">₹{ad.ratePerDay || 0}/day</span>
                </div>
                <div>
                  Discount:{' '}
                  <span className="font-semibold text-green-600">{ad.discountText || '0%'}</span>
                </div>
                <div>
                  Total Days:{' '}
                  <span className="font-semibold text-gray-900">{ad.totalDays || 0} days</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-gray-800">Total: </span>
                  <span className="text-lg font-bold text-blue-700">
                    ₹{ad.totalAmount?.toLocaleString('en-IN') || 0}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Edit Modal */}
      {editingAd && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Edit Advertisement</h3>
              <button
                type="button"
                onClick={closeEditModal}
                className="text-gray-500 hover:text-gray-800 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Photo Preview & Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Ad Photo
                </label>
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-44 object-cover rounded-lg border mb-2"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full text-sm text-gray-600 border rounded-lg p-2"
                />
              </div>

              {/* Pincodes Input */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Target Pincodes (comma se alag karein, max 11)
                </label>
                <textarea
                  rows={3}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="335512, 335513, 302012"
                  className="w-full border rounded-lg p-2.5 text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="flex-1 py-2.5 rounded-lg bg-gray-100 text-gray-700 font-semibold text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}