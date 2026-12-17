'use client';

import WebCameraCapture from '../../../components/WebCameraCapture';
import AadhaarVerificationWeb from '../../../components/AadhaarVerificationWeb';
import MultiFileUploaderWeb from '../../../components/MultiFileUploaderWeb';
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  initiateDeal,
  verifyDealOtp,
  uploadDealDocuments,
  initiateRentDeal,
  verifyRentDealOtp,
  uploadRentDealDocuments,
} from '../../../lib/dealApi';

export default function DealVerificationPage() {
  const [mode, setMode] = useState('sale'); // 'sale' | 'rent'
  const [step, setStep] = useState(1); // 1: Form, 2: Mobile OTP, 3: Photos & Aadhaar, 4: Documents
  const [loading, setLoading] = useState(false);
  const [dealId, setDealId] = useState(null);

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
  const [party1Photo, setParty1Photo] = useState(null); // Seller / Owner
  const [party2Photo, setParty2Photo] = useState(null); // Buyer / Tenant
  const [brokerPhoto, setBrokerPhoto] = useState(null); // Broker / Dealer
  const [party1AadhaarOk, setParty1AadhaarOk] = useState(false);
  const [party2AadhaarOk, setParty2AadhaarOk] = useState(false);

  // Documents
  const [docType, setDocType] = useState('agreement'); // 'agreement' | 'registry'
  const [files, setFiles] = useState([]);

  const handleInitiate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'sale') {
        const res = await initiateDeal({
          propertyId: saleForm.propertyId,
          seller: { name: saleForm.sellerName, mobile: saleForm.sellerMobile },
          buyer: { name: saleForm.buyerName, mobile: saleForm.buyerMobile },
          totalAmount: Number(saleForm.totalAmount),
          advanceAmount: Number(saleForm.advanceAmount),
          agreementDate: saleForm.agreementDate,
          expectedRegistryDate: saleForm.expectedRegistryDate,
        });
        if (res.success) {
          setDealId(res.data.dealId);
          setCurrentParty('seller');
          setStep(2);
        } else alert(res.message || 'Deal initiate nahi hui.');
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
        } else alert(res.message || 'Rent deal initiate nahi hui.');
      }
    } finally {
      setLoading(false);
    }
  };
  
  const searchParams = useSearchParams();

useEffect(() => {
  const pid = searchParams.get('propertyId');
  if (pid) {
    setSaleForm((prev) => ({ ...prev, propertyId: pid }));
    setRentForm((prev) => ({ ...prev, propertyId: pid }));
  }
}, [searchParams]);

  const handleVerifyMobileOtp = async () => {
    if (otp.length !== 6) return alert('6 digit OTP enter karein.');
    setLoading(true);
    try {
      if (mode === 'sale') {
        const res = await verifyDealOtp(dealId, otp, currentParty);
        if (!res.success) return alert(res.message || 'OTP galat hai.');
        setOtp('');
        if (currentParty === 'seller') setCurrentParty('buyer');
        else if (currentParty === 'buyer' && res.data?.deal?.brokerOtpRequired) {
          setCurrentParty('broker');
        } else setStep(3);
      } else {
        const res = await verifyRentDealOtp(dealId, otp, currentParty);
        if (!res.success) return alert(res.message || 'OTP galat hai.');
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

  const handleSubmitDocs = async () => {
    if (files.length === 0) return alert('Kam se kam 1 document upload karein.');
    setLoading(true);
    try {
      // Note: Production mein Cloudinary upload URLs bhejne honge
      const fileUrls = files.map((f) => f.uri);
      const res =
        mode === 'sale'
          ? await uploadDealDocuments(dealId, docType, fileUrls)
          : await uploadRentDealDocuments(dealId, fileUrls);

      if (res.success) {
        alert('Deal verification aur documents successfully submit ho gaye!');
      } else {
        alert(res.message || 'Upload failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6">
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
              <input className="w-full border rounded-lg p-2.5 text-sm" placeholder="Property ID" required value={saleForm.propertyId} onChange={(e) => setSaleForm({ ...saleForm, propertyId: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" placeholder="Seller Name" value={saleForm.sellerName} onChange={(e) => setSaleForm({ ...saleForm, sellerName: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" placeholder="Seller Mobile" required value={saleForm.sellerMobile} onChange={(e) => setSaleForm({ ...saleForm, sellerMobile: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" placeholder="Buyer Name" value={saleForm.buyerName} onChange={(e) => setSaleForm({ ...saleForm, buyerName: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" placeholder="Buyer Mobile" required value={saleForm.buyerMobile} onChange={(e) => setSaleForm({ ...saleForm, buyerMobile: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" type="number" placeholder="Total Amount (₹)" value={saleForm.totalAmount} onChange={(e) => setSaleForm({ ...saleForm, totalAmount: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" type="number" placeholder="Advance / Sai Amount (₹)" value={saleForm.advanceAmount} onChange={(e) => setSaleForm({ ...saleForm, advanceAmount: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" type="date" value={saleForm.expectedRegistryDate} onChange={(e) => setSaleForm({ ...saleForm, expectedRegistryDate: e.target.value })} />
            </>
          ) : (
            <>
              <input className="w-full border rounded-lg p-2.5 text-sm" placeholder="Property ID" required value={rentForm.propertyId} onChange={(e) => setRentForm({ ...rentForm, propertyId: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" placeholder="Tenant Name" value={rentForm.tenantName} onChange={(e) => setRentForm({ ...rentForm, tenantName: e.target.value })} />
              <input className="w-full border rounded-lg p-2.5 text-sm" placeholder="Tenant Mobile" required value={rentForm.tenantMobile} onChange={(e) => setRentForm({ ...rentForm, tenantMobile: e.target.value })} />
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