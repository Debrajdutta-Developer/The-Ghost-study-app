import React, { useState } from 'react';

export default function FacultyLoginPage() {
  const [facultyId, setFacultyId] = useState('FAC-CS-101');
  const [accessToken, setAccessToken] = useState('FACULTY_TOKEN_7700');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFacultyLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/faculty/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ facultyId, accessToken }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Authentication Failed');
      }

      window.location.href = '/faculty/dashboard';
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 font-sans">
      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">
            INSTITUTIONAL FACULTY PORTAL
          </span>
          <h1 className="text-2xl font-bold text-white">Faculty Authentication (Sir/Madam)</h1>
          <p className="text-xs text-slate-400">Enter your assigned Faculty ID and Security Access Token</p>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs font-mono text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleFacultyLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Faculty ID</label>
            <input
              type="text"
              required
              value={facultyId}
              onChange={(e) => setFacultyId(e.target.value)}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Access Token</label>
            <input
              type="password"
              required
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 font-bold text-xs font-mono rounded-xl shadow-lg"
          >
            {loading ? 'AUTHENTICATING FACULTY SESSION...' : 'ENTER FACULTY DASHBOARD'}
          </button>
        </form>
      </div>
    </div>
  );
}
