import React from 'react';
import { Camera, Users, History, LayoutDashboard, Shield, Settings, Info } from 'lucide-react';
import { cn } from '../lib/utils';

interface NavbarProps {
  currentView: string;
  setView: (view: string) => void;
  modelsLoaded: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setView, modelsLoaded }) => {
  const links = [
    { label: 'Overview', id: 'dashboard', icon: LayoutDashboard },
    { label: 'Attendance Live', id: 'attendance', icon: Camera },
    { label: 'User Registry', id: 'register', icon: Users },
    { label: 'History Logs', id: 'history', icon: History },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-950 border-r border-slate-800 flex flex-col z-50">
      {/* Brand */}
      <div className="p-6 flex items-center gap-3 cursor-pointer group" onClick={() => setView('dashboard')}>
        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110">
          <Shield className="w-5 h-5 text-slate-950" />
        </div>
        <span className="font-bold text-xl tracking-tight text-white font-display">FaceMark AI</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = currentView === link.id;
          return (
            <button
              key={link.id}
              onClick={() => setView(link.id)}
              className={cn(
                "w-full px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 font-medium font-sans",
                isActive
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                  : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
              )}
            >
              <Icon size={20} />
              <span>{link.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer / Status */}
      <div className="p-6 border-t border-slate-800">
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800/50">
          <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-3 font-bold font-display">Models Status</div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className={cn("w-1.5 h-1.5 rounded-full", modelsLoaded ? "bg-emerald-500 shadow-[0_0_8px_#10b981]" : "bg-slate-600")} />
              <span className="text-[10px] text-slate-400 font-medium font-sans">face-recognition-v1</span>
            </div>
            <div className="flex items-center gap-2">
              <div className={cn("w-1.5 h-1.5 rounded-full", modelsLoaded ? "bg-emerald-500 shadow-[0_0_8px_#10b981]" : "bg-slate-600")} />
              <span className="text-[10px] text-slate-400 font-medium font-sans">landmark-detector-tiny</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
