'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  FileText,
  Download,
  MapPin,
  Home,
  User,
  Phone,
  Shield,
  Calendar,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import api from '@/lib/api';
import Loader from '@/components/ui/Loader';
import toast from 'react-hot-toast';

export default function DealDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [deal, setDeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloadingKey, setDownloadingKey] = useState(null);

  useEffect(() => {
    const fetchDeal = async () => {
      try {
        const { data } = await api.get(`/deals/${id}`);
        if (data?.success && data?.data?.deal) {
          setDeal(data.data.deal);
        } else {
          toast.error('Deal not found');
        }
      } catch (err) {
        console.error(err);
        toast.error(err.response?.data?.message || 'Failed to load deal details');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDeal();
  }, [id]);

  // Safe file download handler (fixes Chrome "Check Internet connection" error on large blob/data URIs)
  const handleDownload = async (fileUrl, fileName, key) => {
	  if (fileUrl.startsWith('blob:')) {
  toast.error('This old file link has expired. Please re-upload the agreement.');
  setDownloadingKey(null);
  return;
}
    setDownloadingKey(key);
    try {
      let blob;
      let ext = '';

      if (fileUrl.startsWith('data:')) {
        const [meta, base64Data] = fileUrl.split(',');
        const mimeMatch = meta.match(/data:([^;]+);/);
        const mimeType = mimeMatch ? mimeMatch[1] : 'application/octet-stream';

        if (mimeType.includes('pdf')) ext = '.pdf';
        else if (mimeType.includes('png')) ext = '.png';
        else if (mimeType.includes('jpeg') || mimeType.includes('jpg')) ext = '.jpg';
        else if (mimeType.includes('webp')) ext = '.webp';

        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        blob = new Blob([byteArray], { type: mimeType });
      } else {
        const response = await fetch(fileUrl);
        if (!response.ok) throw new Error('File fetch failed');
        blob = await response.blob();
        const type = blob.type || '';
        if (type.includes('pdf')) ext = '.pdf';
        else if (type.includes('png')) ext = '.png';
        else if (type.includes('jpeg') || type.includes('jpg')) ext = '.jpg';
      }

      const finalName = fileName.includes('.') ? fileName : `${fileName}${ext}`;
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = finalName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Delay revoke so browser completes download smoothly
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 5000);
      toast.success(`Downloading ${finalName}`);
    } catch (err) {
      console.error('Download error:', err);
      toast.error('Download failed. Please try again.');
    } finally {
      setDownloadingKey(null);
    }
  };

  // Prevent right-click / save on protected photos
  const blockContextMenu = (e) => {
    e.preventDefault();
    return false;
  };

  if (loading) return <Loader />;

  if (!deal) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <p className="text-gray-700 font-semibold mb-4">Deal details not available.</p>
        <Link href="/dashboard" className="btn-primary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const property = deal.property || {};
  const isFinalSale = deal.status === 'registry_completed';
  const uploadedPrice = property.price?.amount || property.listedPrice || null;

  const formatINR = (val) =>
    val !== null && val !== undefined && val !== ''
      ? `₹${Number(val).toLocaleString('en-IN')}`
      : 'Not specified';

  const formatDate = (dateStr) =>
    dateStr
      ? new Date(dateStr).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : 'N/A';

  const sizeText =
  typeof property.size === 'object' && property.size !== null
    ? `${property.size.value || property.size.area || property.size.total || ''} ${property.size.unit || ''}`.trim() || 'Not specified'
    : typeof property.area === 'object' && property.area !== null
    ? `${property.area.value || property.area.amount || property.area.total || ''} ${property.area.unit || ''}`.trim() || 'Not specified'
    : property.size || property.area
    ? `${property.size || property.area} ${property.areaUnit || ''}`.trim()
    : 'Not specified';

  const locationParts = [
    property.location?.address,
    property.location?.area,
    property.location?.city,
    property.location?.state,
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 rounded-lg bg-white border hover:bg-gray-100 transition-all"
              title="Back"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900">
                Agreement &amp; Deal Details
              </h1>
              <p className="text-xs text-gray-500">
                Deal ID: {deal._id} • Read-only verified record
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-full bg-green-100 text-green-800 capitalize">
            <CheckCircle2 className="w-4 h-4" />
            {deal.status?.replace(/_/g, ' ')}
          </span>
        </div>

        {/* Section 1: Property & Rate Details */}
        <div className="card p-6 mb-6">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b">
            <Home className="w-5 h-5 text-blue-700" />
            <h2 className="text-lg font-bold text-gray-900">Property Details</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500">Property Title</p>
              <p className="font-semibold text-gray-900 mt-0.5">
                {property.title || 'N/A'}
              </p>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500">Property Type</p>
              <p className="font-semibold text-gray-900 capitalize mt-0.5">
                {property.propertyType || property.type || 'N/A'}
              </p>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500">Size / Area</p>
              <p className="font-semibold text-gray-900 mt-0.5">{sizeText}</p>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500">Uploaded Sale Rate (Listed Price)</p>
              <p className="font-bold text-gray-900 mt-0.5">
                {formatINR(uploadedPrice)}
              </p>
            </div>

            {/* Dynamic: Agreement => Advance, Final Sale => Final Sale Rate */}
            {isFinalSale ? (
              <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
                <p className="text-xs text-green-700 font-medium">Final Sale Rate</p>
                <p className="font-extrabold text-green-800 text-base mt-0.5">
                  {formatINR(deal.totalAmount)}
                </p>
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg">
                <p className="text-xs text-amber-700 font-medium">
                  Agreement Advance Amount
                </p>
                <p className="font-extrabold text-amber-800 text-base mt-0.5">
                  {formatINR(deal.advanceAmount)}
                </p>
              </div>
            )}

            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500">Pincode</p>
              <p className="font-semibold text-gray-900 mt-0.5">
                {property.location?.pincode || 'N/A'}
              </p>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg md:col-span-2 lg:col-span-3">
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Full Location
              </p>
              <p className="font-semibold text-gray-900 mt-0.5">
                {locationParts.length > 0 ? locationParts.join(', ') : 'Not specified'}
              </p>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Agreement Date
              </p>
              <p className="font-semibold text-gray-900 mt-0.5">
                {formatDate(deal.agreementDate)}
              </p>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {isFinalSale ? 'Final Registry Date' : 'Expected Registry Date'}
              </p>
              <p className="font-semibold text-gray-900 mt-0.5">
                {formatDate(
                  isFinalSale ? deal.finalRegistryDate : deal.expectedRegistryDate
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Parties (Seller, Buyer, Property Dealer) — Protected Photos */}
        <div className="card p-6 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-blue-700" />
              <h2 className="text-lg font-bold text-gray-900">
                Seller, Buyer &amp; Property Dealer
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
              <Lock className="w-3 h-3" /> Photos are view-only
            </span>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {/* Seller Card */}
            <div className="border rounded-xl p-4 bg-white text-center">
              <span className="inline-block text-xs font-bold px-2.5 py-0.5 rounded bg-blue-100 text-blue-800 mb-3">
                Seller
              </span>
              <div
                className="relative w-28 h-28 mx-auto rounded-full overflow-hidden border-2 border-blue-200 bg-gray-100 mb-3 select-none"
                onContextMenu={blockContextMenu}
              >
                {deal.seller?.photo ? (
                  <>
                    <img
                      src={deal.seller.photo}
                      alt="Seller"
                      draggable={false}
                      onContextMenu={blockContextMenu}
                      className="w-full h-full object-cover pointer-events-none select-none"
                    />
                    <div
                      className="absolute inset-0 z-10"
                      onContextMenu={blockContextMenu}
                    />
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <User className="w-10 h-10" />
                  </div>
                )}
              </div>
              <p className="font-bold text-gray-900">{deal.seller?.name || 'N/A'}</p>
              <p className="text-sm text-gray-700 flex items-center justify-center gap-1 mt-1">
                <Phone className="w-3.5 h-3.5 text-gray-500" />
                {deal.seller?.mobile || 'N/A'}
              </p>
              <p className="text-xs text-gray-600 flex items-center justify-center gap-1 mt-1.5 bg-gray-50 py-1 px-2 rounded">
                <Shield className="w-3.5 h-3.5 text-green-600" />
                Aadhaar: <strong>{deal.seller?.aadhaarNumber || 'Not provided'}</strong>
              </p>
            </div>

            {/* Buyer Card */}
            <div className="border rounded-xl p-4 bg-white text-center">
              <span className="inline-block text-xs font-bold px-2.5 py-0.5 rounded bg-green-100 text-green-800 mb-3">
                Buyer
              </span>
              <div
                className="relative w-28 h-28 mx-auto rounded-full overflow-hidden border-2 border-green-200 bg-gray-100 mb-3 select-none"
                onContextMenu={blockContextMenu}
              >
                {deal.buyer?.photo ? (
                  <>
                    <img
                      src={deal.buyer.photo}
                      alt="Buyer"
                      draggable={false}
                      onContextMenu={blockContextMenu}
                      className="w-full h-full object-cover pointer-events-none select-none"
                    />
                    <div
                      className="absolute inset-0 z-10"
                      onContextMenu={blockContextMenu}
                    />
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <User className="w-10 h-10" />
                  </div>
                )}
              </div>
              <p className="font-bold text-gray-900">{deal.buyer?.name || 'N/A'}</p>
              <p className="text-sm text-gray-700 flex items-center justify-center gap-1 mt-1">
                <Phone className="w-3.5 h-3.5 text-gray-500" />
                {deal.buyer?.mobile || 'N/A'}
              </p>
              <p className="text-xs text-gray-600 flex items-center justify-center gap-1 mt-1.5 bg-gray-50 py-1 px-2 rounded">
                <Shield className="w-3.5 h-3.5 text-green-600" />
                Aadhaar: <strong>{deal.buyer?.aadhaarNumber || 'Not provided'}</strong>
              </p>
            </div>

            {/* Property Dealer / Broker Card */}
            <div className="border rounded-xl p-4 bg-white text-center">
              <span className="inline-block text-xs font-bold px-2.5 py-0.5 rounded bg-purple-100 text-purple-800 mb-3">
                Property Dealer
              </span>
              <div
                className="relative w-28 h-28 mx-auto rounded-full overflow-hidden border-2 border-purple-200 bg-gray-100 mb-3 select-none"
                onContextMenu={blockContextMenu}
              >
                {deal.brokerPhoto ? (
                  <>
                    <img
                      src={deal.brokerPhoto}
                      alt="Property Dealer"
                      draggable={false}
                      onContextMenu={blockContextMenu}
                      className="w-full h-full object-cover pointer-events-none select-none"
                    />
                    <div
                      className="absolute inset-0 z-10"
                      onContextMenu={blockContextMenu}
                    />
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <User className="w-10 h-10" />
                  </div>
                )}
              </div>
              <p className="font-bold text-gray-900">
                {deal.broker?.fullName || 'Property Dealer'}
              </p>
              <p className="text-sm text-gray-700 flex items-center justify-center gap-1 mt-1">
                <Phone className="w-3.5 h-3.5 text-gray-500" />
                {deal.broker?.phone || 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Section 3: Agreement / Full Agreement / Registry Files (Downloadable) */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b">
            <FileText className="w-5 h-5 text-blue-700" />
            <h2 className="text-lg font-bold text-gray-900">
              Agreement / Full Agreement Documents
            </h2>
          </div>

          {(!deal.agreementFiles || deal.agreementFiles.length === 0) &&
          (!deal.registryFiles || deal.registryFiles.length === 0) ? (
            <p className="text-sm text-gray-500 text-center py-6">
              No agreement or registry files uploaded for this deal yet.
            </p>
          ) : (
            <div className="space-y-3">
              {(deal.agreementFiles || []).map((fileUrl, idx) => {
                const key = `agr-${idx}`;
                return (
                  <div
                    key={key}
                    className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg border bg-gray-50"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-5 h-5 text-blue-600" />
                      <span className="font-semibold text-gray-900 text-sm">
                        Agreement / Full Agreement #{idx + 1}
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        handleDownload(fileUrl, `agreement-${idx + 1}`, key)
                      }
                      disabled={downloadingKey === key}
                      className="inline-flex items-center gap-2 text-xs px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
                    >
                      <Download className="w-4 h-4" />
                      {downloadingKey === key ? 'Downloading...' : 'Download'}
                    </button>
                  </div>
                );
              })}

              {(deal.registryFiles || []).map((fileUrl, idx) => {
                const key = `reg-${idx}`;
                return (
                  <div
                    key={key}
                    className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg border bg-green-50/50"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-5 h-5 text-green-600" />
                      <span className="font-semibold text-gray-900 text-sm">
                        Registry Document #{idx + 1}
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        handleDownload(fileUrl, `registry-${idx + 1}`, key)
                      }
                      disabled={downloadingKey === key}
                      className="inline-flex items-center gap-2 text-xs px-4 py-2 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 disabled:opacity-50"
                    >
                      <Download className="w-4 h-4" />
                      {downloadingKey === key ? 'Downloading...' : 'Download'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}