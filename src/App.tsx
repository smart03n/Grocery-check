/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  History, 
  User, 
  Upload, 
  ChevronRight, 
  AlertCircle, 
  CheckCircle2, 
  Info,
  Loader2,
  X,
  Plus,
  Trash2,
  ArrowLeft,
  Scan
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeIngredients } from './services/gemini';
import { HealthProfile, ScanResult } from './types';
import { cn } from './lib/utils';
import { Logo } from './components/Logo';

// --- Components ---

const BottomNav = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => (
  <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 flex justify-between items-center z-50">
    <button 
      onClick={() => setActiveTab('scan')}
      className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'scan' ? "text-emerald-600" : "text-gray-400")}
    >
      <Scan size={24} />
      <span className="text-[10px] font-medium uppercase tracking-wider">Scan</span>
    </button>
    <button 
      onClick={() => setActiveTab('history')}
      className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'history' ? "text-emerald-600" : "text-gray-400")}
    >
      <History size={24} />
      <span className="text-[10px] font-medium uppercase tracking-wider">History</span>
    </button>
    <button 
      onClick={() => setActiveTab('profile')}
      className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'profile' ? "text-emerald-600" : "text-gray-400")}
    >
      <User size={24} />
      <span className="text-[10px] font-medium uppercase tracking-wider">Profile</span>
    </button>
  </nav>
);

const ProfileView = ({ profile, setProfile }: { profile: HealthProfile, setProfile: (p: HealthProfile) => void }) => {
  const [newCondition, setNewCondition] = useState('');
  const [newAllergy, setNewAllergy] = useState('');

  const addItem = (type: 'conditions' | 'allergies', value: string) => {
    if (!value.trim()) return;
    setProfile({
      ...profile,
      [type]: [...profile[type], value.trim()]
    });
    if (type === 'conditions') setNewCondition('');
    else setNewAllergy('');
  };

  const removeItem = (type: 'conditions' | 'allergies', index: number) => {
    const newList = [...profile[type]];
    newList.splice(index, 1);
    setProfile({ ...profile, [type]: newList });
  };

  return (
    <div className="p-6 pb-24 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Health Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Personalize your scan results</p>
      </header>

      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400">Medical Conditions</h2>
        <div className="flex flex-wrap gap-2">
          {profile.conditions.map((c, i) => (
            <span key={i} className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-2">
              {c}
              <button onClick={() => removeItem('conditions', i)}><X size={14} /></button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input 
            value={newCondition}
            onChange={(e) => setNewCondition(e.target.value)}
            placeholder="e.g. Diabetes, Hypertension"
            className="flex-1 bg-gray-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          <button 
            onClick={() => addItem('conditions', newCondition)}
            className="bg-emerald-600 text-white p-3 rounded-xl hover:bg-emerald-700 transition-colors"
          >
            <Plus size={20} />
          </button>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400">Allergies</h2>
        <div className="flex flex-wrap gap-2">
          {profile.allergies.map((a, i) => (
            <span key={i} className="bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-2">
              {a}
              <button onClick={() => removeItem('allergies', i)}><X size={14} /></button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input 
            value={newAllergy}
            onChange={(e) => setNewAllergy(e.target.value)}
            placeholder="e.g. Peanuts, Gluten"
            className="flex-1 bg-gray-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          <button 
            onClick={() => addItem('allergies', newAllergy)}
            className="bg-emerald-600 text-white p-3 rounded-xl hover:bg-emerald-700 transition-colors"
          >
            <Plus size={20} />
          </button>
        </div>
      </section>
    </div>
  );
};

const ResultCard = ({ result, onBack }: { result: ScanResult, onBack: () => void }) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50';
    if (score >= 50) return 'text-amber-600 bg-amber-50';
    return 'text-rose-600 bg-rose-50';
  };

  return (
    <div className="fixed inset-0 bg-white z-[60] overflow-y-auto pb-24">
      <div className="sticky top-0 bg-white/80 backdrop-blur-md px-6 py-4 flex items-center gap-4 border-b border-gray-100 z-10">
        <button onClick={onBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h2 className="font-bold text-lg truncate">{result.productName || 'Scan Result'}</h2>
      </div>

      <div className="p-6 space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Health Score</p>
            <div className={cn("text-4xl font-black rounded-2xl px-4 py-2 inline-block", getScoreColor(result.healthScore))}>
              {result.healthScore}
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Date</p>
            <p className="text-sm font-medium text-gray-600">{new Date(result.timestamp).toLocaleDateString()}</p>
          </div>
        </div>

        <section className="bg-gray-50 rounded-3xl p-6 space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Info size={18} className="text-emerald-600" />
            Summary
          </h3>
          <p className="text-gray-600 leading-relaxed">{result.summary}</p>
        </section>

        <section className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">Ingredient Breakdown</h3>
          <div className="space-y-3">
            {result.ingredients.map((ing, i) => (
              <div key={i} className="border border-gray-100 rounded-2xl p-4 flex gap-4 items-start">
                <div className={cn(
                  "mt-1",
                  ing.category === 'healthy' ? "text-emerald-500" : 
                  ing.category === 'harmful' ? "text-rose-500" : "text-gray-400"
                )}>
                  {ing.category === 'healthy' ? <CheckCircle2 size={20} /> : 
                   ing.category === 'harmful' ? <AlertCircle size={20} /> : <Info size={20} />}
                </div>
                <div className="flex-1 space-y-1">
                  <h4 className="font-bold text-gray-900">{ing.name}</h4>
                  {ing.composition && (
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Source: {ing.composition}
                    </p>
                  )}
                  <p className="text-sm text-gray-500 leading-snug">{ing.reason}</p>
                  {ing.impactOnProfile && (
                    <p className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-1 rounded-md inline-block mt-2">
                      {ing.impactOnProfile}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

const CameraScanner = ({ onCapture, onCancel }: { onCapture: (base64: string) => void, onCancel: () => void }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function startCamera() {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' },
          audio: false 
        });
        setStream(s);
        if (videoRef.current) {
          videoRef.current.srcObject = s;
        }
      } catch (err) {
        console.error("Camera Error:", err);
        setError("Could not access camera. Please check permissions.");
      }
    }
    startCamera();
    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  const capture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);
      const base64 = canvas.toDataURL('image/jpeg');
      onCapture(base64);
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-[70] flex flex-col">
      <div className="relative flex-1 flex items-center justify-center overflow-hidden">
        {error ? (
          <div className="text-white p-6 text-center space-y-4">
            <AlertCircle size={48} className="mx-auto text-rose-500" />
            <p>{error}</p>
            <button onClick={onCancel} className="bg-white text-black px-6 py-2 rounded-full font-bold">Close</button>
          </div>
        ) : (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover"
            />
            {/* Scanner Overlay */}
            <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none">
              <div className="w-full h-full border-2 border-emerald-500/50 rounded-3xl relative">
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-lg" />
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-lg" />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-lg" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-lg" />
                
                {/* Scanning Line Animation */}
                <motion.div 
                  animate={{ top: ['10%', '90%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="absolute left-4 right-4 h-0.5 bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)]"
                />
              </div>
            </div>
          </>
        )}
      </div>

      <div className="bg-black/80 backdrop-blur-md p-8 flex items-center justify-between">
        <button onClick={onCancel} className="text-white p-2"><X size={32} /></button>
        <button 
          onClick={capture}
          className="w-20 h-20 bg-white rounded-full border-4 border-gray-300 flex items-center justify-center active:scale-90 transition-transform"
        >
          <div className="w-16 h-16 bg-white border-2 border-black rounded-full" />
        </button>
        <div className="w-10" /> {/* Spacer */}
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('scan');
  const [profile, setProfile] = useState<HealthProfile>(() => {
    const saved = localStorage.getItem('health_profile');
    return saved ? JSON.parse(saved) : { conditions: [], allergies: [], dietaryRestrictions: [] };
  });
  const [history, setHistory] = useState<ScanResult[]>(() => {
    const saved = localStorage.getItem('scan_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [isScanning, setIsScanning] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [activeResult, setActiveResult] = useState<ScanResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('health_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('scan_history', JSON.stringify(history));
  }, [history]);

  const processImage = async (base64: string) => {
    setIsScanning(true);
    setShowCamera(false);
    try {
      const analysis = await analyzeIngredients(base64, profile);
      const newResult: ScanResult = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        ...analysis,
        image: base64
      };
      setHistory([newResult, ...history]);
      setActiveResult(newResult);
    } catch (error) {
      alert("Failed to analyze image. Please try again.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      processImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-emerald-100">
      <main className="max-w-md mx-auto min-h-screen relative">
        
        <AnimatePresence>
          {activeTab === 'scan' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-6 flex flex-col items-center justify-center min-h-[80vh] space-y-8 text-center"
            >
              <div className="relative">
                <Logo className="scale-125" />
              </div>
              
              <div className="space-y-2">
                <h1 className="text-3xl font-black tracking-tight">Grocery Check</h1>
                <p className="text-gray-500 max-w-[240px] mx-auto">
                  Point your camera at any product's ingredient list for instant AI analysis.
                </p>
              </div>

              <div className="flex flex-col w-full gap-3">
                <button 
                  onClick={() => setShowCamera(true)}
                  disabled={isScanning}
                  className="bg-emerald-600 text-white w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isScanning ? <Loader2 className="animate-spin" /> : <Camera size={20} />}
                  {isScanning ? 'Analyzing...' : 'Open Camera Scanner'}
                </button>
                
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isScanning}
                  className="bg-gray-100 text-gray-700 w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-gray-200 transition-all active:scale-95 disabled:opacity-50"
                >
                  <Upload size={20} />
                  Upload from Gallery
                </button>

                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4 w-full pt-8 border-t border-gray-100">
                <div className="text-left">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Profile</p>
                  <p className="text-sm font-medium text-gray-600 truncate">
                    {profile.conditions.length + profile.allergies.length} active filters
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Scans</p>
                  <p className="text-sm font-medium text-gray-600">{history.length} total</p>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-6 pb-24 space-y-6"
            >
              <header className="flex justify-between items-end">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 tracking-tight">History</h1>
                  <p className="text-gray-500 text-sm">Your recent product scans</p>
                </div>
                {history.length > 0 && (
                  <button 
                    onClick={() => { if(confirm('Clear all history?')) setHistory([]) }}
                    className="text-rose-500 p-2 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={20} />
                  </button>
                )}
              </header>

              {history.length === 0 ? (
                <div className="py-20 text-center space-y-4">
                  <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-gray-300">
                    <History size={32} />
                  </div>
                  <p className="text-gray-400 font-medium">No scans yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map((item) => (
                    <button 
                      key={item.id}
                      onClick={() => setActiveResult(item)}
                      className="w-full bg-white border border-gray-100 rounded-2xl p-4 flex items-center gap-4 hover:border-emerald-200 transition-all active:scale-[0.98]"
                    >
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg",
                        item.healthScore >= 80 ? "bg-emerald-50 text-emerald-600" : 
                        item.healthScore >= 50 ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-600"
                      )}>
                        {item.healthScore}
                      </div>
                      <div className="flex-1 text-left">
                        <h3 className="font-bold text-gray-900 truncate">{item.productName || 'Unknown Product'}</h3>
                        <p className="text-xs text-gray-400 font-medium">
                          {new Date(item.timestamp).toLocaleDateString()} • {item.ingredients.length} ingredients
                        </p>
                      </div>
                      <ChevronRight size={20} className="text-gray-300" />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ProfileView profile={profile} setProfile={setProfile} />
            </motion.div>
          )}
        </AnimatePresence>

        {showCamera && (
          <CameraScanner 
            onCapture={processImage} 
            onCancel={() => setShowCamera(false)} 
          />
        )}

        {activeResult && (
          <ResultCard result={activeResult} onBack={() => setActiveResult(null)} />
        )}

        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
      </main>
    </div>
  );
}
