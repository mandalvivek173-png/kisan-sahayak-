import React, { useState, useEffect } from 'react';
import { 
  Sprout, 
  MapPin, 
  Calendar, 
  Droplet, 
  Sun, 
  Wind, 
  ChevronRight, 
  ArrowRight,
  TrendingUp,
  CircleDollarSign,
  AlertTriangle,
  ClipboardList,
  RefreshCw,
  Info,
  Layers,
  BarChart3,
  CheckCircle2,
  Tractor,
  Calculator,
  Bug,
  Search,
  ArrowLeft,
  MessageSquare,
  Users as UsersIcon,
  Send,
  LogOut,
  LogIn
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { JHARKHAND_DISTRICTS, CROP_PROTOCOLS, type DistrictData, type CropProtocol } from './data/jharkhandData.ts';

// Firebase
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  limit, 
  serverTimestamp,
  type Timestamp
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MONTHS = [
  "January", "February", "March", "April", 
  "May", "June", "July", "August", 
  "September", "October", "November", "December"
];

type AppState = 'input' | 'recommendations' | 'detailed_guide' | 'dashboard' | 'crop_search' | 'community';
type Language = 'hi' | 'en';

const TRANSLATIONS = {
  hi: {
    dashboardTitle: "मेरा खेत (My Farm Dashboard)",
    communityTitle: "किसान चौपाल (Farmer Community)",
    cropSearchTitle: "फसल विश्वकोश (Crop Encyclopedia)",
    cropSearchDesc: "किसी भी फसल की विस्तृत जानकारी प्राप्त करें",
    backBtn: "वापस जाएँ",
    analyzeBtn: "झारखंड जिले का विश्लेषण करें",
    weatherTitle: "7-दिवसीय मौसम पूर्वानुमान",
    pestsTitle: "कीट और रोगों का प्रबंधन (Pests & Diseases)",
    language: "English",
    costTitle: "अनुमानित कुल लागत",
    profitTitle: "अनुमानित कुल लाभ",
    addDashboard: "इस फसल को मेरे खेत में जोड़ें",
    searchPlaceholder: "जैसे: धान, टमाटर...",
    selectDistrict: "झारखंड जिला चुनें",
    selectAcre: "खेत का आकार (एकड़)",
    startAnalysis: "खेती का विश्लेषण शुरू करें",
    identification: "पहचान",
    treatment: "उपचार",
    analysisSubtitle: (district: string, month: string) => `${district} जिला - ${month} की रिपोर्ट`
  },
  en: {
    dashboardTitle: "My Farm Dashboard",
    communityTitle: "Farmer Community",
    cropSearchTitle: "Crop Encyclopedia",
    cropSearchDesc: "Search and learn about any crop in detail",
    backBtn: "Go Back",
    analyzeBtn: "Analyze Jharkhand District",
    weatherTitle: "7-Day Weather Forecast",
    pestsTitle: "Pests & Disease Management",
    language: "हिन्दी",
    costTitle: "Estimated Total Cost",
    profitTitle: "Estimated Total Profit",
    addDashboard: "Add this crop to My Farm",
    searchPlaceholder: "e.g. Paddy, Tomato...",
    selectDistrict: "Select Jharkhand District",
    selectAcre: "Farm Size (Acres)",
    startAnalysis: "Start Agricultural Analysis",
    identification: "Identification",
    treatment: "Treatment",
    analysisSubtitle: (district: string, month: string) => `${district} District - ${month} Report`
  }
};

export default function App() {
  const [district, setDistrict] = useState('Ranchi');
  const [month, setMonth] = useState(MONTHS[new Date().getMonth()]);
  const [state, setState] = useState<AppState>('input');
  const [lang, setLang] = useState<Language>('hi');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Community States
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (state === 'community') {
      const q = query(collection(db, "community_messages"), orderBy("createdAt", "desc"), limit(50));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setMessages(msgs.reverse());
      }, (err) => {
        console.error("Community error:", err);
      });
      return unsubscribe;
    }
  }, [state]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error("Login failed:", err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newMessage.trim()) return;

    setIsSending(true);
    try {
      await addDoc(collection(db, "community_messages"), {
        text: newMessage,
        authorId: user.uid,
        authorName: user.displayName || "Farmer",
        createdAt: serverTimestamp(),
        district: district
      });
      setNewMessage('');
    } catch (err) {
      console.error("Send failed:", err);
    } finally {
      setIsSending(false);
    }
  };

  const [savedCrops, setSavedCrops] = useState<any[]>([]);

  useEffect(() => {
    setSavedCrops(JSON.parse(localStorage.getItem('my_crops') || '[]'));
  }, [state]);

  const t = TRANSLATIONS[lang];
  const toggleLang = () => setLang(l => l === 'hi' ? 'en' : 'hi');

  // Weather Simulation
  const getWeather = (districtName: string) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return Array.from({ length: 7 }).map((_, i) => {
      const date = new Date();
      date.setDate(date.getDate() + i);
      return {
        day: days[date.getDay()],
        temp: 25 + Math.floor(Math.random() * 10),
        rain: Math.floor(Math.random() * 100),
        wind: 5 + Math.floor(Math.random() * 10)
      };
    });
  };

  const weatherData = getWeather(district);

  // Data states
  const [selectedDistrictData, setSelectedDistrictData] = useState<DistrictData | null>(null);
  const [selectedCrop, setSelectedCrop] = useState<CropProtocol | null>(null);
  const [acres, setAcres] = useState(1);
  const [cropSearchQuery, setCropSearchQuery] = useState('');

  const handleStartAnalysis = () => {
    setLoading(true);
    setError(null);
    
    // Simulate a brief loading for "Expert Processing"
    setTimeout(() => {
      const data = JHARKHAND_DISTRICTS[district];
      if (data) {
        setSelectedDistrictData(data);
        setState('recommendations');
      } else {
        setError("District data not found.");
      }
      setLoading(false);
    }, 800);
  };

  const handleSelectCrop = (cropName: string) => {
    // Find the closest matching protocol
    const baseName = cropName.split(' (')[0];
    const protocolKey = Object.keys(CROP_PROTOCOLS).find(k => k.includes(baseName)) || Object.keys(CROP_PROTOCOLS)[0];
    setSelectedCrop(CROP_PROTOCOLS[protocolKey]);
    setState('detailed_guide');
  };

  const reset = () => {
    setState('input');
    setSelectedCrop(null);
    setSelectedDistrictData(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0c10] text-gray-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-400">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_-20%,#1a2e25,transparent)] pointer-events-none" />
      
      <div className="relative max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex items-center gap-4 group cursor-pointer" onClick={reset}>
            <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 group-hover:scale-110 transition-transform duration-300">
              <Sprout className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-3xl font-display font-bold tracking-tight text-white leading-none mb-1">
                Kisan Sahayak <span className="text-emerald-500">Jharkhand</span>
              </h1>
              <p className="text-emerald-500/60 font-medium text-sm tracking-wide uppercase">Agriculture Knowledge Base</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6 text-sm font-medium">
             <button 
              onClick={toggleLang}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl border border-white/10 flex items-center gap-2 transition-all font-bold uppercase tracking-widest text-[10px]"
            >
              <RefreshCw className={cn("w-3 h-3", lang === 'hi' ? "" : "rotate-180")} /> {t.language}
            </button>
            <button 
              onClick={() => setState('crop_search')}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl border border-white/10 flex items-center gap-2 transition-all font-bold"
            >
              <Layers className="w-4 h-4 text-emerald-400" /> {lang === 'hi' ? "फसल जानकारी" : "Crop Info"}
            </button>
             <button 
              onClick={() => setState('dashboard')}
              className="px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/20 flex items-center gap-2 transition-all font-bold"
            >
              <ClipboardList className="w-4 h-4" /> {lang === 'hi' ? "मेरा खेत" : "My Farm"}
            </button>
            <button 
              onClick={() => setState('community')}
              className="px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/20 flex items-center gap-2 transition-all font-bold"
            >
              <UsersIcon className="w-4 h-4" /> {lang === 'hi' ? "चौपाल" : "Community"}
            </button>
            {user ? (
              <div className="flex items-center gap-3 ml-2">
                <img src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} className="w-8 h-8 rounded-full border border-emerald-500/30" />
                <button onClick={() => signOut(auth)} className="text-gray-500 hover:text-white transition-colors">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl border border-white/10 flex items-center gap-2 transition-all font-bold"
              >
                <LogIn className="w-4 h-4" /> {lang === 'hi' ? "लॉगिन" : "Login"}
              </button>
            )}
            <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-gray-400">Database: Active (Off-line Mode)</span>
            </div>
          </div>
        </header>

        {/* State Management Container */}
        <div className="max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            {state === 'community' && (
              <motion.div 
                key="community"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h2 className="text-3xl font-display font-medium text-white uppercase tracking-tight flex items-center gap-3">
                      <UsersIcon className="w-8 h-8 text-emerald-400" /> {t.communityTitle}
                    </h2>
                    <p className="text-gray-500 font-medium">{lang === 'hi' ? "झारखंड के किसानों की साझा चौपाल" : "Interactive space for Jharkhand farmers"}</p>
                  </div>
                  <button 
                    onClick={reset} 
                    className="px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-emerald-400 font-bold border border-emerald-500/20 flex items-center gap-2 hover:scale-105 transition-all"
                  >
                    <ArrowLeft className="w-4 h-4" /> {t.backBtn}
                  </button>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden flex flex-col h-[600px]">
                  {/* Messages Feed */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                    {messages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center p-8">
                        <MessageSquare className="w-12 h-12 text-gray-700 mb-4" />
                        <p className="text-gray-500 italic">{lang === 'hi' ? "अभी तक कोई संदेश नहीं। चर्चा शुरू करें!" : "No messages yet. Start the conversation!"}</p>
                      </div>
                    ) : (
                      messages.map((msg: any) => (
                        <div 
                          key={msg.id} 
                          className={cn(
                            "flex flex-col max-w-[80%]",
                            msg.authorId === user?.uid ? "ml-auto items-end" : "mr-auto items-start"
                          )}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{msg.authorName}</span>
                            {msg.district && (
                              <span className="text-[8px] px-1.5 py-0.5 bg-emerald-500/10 text-emerald-500 rounded font-bold">{msg.district}</span>
                            )}
                          </div>
                          <div className={cn(
                            "px-4 py-2 rounded-2xl text-sm leading-relaxed",
                            msg.authorId === user?.uid 
                              ? "bg-emerald-500/20 text-emerald-100 border border-emerald-500/30 rounded-tr-none" 
                              : "bg-white/5 text-gray-300 border border-white/10 rounded-tl-none"
                          )}>
                            {msg.text}
                          </div>
                          <span className="text-[8px] text-gray-600 mt-1">
                            {msg.createdAt?.toDate?.() ? msg.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Input Area */}
                  <div className="p-4 bg-white/[0.02] border-t border-white/10">
                    {user ? (
                      <form onSubmit={handleSendMessage} className="flex gap-2">
                        <input 
                          type="text"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          placeholder={lang === 'hi' ? "अपना विचार साझा करें..." : "Share your thoughts..."}
                          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
                        />
                        <button 
                          type="submit"
                          disabled={isSending || !newMessage.trim()}
                          className="px-6 py-3 bg-emerald-500/20 hover:bg-emerald-500/30 disabled:opacity-50 text-emerald-400 rounded-xl border border-emerald-500/30 transition-all flex items-center gap-2"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </form>
                    ) : (
                      <div className="text-center py-2">
                        <button 
                          onClick={handleLogin}
                          className="text-emerald-400 font-bold text-sm hover:underline flex items-center gap-2 mx-auto"
                        >
                          <LogIn className="w-4 h-4" /> {lang === 'hi' ? "बातचीत में शामिल होने के लिए लॉगिन करें" : "Login to join the conversation"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {state === 'crop_search' && (
              <motion.div 
                key="crop_search"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h2 className="text-3xl font-display font-medium text-white uppercase tracking-tight flex items-center gap-3">
                      <Layers className="w-8 h-8 text-emerald-400" /> {t.cropSearchTitle}
                    </h2>
                    <p className="text-gray-500 font-medium">Jharkhand Agriculture Database v2.0</p>
                  </div>
                  <button 
                    onClick={reset} 
                    className="px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-emerald-400 font-bold border border-emerald-500/20 flex items-center gap-2 hover:scale-105 transition-all"
                  >
                    <ArrowLeft className="w-4 h-4" /> {t.backBtn}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Object.entries(CROP_PROTOCOLS).map(([key, crop]) => (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      key={key}
                      onClick={() => {
                        setSelectedCrop(crop);
                        setState('detailed_guide');
                      }}
                      className="text-left p-6 bg-white/5 border border-white/10 rounded-[2.5rem] hover:border-emerald-500/50 hover:bg-white/[0.08] transition-all group"
                    >
                      <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-400 mb-6 group-hover:scale-110 transition-transform">
                        <Sprout className="w-6 h-6" />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">{lang === 'hi' ? crop.name : (crop.nameEn || crop.name)}</h3>
                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className="px-3 py-1 bg-white/5 rounded-lg text-[10px] text-gray-400 font-bold uppercase tracking-wider">{lang === 'hi' ? crop.season : crop.seasonEn}</span>
                        <span className="px-3 py-1 bg-white/5 rounded-lg text-[10px] text-emerald-400/70 font-bold uppercase tracking-wider">{lang === 'hi' ? crop.duration : crop.durationEn}</span>
                      </div>
                      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed italic">
                        {lang === 'hi' ? crop.hindiGuide : crop.englishGuide}
                      </p>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {state === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-3xl font-display font-bold text-white uppercase tracking-tight flex items-center gap-3">
                    <Tractor className="w-8 h-8 text-emerald-400" /> {t.dashboardTitle}
                  </h2>
                  <button 
                    onClick={reset} 
                    className="px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-emerald-400 font-bold border border-emerald-500/20 flex items-center gap-2 hover:scale-105 transition-all"
                  >
                    <ArrowLeft className="w-4 h-4" /> {t.backBtn}
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {savedCrops.length > 0 ? (
                    savedCrops.map((item) => (
                      <div key={item.id} className="bg-white/5 rounded-3xl border border-white/10 p-8 space-y-6 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button 
                            onClick={() => {
                              const updated = savedCrops.filter(c => c.id !== item.id);
                              localStorage.setItem('my_crops', JSON.stringify(updated));
                              setSavedCrops(updated);
                            }}
                            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg"
                           >
                            <AlertTriangle className="w-4 h-4" />
                           </button>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-emerald-500 text-xs font-bold uppercase tracking-widest mb-2">
                             <MapPin className="w-3 h-3" /> {item.district}
                          </div>
                          <h3 className="text-2xl font-bold text-white mb-1">{item.crop}</h3>
                          <p className="text-gray-500 text-sm">{item.acres} Acres Farm • Added on {item.date}</p>
                        </div>

                        <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 space-y-3">
                           <div className="flex items-center gap-3">
                              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                              <p className="text-emerald-400 font-bold text-sm uppercase tracking-wide">Status: {item.status}</p>
                           </div>
                           <p className="text-emerald-300/70 text-xs font-medium leading-relaxed">
                             Expert Alert (अलर्ट): फसल के विकास के लिए अभी समय पर सिंचाई जरूरी है। अगले हफ्ते खाद का दूसरा डोज तैयार रखें।
                           </p>
                        </div>

                        <button 
                          onClick={() => handleSelectCrop(item.crop)}
                          className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-gray-400 text-xs font-bold uppercase tracking-widest transition-all"
                        >
                          View Cultivation Guide
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="md:col-span-2 py-20 text-center space-y-6 bg-white/[0.02] rounded-[3rem] border border-dashed border-white/10">
                      <ClipboardList className="w-16 h-16 text-gray-600 mx-auto opacity-50" />
                      <div>
                         <h3 className="text-xl font-bold text-gray-400">{lang === 'hi' ? "कोई फसल ट्रैक नहीं की गई है।" : "No active crops tracked."}</h3>
                         <p className="text-gray-500 text-sm mt-1">{lang === 'hi' ? "अपना विश्लेषण शुरू करें और अपनी फसल को सहेजें।" : "Start an analysis and save a crop to see your personalized schedule here."}</p>
                      </div>
                      <button onClick={reset} className="px-8 py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-xl shadow-emerald-900/20">
                        {t.analyzeBtn}
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {state === 'input' && (
              <motion.div 
                key="input"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-white/[0.03] backdrop-blur-xl rounded-[2.5rem] border border-white/10 p-8 md:p-12 shadow-2xl overflow-hidden"
              >
                <div className="grid md:grid-cols-2 gap-12">
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-4xl font-display font-medium text-white leading-tight mb-4 text-balance">
                        Grow Smarter in <span className="text-emerald-400">Jharkhand</span>
                      </h2>
                      <p className="text-gray-400 text-lg leading-relaxed">
                        Expert guided results for every district. Get exact crop protocols, costs, and profit analysis.
                      </p>
                    </div>

                    <div className="space-y-6">
                      <div className="relative group/search">
                        <div className="flex items-center gap-2 mb-2">
                          <label className="text-sm font-semibold uppercase tracking-widest text-emerald-500/70 ml-1">
                            {lang === 'hi' ? "फसल खोजें" : "Search Crop Model"}
                          </label>
                        </div>
                        <div className="relative">
                          <Layers className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within/search:text-emerald-500 transition-colors" />
                          <input 
                            type="text"
                            placeholder={t.searchPlaceholder}
                            className="w-full pl-12 pr-6 py-4 bg-white/10 border border-white/10 rounded-2xl focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-white placeholder:text-gray-600 transition-all"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const val = (e.target as HTMLInputElement).value.toLowerCase();
                                const found = Object.keys(CROP_PROTOCOLS).find(k => k.toLowerCase().includes(val));
                                if (found) handleSelectCrop(found);
                              }
                            }}
                          />
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 px-2 py-1 bg-white/5 border border-white/10 rounded-lg text-[10px] text-gray-500 font-bold uppercase tracking-widest hidden sm:block">Press Enter</div>
                        </div>
                      </div>

                      <div className="h-px bg-white/5 my-2" />

                      <div className="space-y-2">
                        <label className="text-sm font-semibold uppercase tracking-widest text-emerald-500/70 ml-1">{t.selectDistrict}</label>
                        <div className="relative group">
                          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-emerald-500 transition-colors" />
                          <select 
                            value={district}
                            onChange={(e) => setDistrict(e.target.value)}
                            className="w-full pl-12 pr-6 py-4 bg-white/10 border border-white/10 rounded-2xl focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 appearance-none text-white text-lg transition-all cursor-pointer hover:bg-white/20"
                          >
                            {Object.keys(JHARKHAND_DISTRICTS).sort().map(d => (
                              <option key={d} value={d} className="bg-[#1a1c20]">{d}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-semibold uppercase tracking-widest text-emerald-500/70 ml-1">
                          {lang === 'hi' ? "वर्तमान महीना (Current Month)" : "Current Month"}
                        </label>
                        <div className="relative group">
                          <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-emerald-500 transition-colors" />
                          <select 
                            value={month}
                            onChange={(e) => setMonth(e.target.value)}
                            className="w-full pl-12 pr-6 py-4 bg-white/10 border border-white/10 rounded-2xl focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 appearance-none text-white text-lg transition-all cursor-pointer hover:bg-white/20"
                          >
                            {MONTHS.map(m => (
                              <option key={m} value={m} className="bg-[#1a1c20]">{m}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-semibold uppercase tracking-widest text-emerald-500/70 ml-1">{t.selectAcre}</label>
                        <div className="relative group">
                          <Layers className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-emerald-500 transition-colors" />
                          <input 
                            type="number"
                            min="0.1"
                            step="0.1"
                            value={acres}
                            onChange={(e) => setAcres(parseFloat(e.target.value) || 1)}
                            className="w-full pl-12 pr-6 py-4 bg-white/10 border border-white/10 rounded-2xl focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-white text-lg transition-all"
                          />
                        </div>
                      </div>

                      <button 
                        onClick={handleStartAnalysis}
                        disabled={loading}
                        className="w-full py-5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 active:scale-[0.98] disabled:opacity-50 text-white font-bold text-lg rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-emerald-900/40 transition-all group mt-4 overflow-hidden relative"
                      >
                        {loading ? (
                          <RefreshCw className="w-6 h-6 animate-spin text-white/80" />
                        ) : (
                          <>
                            <span>{t.startAnalysis}</span>
                            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                          </>
                        )}
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 opacity-0 group-hover:opacity-100" />
                      </button>
                    </div>
                  </div>

                  <div className="relative">
                    <div className="bg-emerald-600/10 border border-emerald-500/20 rounded-[2rem] p-6 mb-8 flex items-center justify-between group cursor-pointer hover:bg-emerald-600/20 transition-all" onClick={() => setState('community')}>
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-emerald-500/20 rounded-xl">
                          <UsersIcon className="w-6 h-6 text-emerald-400" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white mb-0.5">{lang === 'hi' ? "किसान समुदाय (Farmer Community)" : "Farmer Community"}</h4>
                          <p className="text-xs text-emerald-500/70">{lang === 'hi' ? "दूसरे किसानों से चर्चा करें और सीखें" : "Connect & learn from fellow farmers"}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-emerald-500 group-hover:translate-x-1 transition-transform" />
                    </div>

                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-emerald-500/10 rounded-lg">
                        <Layers className="w-5 h-5 text-emerald-400" />
                      </div>
                      <h3 className="text-xl font-bold text-white uppercase tracking-tight">
                        {lang === 'hi' ? "सीधी फसल जानकारी" : "Direct Crop Info"}
                      </h3>
                    </div>

                    <div className="relative mb-6">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input 
                        type="text"
                        placeholder={lang === 'hi' ? "फसल खोजें (जैसे: धान, मक्का...)" : "Search crop (e.g. Paddy, Wheat...)"}
                        value={cropSearchQuery}
                        onChange={(e) => setCropSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-1 focus:ring-emerald-500 text-sm text-white placeholder:text-gray-600 transition-all"
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                      {Object.entries(CROP_PROTOCOLS)
                        .filter(([key, crop]) => {
                          const query = cropSearchQuery.toLowerCase();
                          return key.toLowerCase().includes(query) || 
                                 (crop.nameEn && crop.nameEn.toLowerCase().includes(query)) ||
                                 crop.name.toLowerCase().includes(query);
                        })
                        .map(([key, crop]) => (
                        <button 
                          key={key}
                          onClick={() => {
                            setSelectedCrop(crop);
                            setState('detailed_guide');
                          }}
                          className="p-5 bg-white/5 border border-white/10 rounded-2xl text-left hover:bg-emerald-600/10 hover:border-emerald-500/30 transition-all group"
                        >
                          <Sprout className="w-5 h-5 text-emerald-500 mb-3 group-hover:scale-110 transition-transform" />
                          <p className="text-white font-bold text-sm mb-1">{lang === 'hi' ? crop.name : (crop.nameEn || crop.name)}</p>
                          <div className="flex gap-2">
                             <span className="text-emerald-500/70 text-[8px] font-bold uppercase tracking-widest bg-emerald-500/5 px-1.5 py-0.5 rounded">{lang === 'hi' ? crop.season : crop.seasonEn}</span>
                             <span className="text-emerald-500/70 text-[8px] font-bold uppercase tracking-widest bg-emerald-500/5 px-1.5 py-0.5 rounded">{lang === 'hi' ? crop.duration : crop.durationEn}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                    <p className="mt-6 text-xs text-gray-500 text-center italic">
                      {lang === 'hi' ? "बिना जिला चुने किसी भी फसल की तकनीक देखें" : "View crop protocols directly without district selection"}
                    </p>
                  </div>
                </div>
                {error && (
                  <p className="mt-8 text-center text-red-500 flex items-center justify-center gap-2 bg-red-500/10 py-3 px-6 rounded-xl border border-red-500/20">
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                    <span className="font-medium">{error}</span>
                  </p>
                )}
              </motion.div>
            )}

            {state === 'recommendations' && selectedDistrictData && (
              <motion.div 
                key="recommendations"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-display font-medium text-white mb-2">{selectedDistrictData.name} Analysis</h2>
                    <p className="text-emerald-500/70 font-display uppercase tracking-widest text-sm">
                      {typeof t.analysisSubtitle === 'function' ? t.analysisSubtitle(selectedDistrictData.name, month) : `${selectedDistrictData.name} - ${month}`}
                    </p>
                  </div>
                  <button 
                    onClick={reset} 
                    className="px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-emerald-400 font-bold border border-emerald-500/20 flex items-center gap-2 hover:scale-105 transition-all"
                  >
                    <ArrowLeft className="w-4 h-4" /> {t.backBtn}
                  </button>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  {/* Climate Info Cards */}
                  <div className="bg-white/[0.03] backdrop-blur-md rounded-3xl border border-white/10 p-6 flex flex-col gap-4 hover:border-white/20 transition-all">
                    <div className="p-3 bg-blue-500/10 rounded-2xl w-fit"><Droplet className="w-6 h-6 text-blue-400" /></div>
                    <div>
                      <p className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-1">Soil Type (मिट्टी)</p>
                      <h4 className="text-xl font-bold text-white">{selectedDistrictData.soil}</h4>
                    </div>
                  </div>
                  <div className="bg-white/[0.03] backdrop-blur-md rounded-3xl border border-white/10 p-6 flex flex-col gap-4 hover:border-white/20 transition-all">
                    <div className="p-3 bg-amber-500/10 rounded-2xl w-fit"><Sun className="w-6 h-6 text-amber-400" /></div>
                    <div>
                      <p className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-1">Rainfall Pattern</p>
                      <h4 className="text-xl font-bold text-white">{selectedDistrictData.rainfall}</h4>
                    </div>
                  </div>
                  <div className="bg-white/[0.03] backdrop-blur-md rounded-3xl border border-white/10 p-6 flex flex-col gap-4 hover:border-white/20 transition-all">
                    <div className="p-3 bg-emerald-500/10 rounded-2xl w-fit"><Wind className="w-6 h-6 text-emerald-400" /></div>
                    <div>
                      <p className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-1">Climate Condition</p>
                      <h4 className="text-xl font-bold text-white">{selectedDistrictData.climate}</h4>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="bg-white/[0.03] backdrop-blur-md rounded-3xl border border-white/10 p-8">
                    <div className="flex items-center gap-3 mb-8">
                      <Layers className="w-6 h-6 text-emerald-400" />
                      <h3 className="text-2xl font-display font-bold">Top Crops for {month}</h3>
                    </div>
                    <div className="space-y-4">
                      {selectedDistrictData.majorCrops.map((crop, idx) => (
                        <button 
                          key={idx}
                          onClick={() => handleSelectCrop(crop)}
                          className="w-full group bg-white/5 hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 p-5 rounded-2xl flex items-center justify-between transition-all"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400 font-bold">
                              {idx + 1}
                            </div>
                            <span className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors uppercase">{crop}</span>
                          </div>
                          <ChevronRight className="w-6 h-6 text-white/20 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-white/[0.03] backdrop-blur-md rounded-3xl border border-white/10 p-8">
                      <div className="flex items-center gap-3 mb-6">
                        <CircleDollarSign className="w-6 h-6 text-emerald-400" />
                        <h3 className="text-2xl font-display font-bold">Mandi Bhav (मंडी भाव)</h3>
                      </div>
                      <div className="space-y-6">
                        {selectedDistrictData.mandis.map((mandi, mIdx) => (
                          <div key={mIdx} className="bg-white/5 rounded-2xl p-5 border border-white/5 space-y-3">
                            <h4 className="text-emerald-400 font-bold flex items-center gap-2">
                              <MapPin className="w-4 h-4" /> {mandi.name}
                            </h4>
                            <div className="grid grid-cols-1 gap-2">
                              {mandi.majorCrops.map((c, cIdx) => (
                                <div key={cIdx} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                                  <span className="text-gray-300 text-sm font-medium">{c.crop}</span>
                                  <span className="text-white font-bold">{c.priceRange}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-emerald-500/10 backdrop-blur-md rounded-3xl border border-emerald-500/20 p-8 relative overflow-hidden">
                      <TrendingUp className="absolute top-1/2 right-4 -translate-y-1/2 w-48 h-48 opacity-5 text-white pointer-events-none" />
                      <div className="flex items-center gap-3 mb-6 relative z-10">
                        <CircleDollarSign className="w-6 h-6 text-emerald-400" />
                        <h3 className="text-2xl font-display font-bold">Most Profitable Pick</h3>
                      </div>
                      <div className="relative z-10">
                        <p className="text-gray-300 text-lg mb-2 leading-relaxed">For {selectedDistrictData.name}, <strong>{selectedDistrictData.topProfitable}</strong> is identified as the high-yield choice.</p>
                        <p className="text-emerald-300 font-bold HindiContent text-xl border-t border-emerald-500/20 pt-4 mt-4">
                          {selectedDistrictData.topProfitable} की खेती आपके क्षेत्र के लिए सबसे अधिक मुनाफा देने वाली साबित हो सकती है।
                        </p>
                      </div>
                    </div>

                    <div className="bg-white/[0.03] backdrop-blur-md rounded-3xl border border-white/10 p-8">
                      <div className="flex items-center gap-3 mb-4">
                        <Info className="w-5 h-5 text-emerald-400" />
                        <h3 className="text-xl font-display font-bold">Protocol Insights</h3>
                      </div>
                      <p className="text-gray-400 leading-relaxed mb-4 text-sm">
                        Select a crop to see seed requirements, fertilizer schedules, production cost, and Hindi expert cultivation guide.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {['Local Expertise', 'Economic Forecast', 'Scientific Methods'].map(tag => (
                          <span key={tag} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] text-gray-500 font-bold tracking-widest uppercase">{tag}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {state === 'detailed_guide' && selectedCrop && (
              <motion.div 
                key="detailed_guide"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-10 pb-20"
              >
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div>
                    <h2 className="text-4xl font-display font-bold text-white mb-2 leading-none uppercase tracking-tight">{selectedCrop.name}</h2>
                    <div className="flex items-center gap-4">
                      <p className="text-emerald-500/70 font-display uppercase tracking-widest text-xs flex items-center gap-2">
                        <Tractor className="w-4 h-4" /> Comprehensive Farm Guide
                      </p>
                      <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
                      <p className="text-gray-500 font-bold text-[10px] uppercase tracking-widest">Jharkhand Specific</p>
                    </div>
                  </div>
                  <div className="flex gap-4 w-full sm:w-auto">
                    <button 
                      onClick={() => {
                        // Intelligent back: if we don't have district data, we probably came from crop search
                        if (!selectedDistrictData) {
                          setState('crop_search');
                        } else {
                          setState('recommendations');
                        }
                      }} 
                      className="flex-1 sm:flex-none px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-emerald-400 font-bold border border-emerald-500/20 flex items-center gap-2 hover:scale-105 transition-all"
                    >
                      <ArrowLeft className="w-4 h-4" /> {t.backBtn}
                    </button>
                    <button onClick={reset} className="flex-1 sm:flex-none px-6 py-3 bg-emerald-500/10 hover:bg-emerald-500/30 rounded-xl text-emerald-400 font-bold transition-all border border-emerald-500/30 flex items-center gap-2">
                       <Sprout className="w-4 h-4" /> Home
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                  <div className="bg-white/[0.03] backdrop-blur-md rounded-2xl border border-white/10 p-5 group hover:border-emerald-500/30 transition-all">
                    <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-2">Recommended Variety</p>
                    <p className="text-white font-bold text-lg leading-tight">{selectedCrop.variety}</p>
                  </div>
                  <div className="bg-white/[0.03] backdrop-blur-md rounded-2xl border border-white/10 p-5 group hover:border-emerald-500/30 transition-all">
                    <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-2">Season (सीजन)</p>
                    <p className="text-white font-bold text-lg leading-tight">{selectedCrop.season}</p>
                  </div>
                  <div className="bg-white/[0.03] backdrop-blur-md rounded-2xl border border-white/10 p-5 group hover:border-emerald-500/30 transition-all">
                    <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-2">Seed Rate (बीज मात्रा)</p>
                    <p className="text-white font-bold text-lg leading-tight">{selectedCrop.seedRate}</p>
                  </div>
                  <div className="bg-white/[0.03] backdrop-blur-md rounded-2xl border border-white/10 p-5 group hover:border-emerald-500/30 transition-all">
                    <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-2">Duration (अवधि)</p>
                    <p className="text-white font-bold text-lg leading-tight">{selectedCrop.duration}</p>
                  </div>
                  
                  {selectedCrop.sowingTime && (
                    <div className="bg-white/[0.03] backdrop-blur-md rounded-2xl border border-white/10 p-5 group hover:border-emerald-500/30 transition-all">
                      <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-2">Sowing Time (बुवाई)</p>
                      <p className="text-white font-bold text-lg leading-tight">{selectedCrop.sowingTime}</p>
                    </div>
                  )}
                  {selectedCrop.harvestTime && (
                    <div className="bg-white/[0.03] backdrop-blur-md rounded-2xl border border-white/10 p-5 group hover:border-emerald-500/30 transition-all">
                      <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-2">Harvest Time (कटाई)</p>
                      <p className="text-white font-bold text-lg leading-tight">{selectedCrop.harvestTime}</p>
                    </div>
                  )}
                   {selectedCrop.waterRequirement && (
                    <div className="bg-white/[0.03] backdrop-blur-md rounded-2xl border border-white/10 p-5 group hover:border-emerald-500/30 transition-all">
                      <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-2">Water (पानी)</p>
                      <p className="text-white font-bold text-lg leading-tight">{selectedCrop.waterRequirement}</p>
                    </div>
                  )}
                   {selectedCrop.pricePerQuintal && (
                    <div className="bg-white/[0.03] backdrop-blur-md rounded-2xl border border-white/10 p-5 group hover:border-emerald-500/30 transition-all">
                      <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-2">Market Price (बाजार दर)</p>
                      <p className="text-white font-bold text-lg leading-tight">{selectedCrop.pricePerQuintal}</p>
                    </div>
                  )}
                </div>

                {/* Economic Calculator Container */}
                <div className="bg-emerald-500/5 rounded-[2.5rem] border border-emerald-500/10 p-8 lg:p-14">
                  <div className="flex flex-col lg:flex-row gap-16">
                    <div className="space-y-10 flex-1">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <Calculator className="w-8 h-8 text-emerald-400" />
                          <h3 className="text-3xl font-display font-bold text-white">{lang === 'hi' ? "निवेश कैलकुलेटर" : "Investment Calculator"}</h3>
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed">{lang === 'hi' ? "अपने खेत के क्षेत्रफल के आधार पर आवश्यक उर्वरकों और लागत की गणना करें।" : "Calculate required fertilizers and costs based on your land area."}</p>
                      </div>
                      
                      <div className="space-y-4">
                        <label className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-500/70 ml-1">Land Area (एकड़ क्षेत्र)</label>
                        <div className="grid grid-cols-4 gap-3">
                          {[1, 2, 5, 10].map(val => (
                            <button 
                              key={val}
                              onClick={() => setAcres(val)}
                              className={cn(
                                "py-4 rounded-2xl border transition-all text-sm font-bold uppercase tracking-widest",
                                acres === val 
                                  ? "bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-500/20" 
                                  : "bg-white/5 border-white/10 text-gray-500 hover:bg-white/10"
                              )}
                            >
                              {val} Acre
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="bg-black/20 rounded-[2rem] p-8 md:p-10 border border-white/5 space-y-6">
                        <div className="flex justify-between items-center text-gray-400 font-medium">
                          <span className="flex items-center gap-2 text-sm"><CircleDollarSign className="w-4 h-4" /> {t.costTitle}</span>
                          <span className="text-2xl text-white font-bold tracking-tight">
                            {selectedCrop.cost.includes(' - ') 
                              ? `₹${parseInt(selectedCrop.cost.split(' - ')[0].replace(/[^\d]/g, '')) * acres} to ₹${parseInt(selectedCrop.cost.split(' - ')[1].replace(/[^\d]/g, '')) * acres}`
                              : `₹${parseInt(selectedCrop.cost.replace(/[^\d]/g, '')) * acres}`
                            }
                          </span>
                        </div>
                        <div className="h-px bg-white/10" />
                        <div className="flex justify-between items-center">
                          <span className="text-emerald-400 font-bold uppercase tracking-widest text-xs">{t.profitTitle}</span>
                          <span className="text-4xl text-emerald-400 font-display font-bold leading-none tracking-tighter">
                            {selectedCrop.profit.includes(' - ')
                              ? `₹${parseInt(selectedCrop.profit.split(' - ')[0].replace(/[^\d]/g, '')) * acres} to ₹${parseInt(selectedCrop.profit.split(' - ')[1].replace(/[^\d]/g, '')) * acres}`
                              : `₹${parseInt(selectedCrop.profit.replace(/[^\d]/g, '')) * acres}`
                            }
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-500 text-center uppercase tracking-[0.2em] font-medium pt-4">Calculated based on Jharkhand Mandi Averages</p>
                      </div>
                    </div>

                    <div className="flex-1 space-y-10">
                       <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <ClipboardList className="w-8 h-8 text-emerald-400" />
                          <h3 className="text-3xl font-display font-bold text-white">{lang === 'hi' ? "उर्वरक अनुसूची" : "Fertilizer Schedule"}</h3>
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed">{lang === 'hi' ? `आपके ${acres} एकड़ खेत के लिए आवश्यक सटीक खुराक।` : `Exact dosages required for your ${acres} acre farm.`}</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         <div className="p-6 bg-white/5 rounded-3xl border border-white/5 group hover:border-emerald-500/30 transition-colors">
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-[0.2em] mb-2">{lang === 'hi' ? "यूरिया की आवश्यकता" : "Urea Requirement"}</p>
                            <p className="text-3xl font-bold text-white leading-none">{parseInt(selectedCrop.fertilizer.urea) * acres} <span className="text-sm font-medium text-emerald-500/80">KG</span></p>
                         </div>
                         <div className="p-6 bg-white/5 rounded-3xl border border-white/5 group hover:border-emerald-500/30 transition-colors">
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-[0.2em] mb-2">{lang === 'hi' ? "DAP की आवश्यकता" : "DAP Requirement"}</p>
                            <p className="text-3xl font-bold text-white leading-none">{parseInt(selectedCrop.fertilizer.dap) * acres} <span className="text-sm font-medium text-emerald-500/80">KG</span></p>
                         </div>
                         <div className="p-6 bg-white/5 rounded-3xl border border-white/5 group hover:border-emerald-500/30 transition-colors">
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-[0.2em] mb-2">{lang === 'hi' ? "पोटाश की आवश्यकता" : "Potash Requirement"}</p>
                            <p className="text-3xl font-bold text-white leading-none">{parseInt(selectedCrop.fertilizer.potash) * acres} <span className="text-sm font-medium text-emerald-500/80">KG</span></p>
                         </div>
                        {selectedCrop.fertilizer.organic && (
                          <div className="p-6 bg-white/5 rounded-3xl border border-white/5 group hover:border-emerald-500/30 transition-colors">
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-[0.2em] mb-2">Organic (जैविक)</p>
                            <p className="text-xs font-bold text-emerald-400 leading-tight uppercase">{selectedCrop.fertilizer.organic}</p>
                          </div>
                        )}
                        <div className="p-6 bg-emerald-500/10 rounded-3xl border border-emerald-500/10 flex flex-col justify-center gap-3">
                           <p className="text-[10px] text-emerald-500/70 uppercase font-bold tracking-[0.2em]">Irrigation (सिंचाई)</p>
                           {selectedCrop.irrigationSchedule ? (
                             <ul className="space-y-1">
                               {selectedCrop.irrigationSchedule.map((step, i) => (
                                 <li key={i} className="text-[11px] font-bold text-emerald-400 flex items-center gap-2">
                                   <div className="w-1 h-1 rounded-full bg-emerald-500" />
                                   {step}
                                 </li>
                               ))}
                             </ul>
                           ) : (
                             <p className="text-sm font-bold text-emerald-400 leading-tight uppercase tracking-wide">{selectedCrop.irrigation}</p>
                           )}
                        </div>
                      </div>

                      {selectedCrop.fertilizerSchedule && (
                        <div className="space-y-4">
                          <h4 className="text-white font-bold text-sm uppercase tracking-widest flex items-center gap-2">
                            <RefreshCw className="w-4 h-4 text-emerald-400" /> Exact Fertilizer Schedule
                          </h4>
                          <div className="space-y-2">
                            {selectedCrop.fertilizerSchedule.map((stage, i) => (
                              <div key={i} className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-start gap-4">
                                <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 text-[10px] font-bold uppercase min-w-[100px] text-center">Stage {i+1}</div>
                                <div>
                                  <p className="text-white font-bold text-sm mb-1">{stage.stage}</p>
                                  <p className="text-gray-500 text-xs">{stage.description}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="space-y-6">
                        <div className="p-6 bg-white/5 rounded-3xl border border-white/10">
                          <h4 className="text-white font-bold text-sm uppercase tracking-widest mb-4 flex items-center gap-2">
                            <Layers className="w-4 h-4 text-emerald-400" /> {lang === 'hi' ? "मिट्टी की आवश्यकता" : "Soil Requirement"}
                          </h4>
                          <p className="text-gray-400 text-sm italic leading-relaxed">{lang === 'hi' ? selectedCrop.soilRequirement : (selectedCrop.soilRequirementEn || selectedCrop.soilRequirement)}</p>
                        </div>



                        {selectedCrop.pestsAndDiseases && (
                          <div className="p-6 bg-white/5 rounded-3xl border border-white/10">
                            <h4 className="text-white font-bold text-sm uppercase tracking-widest mb-6 flex items-center gap-2">
                              <Bug className="w-4 h-4 text-emerald-400" /> {t.pestsTitle}
                            </h4>
                            <div className="space-y-6">
                              {selectedCrop.pestsAndDiseases.map((pest, i) => (
                                <div key={i} className="space-y-3 p-4 bg-red-500/5 rounded-2xl border border-red-500/10">
                                   <div className="flex items-center justify-between">
                                      <span className="text-white font-bold text-sm">{lang === 'hi' ? pest.name : (pest.nameEn || pest.name)}</span>
                                      <span className="px-2 py-1 bg-red-500/20 text-red-500 text-[8px] font-bold uppercase rounded-lg">Alert</span>
                                   </div>
                                   <div>
                                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">{t.identification}</p>
                                      <p className="text-gray-400 text-xs">{lang === 'hi' ? pest.description : (pest.descriptionEn || pest.description)}</p>
                                   </div>
                                   <div>
                                      <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-1">{t.treatment}</p>
                                      <p className="text-emerald-400/80 text-xs font-medium">{lang === 'hi' ? pest.treatment : (pest.treatmentEn || pest.treatment)}</p>
                                   </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="p-6 bg-white/5 rounded-3xl border border-white/10">
                          <h4 className="text-white font-bold text-sm uppercase tracking-widest mb-4 flex items-center gap-2">
                            <Info className="w-4 h-4 text-emerald-400" /> Optimal Nutrient Profile
                          </h4>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                              <p className="text-[9px] text-gray-500 uppercase font-bold tracking-widest mb-1">Phosphorus (P)</p>
                              <p className="text-xs text-white font-bold uppercase">{selectedCrop.nutrientProfile.phosphorus}</p>
                            </div>
                            <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                              <p className="text-[9px] text-gray-500 uppercase font-bold tracking-widest mb-1">Nitrogen (N)</p>
                              <p className="text-xs text-white font-bold uppercase">{selectedCrop.nutrientProfile.nitrogen}</p>
                            </div>
                             <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                              <p className="text-[9px] text-gray-500 uppercase font-bold tracking-widest mb-1">Potassium (K)</p>
                              <p className="text-xs text-white font-bold uppercase">{selectedCrop.nutrientProfile.potassium}</p>
                            </div>
                             <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                              <p className="text-[9px] text-gray-500 uppercase font-bold tracking-widest mb-1">Soil pH</p>
                              <p className="text-xs text-white font-bold uppercase">{selectedCrop.nutrientProfile.ph}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="p-6 bg-white/5 rounded-3xl border border-white/5 flex items-center gap-6">
                        <div className="p-4 bg-emerald-500/10 rounded-2xl text-emerald-400"><BarChart3 className="w-6 h-6" /></div>
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Estimated Yield (पैदावार)</p>
                          <p className="text-xl font-bold text-white">{selectedCrop.yield} per acre</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 rounded-[3rem] border border-white/10 p-10 md:p-16 relative overflow-hidden">
                  <div className="relative z-10 grid md:grid-cols-3 gap-16">
                    <div className="md:col-span-1 border-r border-white/10 pr-10">
                      <div className="mb-10 p-5 bg-emerald-500/10 rounded-3xl w-fit"><Sprout className="w-12 h-12 text-emerald-400" /></div>
                      <h3 className="text-4xl font-display font-bold text-white leading-tight mb-6">खेती निर्देश <span className="text-emerald-500 block text-2xl uppercase tracking-widest mt-2">Hindi Expert Guide</span></h3>
                      <p className="text-gray-400 text-sm leading-relaxed mb-6 font-medium">Step-by-step methods and local secrets for higher yield in Jharkhand soil.</p>
                      <ul className="space-y-4 text-xs font-bold uppercase tracking-widest text-emerald-400">
                        <li className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4" /> Scientific Methods</li>
                        <li className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4" /> Traditional Wisdom</li>
                        <li className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4" /> Market Ready</li>
                      </ul>
                    </div>
                    <div className="md:col-span-2">
                       <div className="HindiContent text-3xl font-display leading-[1.7] text-white bg-white/[0.03] p-10 rounded-[2.5rem] border border-white/5 shadow-inner">
                        {lang === 'hi' ? selectedCrop.hindiGuide : selectedCrop.englishGuide}
                      </div>

                      <div className="mt-8">
                        <button 
                          onClick={() => {
                            const saved = JSON.parse(localStorage.getItem('my_crops') || '[]');
                            const newItem = { 
                              id: Date.now(), 
                              crop: selectedCrop.name, 
                              district, 
                              acres, 
                              date: new Date().toLocaleDateString(),
                              status: 'Sowing Started'
                            };
                            localStorage.setItem('my_crops', JSON.stringify([...saved, newItem]));
                            alert(lang === 'hi' ? 'फसल आपके डैशबोर्ड में सहेज ली गई है!' : 'Crop saved to your farm dashboard!');
                          }}
                          className="w-full sm:w-auto px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl flex items-center justify-center gap-3 shadow-lg transition-all"
                        >
                          <CheckCircle2 className="w-5 h-5" /> {t.addDashboard}
                        </button>
                      </div>

                      <div className="mt-12 flex gap-4 items-center p-6 bg-amber-500/5 border border-amber-500/10 rounded-2xl">
                         <AlertTriangle className="w-6 h-6 text-amber-500" />
                         <p className="text-xs font-bold uppercase tracking-widest text-amber-500/70 leading-relaxed">नोट: उपरोक्त आंकड़े झारखंड के सरकारी कृषि डेटा और बाजार औसत पर आधारित हैं। जलवायु परिवर्तन के कारण वास्तविक पैदावार में बदलाव संभव है।</p>
                      </div>
                    </div>
                  </div>
                  <Sprout className="absolute -bottom-20 -right-20 w-96 h-96 text-emerald-500/5 rotate-12 pointer-events-none" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <footer className="mt-40 border-t border-white/10 pt-20 pb-12">
          <div className="grid md:grid-cols-2 gap-20 mb-20">
            <div className="space-y-10">
               <div className="flex items-center gap-4">
                <Sprout className="w-8 h-8 text-emerald-400" />
                <h4 className="text-2xl font-display font-bold">Kisan Sahayak <span className="text-emerald-500">JHARKHAND</span></h4>
              </div>
              <p className="text-gray-400 text-lg leading-relaxed max-w-md">
                An intelligent data portal bridging the gap between scientific agricultural research and ground-level farming in Central India.
              </p>
              <div className="flex gap-4">
                {['Facebook', 'Twitter', 'YouTube'].map(social => (
                  <button key={social} className="px-5 py-2 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-white hover:border-white transition-all">{social}</button>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-12 font-display text-[10px] uppercase tracking-[0.2em] font-bold">
              <div className="space-y-6">
                <p className="text-emerald-500">Districts</p>
                <ul className="space-y-3 text-gray-500">
                  <li className="hover:text-white cursor-pointer transition-colors">North Chotanagpur</li>
                  <li className="hover:text-white cursor-pointer transition-colors">South Chotanagpur</li>
                  <li className="hover:text-white cursor-pointer transition-colors">Santhal Pargana</li>
                  <li className="hover:text-white cursor-pointer transition-colors">Palamu & Kolhan</li>
                </ul>
              </div>
              <div className="space-y-6">
                <p className="text-emerald-500">Crops</p>
                <ul className="space-y-3 text-gray-500">
                  <li className="hover:text-white cursor-pointer transition-colors">Cereals</li>
                  <li className="hover:text-white cursor-pointer transition-colors">Pulses</li>
                  <li className="hover:text-white cursor-pointer transition-colors">Oilseeds</li>
                  <li className="hover:text-white cursor-pointer transition-colors">Vegetables</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 py-10 border-t border-white/5 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-600">
            <p>© 2024 Kisan Sahayak Enterprise. Powered by Local Agricultural Insight.</p>
            <div className="flex gap-8">
              <span className="hover:text-emerald-500 cursor-pointer">Privacy Policy</span>
              <span className="hover:text-emerald-500 cursor-pointer">Data Sources</span>
              <span className="hover:text-emerald-500 cursor-pointer">Contact Support</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

