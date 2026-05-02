"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
  loading: boolean;
}

export default function UploadZone({ onFileSelected, loading }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    onFileSelected(file);
  };

  return (
    <div
      className={`
        relative w-full max-w-lg border-2 border-dashed rounded-2xl p-8
        flex flex-col items-center justify-center gap-4 cursor-pointer
        transition-colors duration-200 select-none
        ${dragOver ? "border-orange-500 bg-orange-50" : "border-stone-300 hover:border-stone-400"}
        ${loading ? "opacity-50 pointer-events-none" : ""}
      `}
      onClick={() => !loading && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
      }}
    >
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt="Aperçu"
          className="w-full max-h-64 object-contain rounded-xl"
        />
      ) : (
        <>
          <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center">
            <Upload className="w-6 h-6 text-stone-400" />
          </div>
          <div className="text-center">
            <p className="font-medium text-stone-700">
              Glisse une photo ou clique pour sélectionner
            </p>
            <p className="text-sm text-stone-400 mt-1">
              JPG, PNG, WEBP — max 10 Mo
            </p>
          </div>
        </>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
    </div>
  );
}
