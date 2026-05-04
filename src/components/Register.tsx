import React, { useRef, useState, useEffect } from 'react';
import { Camera, Save, CheckCircle, Smartphone, Shield } from 'lucide-react';
import { motion } from 'motion/react';
import * as faceapi from 'face-api.js';
import { getFaceDescriptors } from '../lib/faceApi';
import { cn } from '../lib/utils';

export const Register: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [name, setName] = useState('');
  const [dept, setDept] = useState('Computer Science');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedSamples, setCapturedSamples] = useState<any[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [status, setStatus] = useState('Ready for capture');

  useEffect(() => {
    startCamera();
    return () => {
      const stream = videoRef.current?.srcObject as MediaStream;
      stream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      console.error("Camera error:", err);
      setStatus('Camera access denied');
    }
  };

  const captureSample = async () => {
    if (!videoRef.current || !name) {
      alert("Please enter a name first");
      return;
    }

    setIsCapturing(true);
    setStatus('Analyzing facial bio-metrics...');

    try {
      const detections = await getFaceDescriptors(videoRef.current);
      
      if (detections.length === 0) {
        setStatus('No face detected. Adjust your position.');
      } else if (detections.length > 1) {
        setStatus('Multiple faces detected. Ensure only you are in view.');
      } else {
        const descriptor = Array.from(detections[0].descriptor);
        setCapturedSamples(prev => [...prev, descriptor]);
        setStatus(`Sample ${capturedSamples.length + 1} captured successfully!`);
      }
    } catch (err) {
      setStatus('Error during capture');
    } finally {
      setIsCapturing(false);
    }
  };

  const saveStudent = async () => {
    if (capturedSamples.length < 3) {
      alert("Please capture at least 3 samples for better accuracy.");
      return;
    }

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          department: dept,
          descriptors: capturedSamples
        })
      });

      if (response.ok) {
        alert("Student registered successfully!");
        setName('');
        setCapturedSamples([]);
        setStatus('Ready for next registration');
      } else {
        alert("Registration failed");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto pb-12">
      <header className="h-20 flex items-center justify-between mb-8 border-b border-slate-800">
        <div>
          <h1 className="text-3xl font-bold text-white font-display">User Registry</h1>
          <p className="text-slate-400 text-sm font-sans italic">Enroll a new identity with biometric multi-angle mapping.</p>
        </div>
        <div className="flex gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tight font-display">System Status</span>
            <span className="text-lg font-mono text-emerald-400">ENROLLMENT_OPEN</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Left Panel */}
        <div className="xl:col-span-4 space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-xl">
            <h2 className="font-display text-xl font-bold mb-8 text-white">Identity Particulars</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2 font-display">Subject Full Name</label>
                <input 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 focus:border-emerald-500/50 outline-none transition-all font-sans text-sm text-white"
                  placeholder="e.g. John Doe - ID: 1042"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2 font-display">Designated Department</label>
                <select 
                  value={dept}
                  onChange={(e) => setDept(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 focus:border-emerald-500/50 outline-none transition-all font-sans text-sm text-white appearance-none"
                >
                  <option>Computer Science</option>
                  <option>Engineering</option>
                  <option>Mathematics</option>
                  <option>Physics</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
              <Shield className="w-5 h-5 text-emerald-500/30" />
            </div>
            <h3 className="font-display text-base font-bold text-white mb-4 uppercase tracking-wider">Interface Metrics</h3>
            <div className="space-y-4">
              <div className={cn("flex items-center gap-3 text-xs font-semibold px-4 py-3 rounded-xl border", isCameraActive ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" : "text-red-400 bg-red-500/10 border-red-500/20")}>
                <CheckCircle size={16} />
                <span>{isCameraActive ? 'Secure Camera Uplink: OK' : 'Camera Link: FAILED'}</span>
              </div>
              <p className="text-[10px] text-slate-500 font-mono tracking-tighter uppercase text-center">{status}</p>
            </div>
          </div>
        </div>

        {/* Right Panel - Webcam */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          <div className="relative aspect-video bg-slate-950 rounded-3xl border-4 border-slate-800 overflow-hidden shadow-2xl group shadow-emerald-500/5">
            <div className="absolute top-6 left-6 z-10 flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]" />
              <span className="text-[10px] text-emerald-400 font-bold tracking-[0.2em] font-display">SECURE_CAPTURE: ACTIVE</span>
            </div>
            
            <video 
              ref={videoRef}
              autoPlay 
              muted 
              playsInline
              className="w-full h-full object-cover mix-blend-luminosity grayscale-[30%]"
            />

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-80 h-80 border-2 border-dashed border-emerald-500/20 rounded-3xl relative">
                 <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-emerald-500/10 animate-pulse" />
                 <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-emerald-500/10 animate-pulse" />
              </div>
            </div>

            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-xl px-8 py-3 rounded-2xl border border-white/10 text-[10px] font-bold font-display tracking-[0.1em] text-white uppercase whitespace-nowrap shadow-2xl">
               Maintain neutral expression within the biometric reticle.
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl">
            <div className="flex justify-between items-end mb-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-display">Biometric Mapping Progress</span>
                <div className="text-slate-400 text-xs font-sans">Sequence requires 10 distinct angle samples</div>
              </div>
              <span className="text-3xl font-bold font-display text-white">{capturedSamples.length} <span className="text-sm text-slate-600">/ 10</span></span>
            </div>
            
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden mb-10 border border-slate-800/50">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(capturedSamples.length * 10, 100)}%` }}
                className="h-full bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.4)]"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={captureSample}
                disabled={isCapturing || capturedSamples.length >= 10}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-4 rounded-2xl flex items-center justify-center space-x-2 transition-all font-display text-xs font-bold uppercase tracking-widest disabled:opacity-30"
              >
                <Camera size={16} />
                <span>{isCapturing ? 'Analyzing Bio-metrics...' : 'Record Sample'}</span>
              </button>
              <button 
                onClick={saveStudent}
                disabled={capturedSamples.length < 3}
                className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-4 rounded-2xl flex items-center justify-center space-x-2 transition-all font-display text-xs font-bold uppercase tracking-widest shadow-xl shadow-emerald-500/10 disabled:opacity-30"
              >
                <Save size={16} />
                <span>Complete Enrollment</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
