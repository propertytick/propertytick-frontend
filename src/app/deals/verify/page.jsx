'use client';
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import WebCameraCapture from '../../../components/WebCameraCapture';
import AadhaarVerificationWeb from '../../../components/AadhaarVerificationWeb';
import MultiFileUploaderWeb from '../../../components/MultiFileUploaderWeb';
import Link from 'next/link';
import {
  initiateDeal,
  verifyDealOtp,
  uploadDealDocuments,
  initiateRentDeal,
  verifyRentDealOtp,
  uploadRentDealDocuments,
} from '../../../lib/dealApi';

export default function DealVerificationPage() {
  const searchParams = useSearchParams();
  const [mode, setMode] = useState('sale'); // 'sale' | 'rent'
  const [step, setStep] = useState(1); // 1: Form, 2: Mobile OTP, 3: Photos & Aadhaar, 4: Documents
  const [loading, setLoading] = useState(false);
  const [dealId, setDealId] = useState(null);

  // Listed price from URL (for max 2x validation)
  const [listedPrice, setListedPrice] = useState(null);
  // Payment mode for sale: 'advance' | 'full'
  const [paymentType, setPaymentType] = useState('advance');

  // Sale Form
  const [saleForm, setSaleForm] = useState({
    propertyId: '',
    sellerName: '',
    sellerMobile: '',
    buyerName: '',
    buyerMobile: '',
    totalAmount: '',
    advanceAmount: '',
    agreementDate: new Date().toISOString().split('T')[0],
    expectedRegistryDate: '',
  });

  // Rent Form
  const [rentForm, setRentForm] = useState({
    propertyId: '',
    tenantName: '',
    tenantMobile: '',
    monthlyRent: '',
    securityDeposit: '',
    maintenanceCharges: '',
    agreementStartDate: new Date().toISOString().split('T')[0],
    agreementEndDate: '',
    noticePeriod: '1',
  });

  // OTP state
  const [otp, setOtp] = useState('');
  const [currentParty, setCurrentParty] = useState('seller');

  // Photos & Aadhaar
  const [party1Photo, setParty1Photo] = useState(null);
  const [party2Photo, setParty2Photo] = useState(null);
  const [brokerPhoto, setBrokerPhoto] = useState(null);
  const [party1AadhaarOk, setParty1AadhaarOk] = useState(false);
  const [party2AadhaarOk, setParty2AadhaarOk] = useState(false);

  // Documents
  const [docType, setDocType] = useState('agreement');
  const [files, setFiles] = useState([]);

  useEffect(() => {
    const pid = searchParams.get('propertyId');
    const priceParam = searchParams.get('listedPrice');
    if (pid) {
      setSaleForm((prev) => ({ ...prev, propertyId: pid }));
      setRentForm((prev) => ({ ...prev, propertyId: pid }));
    }
    if (priceParam && Number(priceParam) > 0) {
      const numPrice = Number(priceParam);
      setListedPrice(numPrice);
      setSaleForm((prev) => ({ ...prev, totalAmount: String(numPrice) }));
    }
  }, [searchParams]);

  // If Full Payment selected, keep advanceAmount = totalAmount
  useEffect(() => {
    if (paymentType === 'full') {
      setSaleForm((prev) => ({ ...prev, advanceAmount: prev.totalAmount }));
    }
  }, [paymentType, saleForm.totalAmount]);

  const handleInitiate = async (e) => {
    e.preventDefault();

    if (mode === 'sale') {
      const sellerMob = saleForm.sellerMobile.replace(/\D/g, '');
      const buyerMob = saleForm.buyerMobile.replace(/\D/g, '');

      // 1. Mobile number format & duplicate anti-fraud check
      if (sellerMob.length !== 10 || buyerMob.length !== 10) {
        return alert('Please enter valid 10-digit mobile numbers for both Seller and Buyer.');
      }
      if (sellerMob === buyerMob) {
        return alert('Seller and Buyer mobile numbers cannot be the same.');
      }

      // 2. Total amount validation (max 2x of listed price)
      const total = Number(saleForm.totalAmount);
      if (!total || total <= 0) {
        return alert('Please enter a valid Total Amount.');
      }
      if (listedPrice && total > listedPrice * 2) {
        return alert(
          `Total Amount cannot exceed double (2x) of listed price (Max: ₹${(listedPrice * 2).toLocaleString('en-IN')}).`
        );
      }

      // 3. Advance / Full Payment validation (max 100% of total amount)
      const advance = paymentType === 'full' ? total : Number(saleForm.advanceAmount);
      if (isNaN(advance) || advance < 0) {
        return alert('Please enter a valid Advance Amount.');
      }
      if (advance > total) {
        return alert('Advance Amount cannot be more than Total Amount (100%).');
      }
    } else {
      const tenantMob = rentForm.tenantMobile.replace(/\D/g, '');
      if (tenantMob.length !== 10) {
        return alert('Please enter a valid 10-digit Tenant mobile number.');
      }
    }

    setLoading(true);
    try {
      if (mode === 'sale') {
        const total = Number(saleForm.totalAmount);
        const advance = paymentType === 'full' ? total : Number(saleForm.advanceAmount);
        const res = await initiateDeal({
          propertyId: saleForm.propertyId,
          seller: { name: saleForm.sellerName, mobile: saleForm.sellerMobile },
          buyer: { name: saleForm.buyerName, mobile: saleForm.buyerMobile },
          totalAmount: total,
          advanceAmount: advance,
          paymentType, // 'advance' | 'full'
          agreementDate: saleForm.agreementDate,
          expectedRegistryDate: saleForm.expectedRegistryDate,
        });
        if (res.success) {
          setDealId(res.data.dealId);
          setCurrentParty('seller');
          setStep(2);
        } else alert(res.message || 'Failed to initiate deal.');
      } else {
        const res = await initiateRentDeal({
          propertyId: rentForm.propertyId,
          tenant: { name: rentForm.tenantName, mobile: rentForm.tenantMobile },
          monthlyRent: Number(rentForm.monthlyRent),
          securityDeposit: Number(rentForm.securityDeposit) || 0,
          maintenanceCharges: Number(rentForm.maintenanceCharges) || 0,
          agreementStartDate: rentForm.agreementStartDate,
          agreementEndDate: rentForm.agreementEndDate,
          noticePeriod: Number(rentForm.noticePeriod),
        });
        if (res.success) {
          setDealId(res.data.rentDealId);
          setCurrentParty('tenant');
          setStep(2);
        } else alert(res.message || 'Failed to initiate rent deal.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyMobileOtp = async () => {
    if (otp.length !== 6) return alert('Enter 6-digit OTP.');
    setLoading(true);
    try {
      if (mode === 'sale') {
        const res = await verifyDealOtp(dealId, otp, currentParty);
        if (!res.success) return alert(res.message || 'Invalid OTP.');
        setOtp('');
        if (currentParty === 'seller') setCurrentParty('buyer');
        else if (currentParty === 'buyer' && res.data?.deal?.brokerOtpRequired) {
          setCurrentParty('broker');
        } else setStep(3);
      } else {
        const res = await verifyRentDealOtp(dealId, otp, currentParty);
        if (!res.success) return alert(res.message || 'Invalid OTP.');
        setOtp('');
        if (currentParty === 'tenant') setCurrentParty('owner');
        else if (currentParty === 'owner' && res.data?.rentDeal?.brokerOtpRequired) {
          setCurrentParty('broker');
        } else setStep(3);
      }
    } finally {
      setLoading(false);
    }
  };

  const canGoToDocs =
    party1Photo && party2Photo && brokerPhoto && party1AadhaarOk && party2AadhaarOk;

 // Helper: File ya blob URL ko permanent Base64 Data URL mein convert karein
  const convertToDataUrl = (item) => {
    return new Promise(async (resolve) => {
      try {
        if (!item) return resolve(null);
        // Agar pehle se permanent data: ya http/https URL hai
        if (typeof item === 'string') {
          if (item.startsWith('data:') || item.startsWith('http://') || item.startsWith('https://')) {
            return resolve(item);
          }
          // Agar blob: URL hai to fetch karke Base64 banayein
          if (item.startsWith('blob:')) {
            const resp = await fetch(item);
            const blob = await resp.blob();
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(blob);
            return;
          }
        }
        // Agar File / Blob object hai
        const rawFile = item.file || (item instanceof Blob ? item : null);
        if (rawFile) {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(rawFile);
          return;
        }
        // Fallback: item.dataUrl / item.base64 / item.preview / item.url
        const candidate = item.dataUrl || item.base64 || item.uri || item.url || item.preview;
        if (typeof candidate === 'string' && candidate.startsWith('blob:')) {
          const resp = await fetch(candidate);
          const blob = await resp.blob();
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(blob);
          return;
        }
        return resolve(candidate || null);
      } catch (err) {
        console.error('File conversion error:', err);
        return resolve(null);
      }
    });
  };

  const handleSubmitDocs = async () => {
    if (files.length === 0) return alert('Please upload at least 1 document.');
    setLoading(true);
    try {
      const converted = await Promise.all(files.map((f) => convertToDataUrl(f)));
      const fileUrls = converted.filter(
        (u) => typeof u === 'string' && !u.startsWith('blob:')
      );

      if (fileUrls.length === 0) {
        return alert('Files could not be converted. Please remove and re-add them.');
      }

      const res =
        mode === 'sale'
          ? await uploadDealDocuments(dealId, docType, fileUrls)
          : await uploadRentDealDocuments(dealId, fileUrls);

      if (res.success) {
        alert('Deal verification and documents submitted successfully!');
      } else {
        alert(res.message || 'Upload failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <Link
          href="/"
          className="text-sm font-semibold text-blue-600 hover:underline flex items-center gap-1"
        >
          ← Back to Home
        </Link>
        <Link
          href="/dashboard"
          className="text-sm font-semibold text-slate-600 hover:underline"
        >
          Dashboard
        </Link>
      </div>

      <h1 className="text-2xl font-bold text-slate-900 mb-4">
        Property Deal Verification (Anti-Fraud)
      </h1>

      {/* Mode Switch */}
      {step === 1 && (
        <div className="flex gap-2 mb-6">
          <button
            type="button"
            onClick={() => setMode('sale')}
            className={`flex-1 py-2.5 rounded-lg font-semibold text-sm ${
              mode === 'sale' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            Sale Deal
          </button>
          <button
            type="button"
            onClick={() => setMode('rent')}
            className={`flex-1 py-2.5 rounded-lg font-semibold text-sm ${
              mode === 'rent' ? 'bg-green-600 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            Rent Deal
          </button>
        </div>
      )}

      {/* STEP 1: DETAILS */}
      {step === 1 && (
        <form onSubmit={handleInitiate} className="bg-white p-5 rounded-xl border space-y-3">
          {mode === 'sale' ? (
            <>
              <input className="w-full border rounded-lg p-2.5 text-sm bg-gray-50" placeholder="Property ID" required value={saleForm.propertyId} onChange={(e) => setSaleForm({ ...saleForm, propertyId: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" placeholder="Seller Name" value={saleForm.sellerName} onChange={(e) => setSaleForm({ ...saleForm, sellerName: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" placeholder="Seller Mobile (10 digits)" maxLength={10} required value={saleForm.sellerMobile} onChange={(e) => setSaleForm({ ...saleForm, sellerMobile: e.target.value.replace(/\D/g, '') })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" placeholder="Buyer Name" value={saleForm.buyerName} onChange={(e) => setSaleForm({ ...saleForm, buyerName: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" placeholder="Buyer Mobile (10 digits)" maxLength={10} required value={saleForm.buyerMobile} onChange={(e) => setSaleForm({ ...saleForm, buyerMobile: e.target.value.replace(/\D/g, '') })} />

              <div>
  
  <input
    className="w-full border rounded-lg p-2.5 text-sm"
    type="text"
    inputMode="numeric"
    placeholder="Total Amount (₹)"
    required
    value={saleForm.totalAmount}
    onChange={(e) => {
      const val = e.target.value.replace(/\D/g, '');
      const maxAllowed = listedPrice ? listedPrice * 2 : 1000000000;
      if (val === '' || Number(val) <= maxAllowed) {
        setSaleForm({ ...saleForm, totalAmount: val });
      }
    }}
  />
  {saleForm.totalAmount && (
    <p className="text-xs font-semibold text-blue-700 mt-1">
      Entered: ₹{Number(saleForm.totalAmount).toLocaleString('en-IN')}
    </p>
  )}
  {listedPrice && (
    <p className="text-xs text-gray-500 mt-0.5">
      Listed Price: ₹{listedPrice.toLocaleString('en-IN')} | Max Allowed (2x): ₹{(listedPrice * 2).toLocaleString('en-IN')}
    </p>
  )}
</div>
  

              {/* Payment Type Switch */}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentType('advance');
                    setSaleForm((prev) => ({ ...prev, advanceAmount: '' }));
                  }}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold border ${
                    paymentType === 'advance'
                      ? 'bg-blue-50 border-blue-600 text-blue-700'
                      : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}
                >
                  Advance / Sai Payment
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentType('full')}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold border ${
                    paymentType === 'full'
                      ? 'bg-green-50 border-green-600 text-green-700'
                      : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}
                >
                  Final Deal (Full Payment)
                </button>
              </div>

              {paymentType === 'advance' ? (
               <input
  className="w-full border rounded-lg p-2.5 text-sm"
  type="number"
  min={0}
  max={saleForm.totalAmount ? Number(saleForm.totalAmount) : undefined}
  placeholder="Advance / Sai Amount (₹) - Max 100%"
  required
  value={saleForm.advanceAmount}
  onChange={(e) => {
    const val = e.target.value;
    const maxAdv = Number(saleForm.totalAmount) || 0;
    if (val === '' || Number(val) <= maxAdv) {
      setSaleForm({ ...saleForm, advanceAmount: val });
    }
  }}
/>
              ) : (
                <input
                  className="w-full border rounded-lg p-2.5 text-sm bg-green-50 text-green-800 font-semibold"
                  type="number"
                  readOnly
                  value={saleForm.totalAmount}
                  placeholder="Full Payment Amount (₹)"
                />
              )}

              <input className="w-full border rounded-lg p-2.5 text-sm" type="date" value={saleForm.expectedRegistryDate} onChange={(e) => setSaleForm({ ...saleForm, expectedRegistryDate: e.target.value })} />
            </>
          ) : (
            <>
              <input className="w-full border rounded-lg p-2.5 text-sm bg-gray-50" placeholder="Property ID" required value={rentForm.propertyId} onChange={(e) => setRentForm({ ...rentForm, propertyId: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" placeholder="Tenant Name" value={rentForm.tenantName} onChange={(e) => setRentForm({ ...rentForm, tenantName: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" placeholder="Tenant Mobile (10 digits)" maxLength={10} required value={rentForm.tenantMobile} onChange={(e) => setRentForm({ ...rentForm, tenantMobile: e.target.value.replace(/\D/g, '') })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" type="number" placeholder="Monthly Rent (₹)" required value={rentForm.monthlyRent} onChange={(e) => setRentForm({ ...rentForm, monthlyRent: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" type="number" placeholder="Security Deposit (₹)" value={rentForm.securityDeposit} onChange={(e) => setRentForm({ ...rentForm, securityDeposit: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" type="number" placeholder="Maintenance Charges (₹)" value={rentForm.maintenanceCharges} onChange={(e) => setRentForm({ ...rentForm, maintenanceCharges: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" type="date" value={rentForm.agreementStartDate} onChange={(e) => setRentForm({ ...rentForm, agreementStartDate: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" type="date" value={rentForm.agreementEndDate} onChange={(e) => setRentForm({ ...rentForm, agreementEndDate: e.target.value })} />
            </>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg"
          >
            {loading ? 'Processing...' : 'Initiate Deal & Send OTP'}
          </button>
        </form>
      )}

      {/* STEP 2: MOBILE OTP */}
      {step === 2 && (
        <div className="bg-white p-6 rounded-xl border text-center space-y-4">
          <h2 className="text-lg font-bold capitalize">Verify Mobile OTP ({currentParty})</h2>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            placeholder="Enter 6-digit OTP"
            className="w-full border-2 border-blue-500 rounded-lg p-3 text-center text-xl tracking-widest bg-blue-50"
          />
          <button
            onClick={handleVerifyMobileOtp}
            disabled={loading}
            className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg"
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </div>
      )}

      {/* STEP 3: LIVE PHOTOS & AADHAAR */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-xl border">
            <h2 className="font-bold text-base mb-4">1. Live Photos (All Three Parties)</h2>
            <WebCameraCapture label={mode === 'sale' ? 'Seller' : 'Owner'} onPhotoCaptured={setParty1Photo} />
            <WebCameraCapture label={mode === 'sale' ? 'Buyer' : 'Tenant'} onPhotoCaptured={setParty2Photo} />
            <WebCameraCapture label="Property / Rent Dealer (Broker)" onPhotoCaptured={setBrokerPhoto} />
          </div>

          <div className="bg-white p-5 rounded-xl border">
            <h2 className="font-bold text-base mb-4">2. Aadhaar OTP Verification (Both Parties)</h2>
            <AadhaarVerificationWeb
              dealId={dealId}
              party={mode === 'sale' ? 'seller' : 'owner'}
              label={mode === 'sale' ? 'Seller' : 'Owner'}
              onVerified={() => setParty1AadhaarOk(true)}
            />
            <AadhaarVerificationWeb
              dealId={dealId}
              party={mode === 'sale' ? 'buyer' : 'tenant'}
              label={mode === 'sale' ? 'Buyer' : 'Tenant'}
              onVerified={() => setParty2AadhaarOk(true)}
            />
          </div>

          <button
            type="button"
            disabled={!canGoToDocs}
            onClick={() => setStep(4)}
            className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg disabled:bg-slate-300"
          >
            Next: Upload Agreement Documents →
          </button>
        </div>
      )}

      {/* STEP 4: DOCUMENTS */}
      {step === 4 && (
        <div className="bg-white p-5 rounded-xl border space-y-4">
          {mode === 'sale' && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDocType('agreement')}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold ${
                  docType === 'agreement' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                Agreement
              </button>
              <button
                type="button"
                onClick={() => setDocType('registry')}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold ${
                  docType === 'registry' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                Final Sale / Registry
              </button>
            </div>
          )}

          <MultiFileUploaderWeb
            label={mode === 'sale' ? (docType === 'agreement' ? 'Agreement Documents' : 'Final Sale / Registry Documents') : 'Rent Agreement Documents'}
            maxFiles={mode === 'sale' ? 20 : 10}
            onFilesChange={setFiles}
          />

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="flex-1 bg-slate-500 text-white font-semibold py-3 rounded-lg"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={handleSubmitDocs}
              disabled={loading}
              className="flex-1 bg-green-600 text-white font-semibold py-3 rounded-lg"
            >
              {loading ? 'Uploading...' : 'Upload & Submit'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}