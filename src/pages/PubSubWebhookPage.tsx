import React, { useState, useEffect } from 'react';
import { Radio, RefreshCw, CheckCircle2, ShieldCheck, Zap, Server, Send, AlertCircle } from 'lucide-react';
import { PubSubLogEntry } from '../types';

export const PubSubWebhookPage: React.FC = () => {
  const [logs, setLogs] = useState<PubSubLogEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [renewMessage, setRenewMessage] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/webhooks/google-pubsub/logs');
      if (!res.ok) return;
      const text = await res.text();
      if (!text) return;
      const data = JSON.parse(text);
      if (data.logs) {
        setLogs(data.logs);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const triggerSimulatedWebhook = async () => {
    setSimulating(true);
    try {
      const rawPayload = JSON.stringify({
        eventType: 'COURSE_WORK_CHANGES',
        courseId: 'CS-901',
        courseTitle: 'Artificial Intelligence & Neural Architectures',
        courseworkTitle: `Delta Lecture Stream #${Math.floor(Math.random() * 100) + 10}`,
        description: 'Real-time delta update pushed via Google Cloud Pub/Sub Webhook Handler.',
        resourceId: `gc_res_${Date.now()}`,
      });

      const payload = {
        message: {
          data: btoa(unescape(encodeURIComponent(rawPayload))),
          messageId: `msg_${Date.now()}`,
          publishTime: new Date().toISOString(),
        },
        subscription: 'projects/the-ghost-university/subscriptions/push-sub',
      };

      await fetch('/api/webhooks/google-pubsub', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      // Refetch logs after push
      await fetchLogs();
    } catch (e) {
      console.error(e);
    } finally {
      setSimulating(false);
    }
  };

  const handleRenewSubscriptions = async () => {
    try {
      const res = await fetch('/api/webhooks/renew-subscriptions', { method: 'POST' });
      if (!res.ok) return;
      const text = await res.text();
      if (!text) return;
      const data = JSON.parse(text);
      setRenewMessage(data.message || 'Subscriptions extended for 7 days.');
      setTimeout(() => setRenewMessage(''), 4000);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-6 space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <Radio className="w-4 h-4 animate-ping text-cyan-400" />
            <span>GCP PUB/SUB PUSH NOTIFICATION ENGINE</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Real-Time Sync Telemetry</h1>
          <p className="text-xs text-slate-400 mt-1">
            High-throughput webhook endpoint (`/api/webhooks/google-pubsub`) returning HTTP 204 No Content.
          </p>
        </div>

        <div className="mt-4 md:mt-0 flex items-center gap-3">
          <button
            onClick={triggerSimulatedWebhook}
            disabled={simulating}
            className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 font-mono transition-all shadow-lg shadow-cyan-500/20"
          >
            <Send className="w-4 h-4" /> {simulating ? 'SENDING PUSH...' : 'TRIGGER SIMULATED PUB/SUB PUSH'}
          </button>

          <button
            onClick={handleRenewSubscriptions}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-mono flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Auto-Renew Feeds (Every 5 Days)
          </button>
        </div>
      </div>

      {renewMessage && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs font-mono text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {renewMessage}
        </div>
      )}

      {/* Subscription Feeds Specs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1">
          <div className="text-cyan-400 font-bold uppercase text-[10px]">ROSTER FEED</div>
          <div className="text-white text-xs">COURSE_ROSTER_CHANGES</div>
          <div className="text-[10px] text-emerald-400">Status: ACTIVE_RENEWED</div>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1">
          <div className="text-cyan-400 font-bold uppercase text-[10px]">COURSEWORK FEED</div>
          <div className="text-white text-xs">COURSE_WORK_CHANGES</div>
          <div className="text-[10px] text-emerald-400">Status: ACTIVE_RENEWED</div>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1">
          <div className="text-cyan-400 font-bold uppercase text-[10px]">SUBMISSION FEED</div>
          <div className="text-white text-xs">SUBMISSION_CHANGES</div>
          <div className="text-[10px] text-emerald-400">Status: ACTIVE_RENEWED</div>
        </div>
      </div>

      {/* Webhook Stream Logs Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl space-y-4 font-mono text-xs">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Inbound Webhook Log Queue (HTTP 204 Throughput)
          </h3>
          <button onClick={fetchLogs} className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Logs
          </button>
        </div>

        <div className="space-y-2">
          {logs.length === 0 ? (
            <div className="p-8 text-center text-slate-500 bg-slate-950/60 rounded-xl border border-slate-800">
              No pubsub push events in active queue. Click "Trigger Simulated Pub/Sub Push" to test ingestion.
            </div>
          ) : (
            logs.map((log) => (
              <div
                key={log.eventId}
                className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-300 rounded text-[10px] font-bold">
                      {log.eventType}
                    </span>
                    <span className="text-white font-semibold">{log.eventId}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    Resource: {log.resourceId} • Timestamp: {new Date(log.timestamp).toLocaleTimeString()}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded text-[10px]">
                    {log.jwtSignatureStatus}
                  </span>
                  <span className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded text-[10px]">
                    204 NO_CONTENT
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
