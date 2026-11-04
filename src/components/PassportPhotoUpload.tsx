import React, { useState, useRef } from 'react';
import { Camera, Upload, RefreshCw, CheckCircle2, User, X, Image as ImageIcon } from 'lucide-react';

interface PassportPhotoUploadProps {
  photoUrl: string;
  onChange: (url: string) => void;
  label?: string;
  theme?: 'cyan' | 'purple';
}

export const PassportPhotoUpload: React.FC<PassportPhotoUploadProps> = ({
  photoUrl,
  onChange,
  label = 'OFFICIAL PASSPORT SIZE PHOTO',
  theme = 'cyan',
}) => {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const isPurple = theme === 'purple';
  const borderColor = isPurple ? 'border-purple-500' : 'border-cyan-500';
  const textColor = isPurple ? 'text-purple-400' : 'text-cyan-400';
  const bgGlow = isPurple ? 'bg-purple-500/10' : 'bg-cyan-500/10';
  const btnGradient = isPurple
    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white'
    : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950';

  // Process file to 300x400 passport size JPEG base64
  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (JPEG, PNG, WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 300;
        canvas.height = 400; // Standard 3:4 Passport Ratio
        const ctx = canvas.getContext('2d');

        if (ctx) {
          // Fill background with light neutral studio tint if transparent
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(0, 0, 300, 400);

          // Calculate center cover fit
          const targetRatio = 300 / 400;
          const imgRatio = img.width / img.height;
          let drawWidth = 300;
          let drawHeight = 400;
          let offsetX = 0;
          let offsetY = 0;

          if (imgRatio > targetRatio) {
            drawHeight = 400;
            drawWidth = 400 * imgRatio;
            offsetX = -(drawWidth - 300) / 2;
          } else {
            drawWidth = 300;
            drawHeight = 300 / imgRatio;
            offsetY = -(drawHeight - 400) / 2;
          }

          ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
          const base64Jpeg = canvas.toDataURL('image/jpeg', 0.85);
          onChange(base64Jpeg);
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImageFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  // Live Camera Controls
  const startCamera = async () => {
    setCameraError('');
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError('Unable to access webcam. Please upload a photo file instead.');
      stopCamera();
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = 300;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');

    if (ctx && videoRef.current) {
      const video = videoRef.current;
      const targetRatio = 300 / 400;
      const vidRatio = video.videoWidth / video.videoHeight;
      let drawWidth = 300;
      let drawHeight = 400;
      let offsetX = 0;
      let offsetY = 0;

      if (vidRatio > targetRatio) {
        drawHeight = 400;
        drawWidth = 400 * vidRatio;
        offsetX = -(drawWidth - 300) / 2;
      } else {
        drawWidth = 300;
        drawHeight = 300 / vidRatio;
        offsetY = -(drawHeight - 400) / 2;
      }

      ctx.drawImage(video, offsetX, offsetY, drawWidth, drawHeight);
      const base64Jpeg = canvas.toDataURL('image/jpeg', 0.85);
      onChange(base64Jpeg);
      stopCamera();
    }
  };

  return (
    <div className="space-y-3 font-mono">
      <div className="flex items-center justify-between">
        <label className={`block text-xs uppercase font-bold tracking-wider ${textColor}`}>
          📷 {label} (REQUIRED)
        </label>
        <span className="text-[10px] text-slate-400">3:4 PASSPORT RATIO</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        {/* Passport Photo Preview Box */}
        <div className="flex flex-col items-center">
          <div className={`relative w-28 h-36 rounded-xl border-2 ${borderColor} overflow-hidden bg-slate-950 shadow-xl group`}>
            {photoUrl ? (
              <img src={photoUrl} alt="Passport Photo" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center text-slate-500 bg-slate-900/80">
                <User className="w-10 h-10 mb-1 opacity-50" />
                <span className="text-[9px] uppercase tracking-tight">No Photo Selected</span>
              </div>
            )}

            {/* Passport Biometric Overlay Lines */}
            <div className="absolute inset-0 border border-white/10 pointer-events-none rounded-xl">
              <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-black/70 rounded text-[8px] text-emerald-400 font-bold border border-emerald-500/30">
                CR80
              </div>
            </div>
          </div>
          <span className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1 font-mono">
            {photoUrl ? (
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> REAL PHOTO ATTACHED
              </span>
            ) : (
              <span className="text-amber-400 font-bold">⚠️ PHOTO REQUIRED FOR ID CARD</span>
            )}
          </span>
        </div>

        {/* Upload / Camera Action Zone */}
        <div className="md:col-span-2 space-y-2">
          {isCameraActive ? (
            <div className="relative bg-slate-950 border border-slate-800 rounded-xl p-2 flex flex-col items-center">
              <div className="relative w-full h-44 bg-black rounded-lg overflow-hidden flex items-center justify-center">
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
                {/* Face guide box */}
                <div className="absolute inset-6 border-2 border-dashed border-cyan-400/70 rounded-full pointer-events-none flex items-center justify-center">
                  <span className="text-[9px] bg-black/70 text-cyan-300 px-2 py-0.5 rounded font-mono">ALIGN FACE HERE</span>
                </div>
              </div>
              <div className="flex gap-2 mt-2 w-full">
                <button
                  type="button"
                  onClick={capturePhoto}
                  className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-4 h-4" /> CAPTURE PHOTO
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" /> CANCEL
                </button>
              </div>
            </div>
          ) : (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                isDragging ? `${borderColor} ${bgGlow}` : 'border-slate-800 hover:border-slate-700 bg-slate-950/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="flex flex-col items-center gap-1.5">
                <div className={`p-2.5 rounded-full ${bgGlow} ${textColor}`}>
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Click or Drag & Drop Passport Photo Here</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Supports PNG, JPG, WEBP • Max 10MB</span>
                </div>
              </div>
            </div>
          )}

          {cameraError && <div className="text-[11px] text-rose-400">{cameraError}</div>}

          {/* Alternative: Take with Camera Button */}
          {!isCameraActive && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={startCamera}
                className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Camera className="w-4 h-4 text-cyan-400" /> USE WEBCAM / CAMERA
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`px-4 py-2.5 ${btnGradient} font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md`}
              >
                <ImageIcon className="w-4 h-4" /> BROWSE FILE
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
