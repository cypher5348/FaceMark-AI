import React, { useState, useEffect } from 'react';
import { Calendar, Download, ChevronLeft, ChevronRight, UserX, UserCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { exportToCSV } from '../lib/utils';

export const History: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/attendance');
      const data = await res.json();
      setLogs(data.reverse());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    exportToCSV(logs, `attendance_${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto pb-12">
      <header className="h-20 flex items-center justify-between mb-8 border-b border-slate-800">
        <div>
          <h1 className="text-3xl font-bold text-white font-display">Log Registry</h1>
          <p className="text-slate-400 text-sm font-sans italic">Comprehensive audit trail of biometric identification events.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-2xl transition-all font-display text-xs font-bold uppercase tracking-widest shadow-xl shadow-emerald-500/10"
          >
            <Download size={16} />
            <span>Export CSV</span>
          </button>
        </div>
      </header>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800">
                <th className="py-5 px-8 text-[10px] font-bold uppercase tracking-widest text-slate-500 font-display">Subject Identity</th>
                <th className="py-5 px-8 text-[10px] font-bold uppercase tracking-widest text-slate-500 font-display">Status</th>
                <th className="py-5 px-8 text-[10px] font-bold uppercase tracking-widest text-slate-500 font-display">Event Date</th>
                <th className="py-5 px-8 text-[10px] font-bold uppercase tracking-widest text-slate-500 font-display">Timestamp</th>
                <th className="py-5 px-8 text-[10px] font-bold uppercase tracking-widest text-slate-500 font-display text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {loading ? (
                <tr><td colSpan={5} className="py-12 text-center text-slate-500 font-display text-sm">Synchronizing local records...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={5} className="py-12 text-center text-slate-500 font-display italic text-sm">No biometric records found in current buffer.</td></tr>
              ) : logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-950/40 transition-colors group">
                  <td className="py-6 px-8">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-emerald-400 group-hover:border-emerald-500/30 transition-colors">
                        {log.status === 'Recognized' ? <UserCheck size={18} /> : <UserX size={18} />}
                      </div>
                      <div>
                        <div className="text-white font-bold font-display text-base tracking-tight">{log.name}</div>
                        <div className="text-slate-500 text-[9px] font-mono uppercase tracking-widest">ID_{log.userId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-6 px-8">
                     <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[9px] font-bold uppercase tracking-widest font-display ${log.status === 'Recognized' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.05)]' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                        <div className={`w-1 h-1 rounded-full ${log.status === 'Recognized' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                        {log.status}
                     </span>
                  </td>
                  <td className="py-6 px-8 text-slate-300 font-sans text-sm">{log.date}</td>
                  <td className="py-6 px-8 text-slate-500 font-mono text-xs">{log.time}</td>
                  <td className="py-6 px-8 text-right">
                    <button className="p-2 text-slate-600 hover:text-white transition-colors">
                      <ChevronRight size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-6 border-t border-slate-800 flex justify-between items-center bg-slate-950/30 backdrop-blur-sm">
          <span className="text-xs font-display text-slate-500 font-medium tracking-tight">Displaying 1-{logs.length} of {logs.length} archived entries</span>
          <div className="flex gap-2">
            <button className="p-2.5 border border-slate-800 rounded-xl text-slate-500 hover:bg-slate-800 transition-all disabled:opacity-20"><ChevronLeft size={16} /></button>
            <button className="p-2.5 border border-slate-800 rounded-xl text-slate-500 hover:bg-slate-800 transition-all disabled:opacity-20"><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>
    </div>
  );
};
