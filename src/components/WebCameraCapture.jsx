'use client';
import React, { useState, useRef, useEffect } from 'react';

export default function WebCameraCapture({ label, onPhotoCaptured }) {
  const [preview, setPreview] = useState(null);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState('');
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setStreaming(false);
  };

  const startCamera = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setStreaming(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (err) {
      setError('Camera access denied or no camera found. Please allow camera permission.');
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const base64 = dataUrl.split(',')[1];
    setPreview(dataUrl);
    stopCamera();

    if (onPhotoCaptured) {
      onPhotoCaptured({ uri: dataUrl, base64 });
    }
  };

  const handleRetake = () => {
    setPreview(null);
    if (onPhotoCaptured) onPhotoCaptured(null);
    startCamera();
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-slate-700 mb-2">
        {label} Photo *
      </label>

      {error && (
        <p className="text-xs text-red-600 mb-2 bg-red-50 p-2 rounded-lg border border-red-200">
          {error}
        </p>
      )}

      <canvas ref={canvasRef} className="hidden" />

      {preview ? (
        <div className="relative rounded-xl overflow-hidden border border-slate-200">
          <img src={preview} alt={`${label} preview`} className="w-full h-56 object-cover" />
          <button
            type="button"
            onClick={handleRetake}
            className="absolute bottom-2 right-2 bg-blue-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow"
          >
            Retake Live Photo
          </button>
        </div>
      ) : streaming ? (
        <div className="space-y-2">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-56 object-cover rounded-xl border border-blue-400 bg-black"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={capturePhoto}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-lg text-sm"
            >
              Capture Photo
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="bg-slate-500 hover:bg-slate-600 text-white font-semibold px-4 py-2.5 rounded-lg text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={startCamera}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg text-sm"
        >
          Open Live Camera
        </button>
      )}
    </div>
  );
}