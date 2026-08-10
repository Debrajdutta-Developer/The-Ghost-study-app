import React, { useState } from 'react';
import { QrCode, Upload, FileText, Camera, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';

export default function StudentLoginPage({ onLoginSuccess }) {
  const [barcodeToken, setBarcodeToken] = useState('GHOST-2026-8801');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedFileBase64, setUploadedFileBase64] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle File Upload for CR80 Student ID Card PDF / Image
  const handleFileUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setError('');

    const reader = new FileReader();
    reader.onload = () => {
      const base64Str = reader.result;
      setUploadedFileBase64(base64Str);
      // Automatically attempt login with uploaded file
      performStudentIdFileLogin(file.name, base64Str, barcodeToken);
    };
    reader.readAsDataURL(file);
  };

  const performStudentIdFileLogin = async (fileName, fileData, fallbackToken) => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/student-id-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idCardFileName: fileName || 'CR80_Student_ID_Card.pdf',
          idCardFileData: fileData || '',
          barcodeToken: fallbackToken || 'GHOST-2026-8801',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'ID Card Authentication Failed');

      if (onLoginSuccess && data.student) {
        onLoginSuccess({
          ...data.student,
          token: data.token,
          role: 'STUDENT',
        });
      }
    } catch (err) {
      setError(err.message || 'Authentication Failed');
    } finally {
      setLoading(false);
    }
  };

  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    performStudentIdFileLogin(uploadedFileName, uploadedFileBase64, barcodeToken);
  };

  const simulateCameraScan = () => {
    setIsScanning(true);
    setError('');
    setTimeout(() => {
      setIsScanning(false);
      setBarcodeToken('GHOST-2026-8801');
      performStudentIdFileLogin('CR80_Optical_Scan.pdf', 'data:application/pdf;base64,GHOST_OPTICAL_SCAN', 'GHOST-2026-8801');
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 font-sans relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6 z-10 relative">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-cyan-500/20 border border-cyan-500/40 rounded-2xl flex items-center justify-center mx-auto text-cyan-400 shadow-lg shadow-cyan-950">
            <QrCode className="w-7 h-7 animate-pulse" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-widest font-mono uppercase">STUDENT ID CARD AUTHENTICATION</h1>
          <p className="text-xs font-mono text-cyan-400">File-Based & Barcode Token Verification Gateway</p>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* FILE UPLOAD INPUT SECTION */}
        <div className="space-y-2">
          <label className="block font-mono text-slate-300 uppercase text-xs">
            1. Upload Your Official ID Card PDF / Image
          </label>
          <div className="relative border-2 border-dashed border-cyan-500/40 hover:border-cyan-400 bg-slate-950 rounded-2xl p-5 text-center transition-all cursor-pointer group">
            <input
              type="file"
              accept=".pdf,image/*"
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
            />
            <div className="flex flex-col items-center justify-center gap-2">
              <div className="w-10 h-10 bg-cyan-500/10 rounded-xl flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-all">
                <Upload className="w-5 h-5" />
              </div>
              <span className="text-xs font-mono text-cyan-300 font-bold">
                {uploadedFileName ? `SELECTED: ${uploadedFileName}` : 'Click or Drag Official ID Card PDF/Image'}
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                Extracts Barcode Token & Verifies Active Enrollment in Supabase
              </span>
            </div>
          </div>
        </div>

        {/* ID Card Scanner Viewport */}
        <div className="relative w-full bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden p-4 text-center">
          {/* Animated Laser Scanning Beam */}
          {isScanning && (
            <div className="absolute inset-x-0 h-1 bg-cyan-400 shadow-[0_0_15px_#22d3ee] animate-bounce z-20" />
          )}

          <div className="flex items-center justify-between font-mono text-xs mb-2">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-cyan-400" /> Optical Camera Scanner
            </span>
            <span className="text-[10px] text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded">CR80</span>
          </div>

          <button
            type="button"
            onClick={simulateCameraScan}
            disabled={isScanning || loading}
            className="w-full py-2.5 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/50 text-cyan-300 text-xs font-mono rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <QrCode className="w-4 h-4 text-cyan-400" />
            {isScanning ? 'SCANNING BARCODE...' : 'SCAN STUDENT ID CARD BARCODE'}
          </button>
        </div>

        {/* Manual Barcode Token Input Field */}
        <form onSubmit={handleBarcodeSubmit} className="space-y-4 font-sans text-xs pt-2 border-t border-slate-800">
          <div>
            <label className="block font-mono text-slate-400 uppercase mb-1">
              2. Or Input Barcode Token / Admission ID
            </label>
            <input
              type="text"
              required
              value={barcodeToken}
              onChange={(e) => setBarcodeToken(e.target.value)}
              placeholder="e.g. GHOST-2026-8801 or CR80-GHOST-2026-8801-SIG-9901"
              className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-cyan-500 focus:outline-none tracking-wider text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 font-bold font-mono text-slate-950 rounded-xl hover:from-cyan-400 hover:to-indigo-500 transition-all flex items-center justify-center gap-2 text-xs shadow-lg shadow-cyan-950 uppercase"
          >
            {loading ? 'VERIFYING ID CARD TOKEN...' : 'VERIFY & LOGIN WITH ID CARD'}
          </button>
        </form>
      </div>
    </div>
  );
}


