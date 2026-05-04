import { StrictMode, useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { Register } from './components/Register';
import { Attendance } from './components/Attendance';
import { History } from './components/History';
import { loadModels } from './lib/faceApi';

export default function App() {
  const [view, setView] = useState('dashboard');
  const [modelsLoaded, setModelsLoaded] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        await loadModels();
        setModelsLoaded(true);
      } catch (err) {
        console.error("Failed to load models. Check internet connection or CORS.", err);
      }
    };
    init();
  }, []);

  const renderView = () => {
    switch (view) {
      case 'dashboard': return <Dashboard setView={setView} modelsLoaded={modelsLoaded} />;
      case 'register': return <Register />;
      case 'attendance': return <Attendance />;
      case 'history': return <History />;
      default: return <Dashboard setView={setView} modelsLoaded={modelsLoaded} />;
    }
  };

  return (
    <div className="min-h-screen bg-background selection:bg-emerald-500/30 flex">
      <Navbar currentView={view} setView={setView} modelsLoaded={modelsLoaded} />
      <main className="flex-1 ml-64 min-h-screen overflow-y-auto">
        {renderView()}
      </main>
    </div>
  );
}
