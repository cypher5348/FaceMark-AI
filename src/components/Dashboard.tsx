import React from 'react';
import { UserPlus, Video, History } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  setView: (view: string) => void;
  modelsLoaded: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ setView, modelsLoaded }) => {
  const cards = [
    {
      title: 'Attendance Live',
      description: 'Initialize live monitoring mode to automatically log presence using edge AI inference.',
      icon: Video,
      color: 'text-emerald-500',
      id: 'attendance'
    },
    {
      title: 'User Registry',
      description: 'Capture biometric data and enroll new individuals into the secure recognition database.',
      icon: UserPlus,
      color: 'text-emerald-500',
      id: 'register'
    },
    {
      title: 'History Logs',
      description: 'Access historical logs, verify individual attendance states, and export session data.',
      icon: History,
      color: 'text-emerald-500',
      id: 'history'
    }
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="h-20 flex items-center justify-between mb-12 border-b border-slate-800">
        <div>
          <h1 className="text-3xl font-bold text-white font-display">Terminal Overview</h1>
          <p className="text-slate-400 text-sm font-sans">System operating normally. Monitoring active.</p>
        </div>
        <div className="flex gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tight font-display">System Time</span>
            <span className="text-xl font-mono text-emerald-400">{new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {cards.map((card, idx) => (
          <motion.button
            key={card.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            onClick={() => setView(card.id)}
            className="group relative bg-slate-900 border border-slate-800 rounded-3xl p-8 text-left hover:-translate-y-1 hover:border-emerald-500/50 transition-all duration-300 overflow-hidden shadow-xl"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/0 to-emerald-500/0 group-hover:from-emerald-500/5 group-hover:to-transparent transition-colors duration-300" />
            
            <div className="relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center mb-6 group-hover:bg-emerald-500 transition-colors duration-300">
                <card.icon className={`${card.color} group-hover:text-slate-950 transition-colors duration-300`} size={28} />
              </div>
              <h2 className="font-display text-2xl font-bold text-white mb-3 tracking-tight">{card.title}</h2>
              <p className="text-slate-400 leading-relaxed text-sm">{card.description}</p>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};
