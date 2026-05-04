import React, { useRef, useState, useEffect } from 'react';
import { ShieldCheck, RefreshCw, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';
import * as faceapi from 'face-api.js';
import { getFaceDescriptors, createMatcher } from '../lib/faceApi';
import { cn } from '../lib/utils';

export const Attendance: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [matcher, setMatcher] = useState<faceapi.FaceMatcher | null>(null);
  const [detectedUser, setDetectedUser] = useState<string | null>(null);
  const [status, setStatus] = useState('Recognizing...');
  const [processingTime, setProcessingTime] = useState(0);

  useEffect(() => {
    fetchUsers();
    startCamera();
    return () => {
      const stream = videoRef.current?.srcObject as MediaStream;
      stream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  const fetchUsers = async () => {
    const res = await fetch('/api/users');
    const data = await res.json();
    setUsers(data);
    if (data.length > 0) {
      setMatcher(createMatcher(data));
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    let intervalId: any;
    if (matcher && videoRef.current) {
      intervalId = setInterval(processFrame, 100);
    }
    return () => clearInterval(intervalId);
  }, [matcher]);

  const processFrame = async () => {
    if (!videoRef.current || !canvasRef.current || !matcher) return;

    const start = performance.now();
    const detections = await getFaceDescriptors(videoRef.current);
    const end = performance.now();
    setProcessingTime(Math.round(end - start));

    const displaySize = { width: videoRef.current.videoWidth, height: videoRef.current.videoHeight };
    faceapi.matchDimensions(canvasRef.current, displaySize);

    const resizedDetections = faceapi.resizeResults(detections, displaySize);
    const context = canvasRef.current.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

    resizedDetections.forEach(detection => {
      const match = matcher.findBestMatch(detection.descriptor);
      const box = detection.detection.box;
      
      const isRecognized = match.label !== 'unknown';
      const color = isRecognized ? '#22C55E' : '#EF4444';
      
      // Draw Bounding Box
      context.strokeStyle = color;
      context.lineWidth = 2;
      context.strokeRect(box.x, box.y, box.width, box.height);

      // Label
      context.fillStyle = color;
      context.fillRect(box.x, box.y - 30, box.width, 30);
      context.fillStyle = '#000';
      context.font = '14px "Space Grotesk"';
      context.fillText(`${match.toString()}`, box.x + 5, box.y - 10);

      if (isRecognized && match.label !== detectedUser) {
        handleRecognition(match.label);
      }
    });

    if (detections.length === 0) {
      setDetectedUser(null);
      setStatus('Waiting for detection...');
    }
  };

  const handleRecognition = async (name: string) => {
    const user = users.find(u => u.name === name);
    if (!user) return;

    setDetectedUser(name);
    setStatus('Attendance Marked');

    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          name: user.name,
          status: 'Recognized'
        })
      });
      
      const data = await res.json();
      if (!data.success) {
        setStatus(data.error || 'Already marked today');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto h-screen flex flex-col">
      <header className="h-20 flex items-center justify-between mb-8 border-b border-slate-800">
        <div>
          <h1 className="text-3xl font-bold text-white font-display">Real-Time Recognition</h1>
          <p className="text-slate-400 text-sm font-sans">Terminal Alpha - Main Entrance</p>
        </div>
        <div className="flex gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tight font-display">System Time</span>
            <span className="text-xl font-mono text-emerald-400">{new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-12 gap-8 min-h-0">
        {/* Main Viewport */}
        <div className="col-span-8 flex flex-col min-h-0">
          <div className="flex-1 relative bg-slate-900 rounded-3xl border-4 border-slate-800 overflow-hidden shadow-2xl shadow-emerald-500/5">
            <video 
              ref={videoRef}
              autoPlay 
              muted 
              playsInline
              className="w-full h-full object-cover mix-blend-luminosity opacity-80"
            />
            <canvas 
              ref={canvasRef}
              className="absolute inset-0 w-full h-full pointer-events-none z-20"
            />

            {/* Scanning UI Overlays */}
            <div className="absolute top-6 left-6 flex gap-2 z-30">
              <span className="bg-red-500/20 text-red-400 px-3 py-1 rounded-full text-[10px] font-bold border border-red-500/30 flex items-center gap-1.5 font-display">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div> LIVE
              </span>
              <span className="bg-slate-800/80 backdrop-blur-md text-slate-200 px-3 py-1 rounded-full text-[10px] border border-white/10 font-display">
                TERM_A_MAIN
              </span>
            </div>

            <div className="absolute bottom-8 w-full px-12 flex justify-between items-end z-30">
               <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
                  <div className="text-[10px] text-slate-400 uppercase font-display">Current LAT</div>
                  <div className="text-sm font-mono text-white">{processingTime}ms</div>
               </div>
               <div className="flex gap-2">
                  <div className={cn("w-12 h-1 rounded-full bg-emerald-500 transition-all", status.includes('Marked') ? "animate-pulse" : "opacity-50")} />
                  <div className="w-12 h-1 bg-emerald-500 rounded-full opacity-25" />
                  <div className="w-12 h-1 bg-emerald-500 rounded-full opacity-10" />
               </div>
            </div>
          </div>
          
          <div className="mt-4 flex gap-4">
            <div className="flex-1 bg-slate-900/50 rounded-2xl p-4 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={cn("w-10 h-10 rounded-full flex items-center justify-center transition-colors", detectedUser ? "bg-emerald-500/20" : "bg-slate-800")}>
                   <ShieldCheck className={cn("w-6 h-6", detectedUser ? "text-emerald-500" : "text-slate-600")} />
                </div>
                <div>
                  <div className="text-xs text-slate-500 font-bold uppercase font-display tracking-tight">Latest Discovery</div>
                  <div className="text-sm text-white">
                    {detectedUser ? (
                      <>Recognition success for <span className="text-emerald-400 font-semibold">{detectedUser}</span></>
                    ) : (
                      "Awaiting secure identity match..."
                    )}
                  </div>
                </div>
              </div>
              <span className="text-xs text-slate-500 font-mono tracking-tighter">{status}</span>
            </div>
          </div>
        </div>

        {/* Info & Stats Panel */}
        <div className="col-span-4 flex flex-col gap-6 overflow-hidden">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 flex flex-col justify-center">
              <div className="text-slate-500 text-xs font-bold uppercase mb-1 font-display tracking-widest">Identified</div>
              <div className="text-4xl font-bold text-white tracking-tight font-display">{detectedUser ? '1' : '0'}<span className="text-sm text-slate-600 ml-1">/SESS</span></div>
            </div>
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 flex flex-col justify-center">
              <div className="text-slate-500 text-xs font-bold uppercase mb-1 font-display tracking-widest">Integrity</div>
              <div className="text-4xl font-bold text-emerald-400 tracking-tight font-display">100%</div>
            </div>
          </div>

          <div className="flex-1 bg-slate-900 rounded-3xl border border-slate-800 flex flex-col min-h-0 overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/20">
              <h3 className="font-bold text-xs text-white uppercase tracking-wider font-display">System Tasks</h3>
            </div>
            <div className="flex-1 p-6 space-y-4">
              <button 
                onClick={() => window.location.reload()}
                className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-2xl text-xs font-bold uppercase transition-all shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2"
              >
                <RefreshCw size={14} /> Rescan Focus
              </button>
              <button className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl text-xs font-bold uppercase transition-all flex items-center justify-center gap-2">
                Manual Override
              </button>

              <div className="mt-8 p-4 bg-slate-950/50 rounded-xl border border-slate-800 space-y-3">
                 <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Inference Details</div>
                 <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Deep Model</span>
                    <span className="text-white font-mono">ResNet-50</span>
                 </div>
                 <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Match Logic</span>
                    <span className="text-white font-mono">Cosine Dist</span>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
