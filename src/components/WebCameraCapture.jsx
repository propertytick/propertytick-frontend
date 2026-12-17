'use client';
import React, { useState, useRef } from 'react';

export default function WebCameraCapture({ label, onPhotoCaptured }) {
  const [preview, setPreview] = useState(null);
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result;
      const base64 = typeof dataUrl === 'string' ? dataUrl.split(',')[1] : '';
      setPreview(dataUrl);
      if (onPhotoCaptured) {
        onPhotoCaptured({ uri: dataUrl, base64, file });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-slate-700 mb-2">
        {label} Photo *
      </label>

      {/* Hidden inputs for Camera & Gallery */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="user"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {preview ? (
        <div className="relative rounded-xl overflow-hidden border border-slate-200">
          <img src={preview} alt={`${label} preview`} className="w-full h-52 object-cover" />
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="absolute bottom-2 right-2 bg-blue-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow"
          >
            Retake
          </button>
        </div>
      ) : (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg text-sm"
          >
            📷 Live Camera
          </button>
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            className="flex-1 bg-slate-600 hover:bg-slate-700 text-white font-semibold py-3 rounded-lg text-sm"
          >
            🖼️ Gallery
          </button>
        </div>
      )}
    </div>
  );
}