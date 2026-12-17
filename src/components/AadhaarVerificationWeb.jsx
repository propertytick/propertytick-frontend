'use client';
import React, { useState } from 'react';
import { verifyDealAadhaar } from '../lib/dealApi';

export default function AadhaarVerificationWeb({ dealId, party, label, onVerified }) {
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1: Aadhaar, 2: OTP
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = () => {
    setError('');
    if (aadhaarNumber.length !== 12) {
      setError('12 digit Aadhaar number enter karein.');
      return;
    }
    setStep(2);
    alert('Demo Mode: OTP sent! Testing ke liye 123456 use karein.');
  };

  const handleVerifyOtp = async () => {
    setError('');
    if (otp.length !== 6) {
      setError('6 digit OTP enter karein.');
      return;
    }
    setLoading(true);
    try {
      const res = await verifyDealAadhaar(dealId, party, aadhaarNumber, otp);
      if (res.success) {
        setVerified(true);
        if (onVerified) onVerified({ verified: true, party });
      } else {
        setError(res.message || 'OTP verification failed.');
      }
    } catch {
      setError('Network error. Dobara try karein.');
    } finally {
      setLoading(false);
    }
  };

  if (verified) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center mb-4">
        <div className="text-2xl mb-1">✅</div>
        <p className="text-green-700 font-semibold text-sm">
          {label || party} Aadhaar Verified
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-4">
      <h4 className="font-semibold text-slate-900 text-sm mb-3">
        {label || party} Aadhaar Verification
      </h4>

      {error && <p className="text-red-600 text-xs mb-2">{error}</p>}

      {step === 1 ? (
        <div className="space-y-3">
          <input
            type="text"
            inputMode="numeric"
            value={aadhaarNumber}
            onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, '').slice(0, 12))}
            placeholder="Enter 12-digit Aadhaar Number"
            className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm bg-white"
          />
          <button
            type="button"
            onClick={handleSendOtp}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg text-sm"
          >
            Send OTP
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-slate-600 text-center">
            OTP sent to Aadhaar linked mobile
          </p>
          <input
            type="text"
            inputMode="numeric"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="Enter 6-digit OTP"
            className="w-full border-2 border-blue-500 rounded-lg px-3 py-2.5 text-center tracking-widest text-lg bg-blue-50"
          />
          <button
            type="button"
            onClick={handleVerifyOtp}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg text-sm disabled:opacity-60"
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
          <button
            type="button"
            onClick={() => setStep(1)}
            className="w-full text-blue-600 text-xs font-medium"
          >
            ← Change Aadhaar Number
          </button>
        </div>
      )}
    </div>
  );
}