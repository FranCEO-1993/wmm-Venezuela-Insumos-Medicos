'use client';
import { useState, useRef } from 'react';
import { UploadCloud, CheckCircle, AlertTriangle, Loader } from 'lucide-react';
import { uploadMissionProof } from '@/lib/services/storage-service';

interface ImageUploaderProps {
  missionId: string;
  proofType: 'receipt' | 'delivery';
  label: string;
  onUploadSuccess: (url: string) => void;
  existingImageUrl?: string | null;
}

export default function ImageUploader({ missionId, proofType, label, onUploadSuccess }: ImageUploaderProps) {
  const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadState('uploading');
    setError(null);

    try {
      const publicUrl = await uploadMissionProof(file, missionId, proofType);
      setUploadState('success');
      onUploadSuccess(publicUrl);
    } catch (e) {
      const err = e as Error;
      console.error(err);
      setError('Error al subir. Intenta de nuevo.');
      setUploadState('error');
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };
  
  const getButtonState = () => {
    switch (uploadState) {
      case 'uploading':
        return {
          icon: <Loader size={24} className="animate-spin" />,
          text: 'Subiendo...',
          style: 'bg-slate-50 border-slate-300 text-slate-500 cursor-wait',
        };
      case 'success':
        return {
          icon: <CheckCircle size={24} />,
          text: `${label} OK`,
          style: 'bg-emerald-50 border-emerald-400 text-emerald-600',
        };
      case 'error':
        return {
          icon: <AlertTriangle size={24} />,
          text: 'Error',
          style: 'bg-red-50 border-red-400 text-red-600',
        };
      case 'idle':
      default:
        return {
          icon: <UploadCloud size={24} />,
          text: label,
          style: 'bg-slate-50 border-slate-300 text-slate-500 hover:border-slate-400',
        };
    }
  };

  const buttonState = getButtonState();

  return (
    <>
      <input
        type="file"
        accept="image/*"
        capture="environment"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        disabled={uploadState === 'uploading'}
      />
      <button
        onClick={triggerFileSelect}
        disabled={uploadState === 'uploading' || uploadState === 'success'}
        className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all w-full h-full ${buttonState.style}`}
      >
        {buttonState.icon}
        <span className="text-xs font-bold uppercase text-center leading-tight">{buttonState.text}</span>
      </button>
      {uploadState === 'error' && <p className="text-xs text-red-500 mt-1 text-center">{error}</p>}
    </>
  );
}
