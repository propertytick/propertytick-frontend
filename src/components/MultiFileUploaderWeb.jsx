'use client';
import React, { useState, useRef } from 'react';

export default function MultiFileUploaderWeb({ label, maxFiles = 20, onFilesChange }) {
  const [files, setFiles] = useState([]);
  const inputRef = useRef(null);

  const handleSelect = (e) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    const remaining = maxFiles - files.length;
    if (remaining <= 0) {
      alert(`Maximum ${maxFiles} files allowed!`);
      return;
    }

    const toAdd = selected.slice(0, remaining).map((file) => ({
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      uri: URL.createObjectURL(file),
    }));

    const updated = [...files, ...toAdd];
    setFiles(updated);
    if (onFilesChange) onFilesChange(updated);
    e.target.value = '';
  };

  const removeFile = (index) => {
    const updated = files.filter((_, i) => i !== index);
    setFiles(updated);
    if (onFilesChange) onFilesChange(updated);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-2">
        <label className="text-sm font-semibold text-slate-700">{label} *</label>
        <span className="text-xs text-slate-500">
          {files.length}/{maxFiles} files
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,image/jpeg,image/jpg,image/png"
        multiple
        className="hidden"
        onChange={handleSelect}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full border-2 border-dashed border-blue-500 bg-blue-50 text-blue-700 font-semibold py-4 rounded-xl text-sm hover:bg-blue-100"
      >
        + Add Files (PDF / JPG / PNG)
      </button>

      {files.length > 0 && (
        <ul className="mt-3 space-y-2">
          {files.map((f, idx) => (
            <li
              key={idx}
              className="flex justify-between items-center bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
            >
              <div className="min-w-0 pr-3">
                <p className="text-xs font-medium text-slate-800 truncate">{f.name}</p>
                <p className="text-[11px] text-slate-500">{formatSize(f.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => removeFile(idx)}
                className="w-7 h-7 rounded-full bg-red-100 text-red-600 text-xs font-bold flex items-center justify-center shrink-0"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}