
import React, { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Sun, CloudRain, Lightbulb, Settings, Calendar as CalendarIcon, Plus, Trash2, Sprout, ChevronDown, Clock, Flower2, Droplets, X, Check, AlertCircle, Timer, Leaf, Wind, CheckCircle2, Circle, ArrowRight, Thermometer, Scale, Cloud, CloudOff, Search, MoreHorizontal, Ruler, Camera, BarChart3, Calculator, Bell, ChevronRight } from 'lucide-react';
import { GrowSpace, LogEntry, DailyAdvice } from '../types';
import { getDailyGrowAdvice, STRAINS_DB, getStrainFloweringDays, calculateTentCapacity, getEnvironmentTargets, calculateVentilation } from '../services/geminiService';
import { db, auth, initAuth } from '../services/firebase';
import { ref, set, onValue } from 'firebase/database';
import { onAuthStateChanged } from 'firebase/auth';

const LAMP_MODELS = [
  'Viparspectra P600', 'Viparspectra P700', 'Viparspectra P1000', 'Viparspectra P1500', 
  'Viparspectra P2000', 'Viparspectra P2500', 'Viparspectra P4000', 'Viparspectra XS1000', 
  'Viparspectra XS1500', 'Viparspectra XS2000', 'Viparspectra XS4000', 'Viparspectra KS3000', 
  'Viparspectra KS5000', 'Mars Hydro TS 600', 'Mars Hydro TS 1000', 'Spider Farmer SF-1000', 
  'Genérica LED Full Spectrum', 'HPS / Sodio (Alta Presión)'
];

const TENT_SIZES = [
  '40x40x120 cm', '50x50x120 cm', '60x60x140 cm', '60x60x160 cm', '70x70x160 cm', 
  '80x80x160 cm', '80x80x180 cm', '90x90x180 cm', '100x100x200 cm', '120x60x150 cm', 
  '120x60x180 cm', '120x120x200 cm', '150x150x200 cm', '200x200x200 cm', '240x120x200 cm', 
  '240x240x200 cm', '300x150x200 cm', '300x300x200 cm', 'Clóset / Armario', 'Habitación entera'
];

const POT_SIZES = [0.25, 0.5, 1, 2, 3, 5, 7, 11, 15, 20, 25, 30, 40, 50];

const InputGroup = ({ label, children }: { label: string, children?: React.ReactNode }) => (
    <div className="mb-4">
        <label className="block text-[10px] font-bold text-gray-400 mb-1.5 uppercase tracking-wider ml-1">{label}</label>
        {children}
    </div>
);

const StyledSelect = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
    <div className="relative group">
        <select {...props} className="w-full bg-gray-900 border border-gray-700 hover:border-emerald-500/50 rounded-xl p-3 text-white appearance-none focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-sm shadow-sm" />
        <ChevronDown className="absolute right-3 top-3.5 text-gray-500 pointer-events-none group-hover:text-emerald-500 transition-colors" size={16} />
    </div>
);

const StyledInput = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input {...props} className="w-full bg-gray-900 border border-gray-700 hover:border-emerald-500/50 rounded-xl p-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-sm shadow-sm placeholder-gray-600" />
);

const GERMINATION_DAYS = 3;
const SEEDLING_DAYS = 14;
const DRYING_DAYS = 14;

interface Phase {
    name: string;
    days: number;
    startDay: number;
    endDay: number;
    color: string;
    bgColor: string;
    labelColor: string;
    isActive: boolean;
    isCompleted: boolean;
    startDateObj: Date;
    endDateObj: Date;
}

const GrowTracker: React.FC = () => {
  const [spaces, setSpaces] = useState<GrowSpace[]>(() => {
    const savedSpaces = localStorage.getItem('growSpaces');
    if (savedSpaces) {
        try {
            const parsed = JSON.parse(savedSpaces);
            return parsed.map((s: any) => ({
                ...s,
                startDate: s.startDate || Date.now(),
                vegDurationWeeks: s.vegDurationWeeks || 4,
                strainName: s.strainName || '',
                logs: s.logs || [],
                wateringSchedule: s.wateringSchedule || { enabled: false, frequencyDays: 2, amount: 500, unit: 'ml' },
                potSize: s.potSize || 11
            }));
        } catch (e) { console.error(e); }
    }
    return [{
      id: '1',
      name: 'Cultivo Principal',
      type: 'Indoor',
      lightModel: 'Viparspectra XS1500',
      tentSize: '80x80x180 cm',
      potSize: 11,
      stage: 'Vegetación',
      day: 1,
      startDate: Date.now(),
      vegDurationWeeks: 4,
      strainName: 'OG Kush',
      logs: [],
      wateringSchedule: { enabled: false, frequencyDays: 2, amount: 500, unit: 'ml' }
    }];
  });

  const [activeId, setActiveId] = useState<string>(() => {
      const savedSpaces = localStorage.getItem('growSpaces');
      try {
        const parsed = JSON.parse(savedSpaces || '[]');
        return parsed.length > 0 ? parsed[0].id : '1';
      } catch(e) { return '1'; }
  });

  const [advice, setAdvice] = useState<DailyAdvice | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showWaterModal, setShowWaterModal] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [showMetricsModal, setShowMetricsModal] = useState(false);
  const [showNutrientModal, setShowNutrientModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [showRemindersModal, setShowRemindersModal] = useState(false);
  
  // Strain Search State
  const [strainSearchQuery, setStrainSearchQuery] = useState('');
  const [isSearchingStrain, setIsSearchingStrain] = useState(false);

  // Water Modal State
  const [waterNote, setWaterNote] = useState('');
  const [waterPh, setWaterPh] = useState('');
  const [waterEc, setWaterEc] = useState('');

  // Firebase Auth State
  const [isCloudConnected, setIsCloudConnected] = useState(false);

  useEffect(() => {
    initAuth();
    if (!auth) {
        setIsCloudConnected(false);
        return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsCloudConnected(true);
        if (db) {
            const userRef = ref(db, `users/${user.uid}/growSpaces`);
            onValue(userRef, (snapshot) => {
                const data = snapshot.val();
                if (data) {
                    const loadedSpaces = Array.isArray(data) ? data : Object.values(data);
                    const sanitized = loadedSpaces.map((s: any) => ({
                        ...s,
                        logs: s.logs || [],
                        wateringSchedule: s.wateringSchedule || { enabled: false, frequencyDays: 2, amount: 500, unit: 'ml' }
                    }));
                    setSpaces(sanitized);
                }
            });
        }
      } else {
        setIsCloudConnected(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const activeSpace = spaces.find(s => s.id === activeId) || spaces[0];
  
  useEffect(() => {
    if (showEditModal) {
        setStrainSearchQuery(activeSpace.strainName || '');
    }
  }, [showEditModal, activeSpace.id]);

  // Environment Calculations
  const { phases, currentDay, totalDays } = (() => {
      const now = Date.now();
      const start = activeSpace.startDate;
      const diffTime = now - start;
      const cDay = diffTime < 0 ? 1 : Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;

      const vegDays = activeSpace.vegDurationWeeks * 7;
      const floweringDays = getStrainFloweringDays(activeSpace.strainName);
      
      const phaseConfigs = [
          { name: 'Germinación', days: GERMINATION_DAYS, color: 'bg-amber-400', bgColor: 'bg-amber-500/10', labelColor: 'text-amber-400' },
          { name: 'Plántula', days: SEEDLING_DAYS, color: 'bg-emerald-300', bgColor: 'bg-emerald-300/10', labelColor: 'text-emerald-300' },
          { name: 'Vegetación', days: vegDays, color: 'bg-emerald-500', bgColor: 'bg-emerald-500/10', labelColor: 'text-emerald-500' },
          { name: 'Floración', days: floweringDays, color: 'bg-purple-500', bgColor: 'bg-purple-500/10', labelColor: 'text-purple-400' },
          { name: 'Secado', days: DRYING_DAYS, color: 'bg-orange-500', bgColor: 'bg-orange-500/10', labelColor: 'text-orange-500' }
      ];

      let accumulatedDays = 0;
      const _phases: Phase[] = phaseConfigs.map(config => {
          const startDay = accumulatedDays + 1;
          const endDay = accumulatedDays + config.days;
          
          const startDateObj = new Date(activeSpace.startDate + (accumulatedDays * 24 * 60 * 60 * 1000));
          const endDateObj = new Date(activeSpace.startDate + (endDay * 24 * 60 * 60 * 1000));

          accumulatedDays += config.days;

          return {
              ...config,
              startDay,
              endDay,
              isActive: cDay >= startDay && cDay <= endDay,
              isCompleted: cDay > endDay,
              startDateObj,
              endDateObj
          };
      });

      return { phases: _phases, currentDay: cDay, totalDays: accumulatedDays };
  })();

  const currentPhase = phases.find(p => p.isActive) || (currentDay > totalDays ? phases[phases.length - 1] : phases[0]);
  const climateTargets = getEnvironmentTargets(currentPhase.name);
  const ventilation = useMemo(() => calculateVentilation(activeSpace.tentSize || '80x80x160 cm'), [activeSpace.tentSize]);
  
  const filteredStrains = useMemo(() => {
    const q = strainSearchQuery.toLowerCase();
    return STRAINS_DB.filter(s => 
        s.name.toLowerCase().includes(q) || 
        (s.seedBank && s.seedBank.toLowerCase().includes(q))
    ).slice(0, 50);
  }, [strainSearchQuery]);

  useEffect(() => {
    localStorage.setItem('growSpaces', JSON.stringify(spaces));
    if (auth && auth.currentUser && db && isCloudConnected) {
        set(ref(db, `users/${auth.currentUser.uid}/growSpaces`), spaces)
            .catch(err => console.warn("Sync warning:", err.message));
    }
  }, [spaces, isCloudConnected]);

  const handleAddSpace = () => {
    const newId = Date.now().toString();
    const newSpace: GrowSpace = {
        id: newId,
        name: `Cultivo ${spaces.length + 1}`,
        type: 'Indoor',
        lightModel: 'Genérica LED Full Spectrum',
        tentSize: '80x80x160 cm',
        potSize: 0.5,
        stage: 'Germinación',
        day: 1,
        startDate: Date.now(),
        vegDurationWeeks: 4,
        strainName: '',
        logs: [],
        wateringSchedule: { enabled: false, frequencyDays: 2, amount: 50, unit: 'ml' }
    };
    setSpaces([...spaces, newSpace]);
    setActiveId(newId);
    setShowEditModal(true);
  };

  const handleDeleteSpace = () => {
    if (spaces.length <= 1) return;
    setShowConfirmDelete(true);
  };

  const confirmDeleteSpace = () => {
    const newSpaces = spaces.filter(s => s.id !== activeId);
    setSpaces(newSpaces);
    setActiveId(newSpaces[0].id);
    setShowEditModal(false);
    setShowConfirmDelete(false);
  };

  const updateActiveSpace = (updates: Partial<GrowSpace>) => {
    setSpaces(prev => prev.map(s => s.id === activeId ? { ...s, ...updates } : s));
  };

  const updateWateringSchedule = (updates: Partial<typeof activeSpace.wateringSchedule>) => {
      const currentSchedule = activeSpace.wateringSchedule || { enabled: false, frequencyDays: 2, amount: 500, unit: 'ml' };
      updateActiveSpace({
          wateringSchedule: { ...currentSchedule, ...updates } as any
      });
  };

  const addLog = (type: LogEntry['type'], details?: string, ph?: number, ec?: number) => {
      const newLog: LogEntry = {
          id: Date.now().toString(),
          date: Date.now(),
          type,
          details,
          ph,
          ec
      };
      const updatedLogs = [newLog, ...(activeSpace.logs || [])];
      updateActiveSpace({ logs: updatedLogs });
  };

  const handleWatering = (withNutrients: boolean) => {
      const phVal = waterPh ? parseFloat(waterPh) : undefined;
      const ecVal = waterEc ? parseFloat(waterEc) : undefined;
      addLog(withNutrients ? 'Nutrientes' : 'Riego', waterNote, phVal, ecVal);
      setWaterNote(''); setWaterPh(''); setWaterEc('');
      setShowWaterModal(false);
  };

  const getWateringStatus = () => {
      if (!activeSpace.logs) return { text: 'Nunca', subtext: 'Historial vacío' };
      const lastLog = activeSpace.logs.find(l => l.type === 'Riego' || l.type === 'Nutrientes');
      
      if (!lastLog) {
          if (activeSpace.wateringSchedule?.enabled) return { text: 'Pendiente', subtext: '¡Riega hoy!', urgent: true };
          return { text: 'Nunca', subtext: 'Sin registros' };
      }

      const diffMs = Date.now() - lastLog.date;
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      
      if (activeSpace.wateringSchedule?.enabled) {
          const freq = activeSpace.wateringSchedule.frequencyDays;
          const daysUntil = freq - diffDays;
          if (daysUntil <= 0) return { text: '¡Ahora!', subtext: `Retraso: ${Math.abs(daysUntil)}d`, urgent: true };
          if (daysUntil === 1) return { text: 'Mañana', subtext: `${activeSpace.wateringSchedule.amount}${activeSpace.wateringSchedule.unit}`, urgent: false };
          return { text: `En ${daysUntil} días`, subtext: `${activeSpace.wateringSchedule.amount}${activeSpace.wateringSchedule.unit}`, urgent: false };
      }

      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      if (diffHours < 24) return { text: 'Hoy', subtext: 'Registrado', urgent: false };
      if (diffHours < 48) return { text: 'Ayer', subtext: 'Registrado', urgent: false };
      return { text: `Hace ${diffDays} días`, subtext: 'Último riego', urgent: false };
  };

  const wateringStatus = getWateringStatus();

  const fetchAdvice = async () => {
    if (!activeSpace) return;
    const today = new Date().toDateString();
    if (activeSpace.lastAdvice) {
        const cacheDate = new Date(activeSpace.lastAdvice.date).toDateString();
        if (today === cacheDate) {
            setAdvice(activeSpace.lastAdvice.data);
            return;
        }
    }
    const result = await getDailyGrowAdvice(currentPhase.name, currentDay, activeSpace.lightModel || '', activeSpace.type === 'Indoor', activeSpace.tentSize, activeSpace.potSize);
    setAdvice(result);
    updateActiveSpace({ lastAdvice: { date: Date.now(), data: result } });
  };

  useEffect(() => {
    fetchAdvice();
  }, [activeId, currentPhase.name, currentDay, activeSpace.type, activeSpace.lightModel, activeSpace.tentSize, activeSpace.potSize]); 

  const formatDate = (date: Date) => date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  const progressPercent = Math.min(100, Math.max(0, (currentDay / totalDays) * 100));

  const calculateModalWatering = () => {
      const potL = activeSpace.potSize || 11;
      const potMl = potL * 1000;
      let pct = 0.15;
      let freqText = "2-3 días";
      
      if (currentPhase.name === 'Germinación') return { amount: "Spray", freq: "Diario", note: "Mantener humedad alta." };
      if (currentPhase.name === 'Plántula') { pct = 0.08; freqText = "2-4 días"; } 
      else if (currentPhase.name === 'Floración') { pct = 0.20; freqText = "2-3 días"; }

      const calcAmount = Math.round(potMl * pct);
      return { 
          amount: `${calcAmount} ml`, 
          freq: freqText,
          note: `Base: Maceta ${potL}L (${Math.round(pct*100)}% vol)`
      };
  };
  const waterCalc = calculateModalWatering();

  const MetricChart = ({ data, dataKey, color, unit }: { data: any[], dataKey: string, color: string, unit: string }) => (
    <div className="h-48 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
                <defs>
                    <linearGradient id={`color${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={color} stopOpacity={0}/>
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis 
                    dataKey="date" 
                    hide 
                />
                <YAxis 
                    stroke="#9CA3AF" 
                    fontSize={10} 
                    tickFormatter={(val) => `${val}${unit}`}
                    domain={['auto', 'auto']}
                    axisLine={false}
                    tickLine={false}
                />
                <Tooltip 
                    contentStyle={{ backgroundColor: '#111827', border: 'none', borderRadius: '8px', fontSize: '12px' }}
                    itemStyle={{ color: color }}
                    labelStyle={{ display: 'none' }}
                />
                <Area type="monotone" dataKey={dataKey} stroke={color} fillOpacity={1} fill={`url(#color${dataKey})`} strokeWidth={2} />
            </AreaChart>
        </ResponsiveContainer>
    </div>
  );

  const EnvironmentCard = ({ label, value, sub, icon: Icon, colorClass, onClick }: any) => (
      <div 
        onClick={onClick}
        className="bg-gray-800/80 backdrop-blur-sm border border-white/5 rounded-2xl p-3 flex flex-col justify-between h-24 relative overflow-hidden group hover:bg-gray-800 transition-colors cursor-pointer"
      >
          <div className={`absolute -right-4 -top-4 opacity-10 p-2 rounded-full ${colorClass.replace('text-', 'bg-')}`}>
             <Icon size={64} />
          </div>
          <div className="flex items-center gap-1.5 text-gray-400 mb-1 z-10">
              <Icon size={14} className={colorClass} />
              <span className="text-[10px] font-bold uppercase tracking-wide">{label}</span>
          </div>
          <div className="z-10">
              <span className="block text-xl font-bold text-white tracking-tight">{value}</span>
              <span className="text-[10px] text-gray-500 font-medium">{sub}</span>
          </div>
      </div>
  );

  return (
    <div className="flex flex-col min-h-full relative pb-28 sm:pb-32 pb-safe-bottom">
      
      {/* 1. Header & Space Selector */}
      <div className="bg-gray-950/80 backdrop-blur-xl border-b border-white/5 pt-safe-top pt-2 pb-3 px-4 sticky top-0 z-30 shadow-lg flex justify-between items-center">
        <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar mask-gradient-r">
            {spaces.map(space => (
                <div key={space.id} className="relative group">
                    <button
                        onClick={() => { setActiveId(space.id); setShowEditModal(false); }}
                        className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wide whitespace-nowrap transition-all duration-300 ${
                            activeId === space.id 
                                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 ring-1 ring-emerald-400/50 pr-8' 
                                : 'bg-gray-800 text-gray-400 hover:text-gray-200 border border-white/5'
                        }`}
                    >
                        <Sprout size={12} className={activeId === space.id ? 'fill-current' : ''} />
                        <span>{space.name}</span>
                    </button>
                    {activeId === space.id && spaces.length > 1 && (
                        <button 
                            onClick={(e) => { e.stopPropagation(); handleDeleteSpace(); }}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors"
                        >
                            <Trash2 size={12} />
                        </button>
                    )}
                </div>
            ))}
            <button onClick={handleAddSpace} className="w-8 h-8 rounded-full bg-gray-800 border border-white/10 flex items-center justify-center text-emerald-500 hover:bg-gray-700 transition-colors flex-shrink-0">
                <Plus size={14} />
            </button>
        </div>
        <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isCloudConnected ? 'bg-emerald-500' : 'bg-gray-600'}`}></div>
            <button 
                onClick={() => setShowEditModal(true)}
                className="p-2 bg-gray-800 border border-white/5 rounded-full text-gray-400 hover:text-white transition-colors"
            >
                <Settings size={18} />
            </button>
        </div>
      </div>

      <div className="p-4 max-w-2xl mx-auto w-full flex-1 space-y-6">
        
        {/* 2. Hero Dashboard Card */}
        <div className="bg-gray-800/90 backdrop-blur-xl rounded-3xl p-6 border border-white/5 shadow-2xl relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-64 h-64 ${currentPhase.bgColor} blur-[80px] rounded-full -mr-16 -mt-16 transition-colors duration-700`}></div>
            
            <div className="relative z-10 flex flex-col items-center text-center">
                <div className={`mb-3 px-3 py-1 rounded-full border ${currentPhase.color.replace('bg-', 'border-').replace('500', '500/30').replace('400', '400/30')} ${currentPhase.bgColor} backdrop-blur-md`}>
                    <span className={`text-xs font-black uppercase tracking-widest ${currentPhase.labelColor}`}>
                        {currentPhase.name}
                    </span>
                </div>
                
                <h1 className="text-6xl font-black text-white tracking-tighter mb-1 drop-shadow-lg font-mono">
                    DÍA {currentDay}
                </h1>
                
                <div className="flex items-center gap-2 text-emerald-400/80 font-medium text-sm mb-6">
                     <Leaf size={14} className="fill-current" />
                     <span>{activeSpace.strainName || 'Cepa Sin Nombre'}</span>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-1.5 bg-gray-900 rounded-full overflow-hidden relative">
                    <div 
                        className={`h-full ${currentPhase.color} shadow-[0_0_10px_currentColor] transition-all duration-1000 ease-out relative`} 
                        style={{ width: `${progressPercent}%` }}
                    >
                         <div className="absolute right-0 top-0 bottom-0 w-1 bg-white animate-pulse"></div>
                    </div>
                </div>
                <div className="flex justify-between w-full mt-2 text-[10px] text-gray-500 font-mono uppercase tracking-wider">
                    <span>Inicio: {formatDate(new Date(activeSpace.startDate))}</span>
                    <span>Cosecha Est: {formatDate(phases[phases.length - 1].endDateObj)}</span>
                </div>
            </div>
        </div>

        {/* 3. Advice Notification */}
        {advice && (
            <div className="bg-gray-800 border-l-4 border-l-emerald-500 rounded-r-xl p-4 shadow-lg flex gap-4 items-start animate-fade-in border border-white/5">
                 <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-400 mt-0.5">
                     <Lightbulb size={20} />
                 </div>
                 <div className="flex-1">
                     <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Consejo del Día</h3>
                     <p className="text-sm text-gray-100 leading-relaxed font-medium">"{advice.advice}"</p>
                     <div className="flex gap-4 mt-3">
                         {advice.transplantAlert && (
                             <span className="flex items-center gap-1.5 text-xs font-bold text-orange-400 bg-orange-500/10 px-2 py-1 rounded-md border border-orange-500/20">
                                 <AlertCircle size={12} /> {advice.transplantAlert}
                             </span>
                         )}
                         <span className="text-xs text-gray-500 flex items-center gap-1">
                             <Sun size={12} /> {advice.dimmer}
                         </span>
                         <span className="text-xs text-gray-500 flex items-center gap-1">
                             <ArrowRight size={12} /> {advice.lightDistance}
                         </span>
                     </div>
                 </div>
            </div>
        )}

        {/* 4. Environment Grid */}
        {activeSpace.type === 'Indoor' && (
            <div className="grid grid-cols-2 gap-3">
                <EnvironmentCard 
                    label="Temp" 
                    value={climateTargets.tempDay} 
                    sub={`Noche: ${climateTargets.tempNight}`} 
                    icon={Thermometer} 
                    colorClass="text-orange-400" 
                    onClick={() => setShowMetricsModal(true)}
                />
                <EnvironmentCard 
                    label="Humedad" 
                    value={climateTargets.humidity} 
                    sub={`VPD: ${climateTargets.vpd}`} 
                    icon={Droplets} 
                    colorClass="text-blue-400" 
                    onClick={() => setShowMetricsModal(true)}
                />
                <div className="col-span-2 bg-gradient-to-r from-purple-500/10 to-emerald-500/10 border border-white/10 rounded-3xl p-5 flex items-center justify-between group hover:from-purple-500/20 hover:to-emerald-500/20 transition-all cursor-pointer shadow-xl" onClick={() => setShowEditModal(true)}>
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gray-900 flex items-center justify-center text-purple-400 shadow-inner">
                            <Ruler size={28} strokeWidth={2.5} />
                        </div>
                        <div>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Altura de Lámpara</span>
                            <span className="text-2xl font-black text-white tracking-tight">{climateTargets.lightDistance || "40 cm"}</span>
                            <span className="text-[10px] text-purple-400 font-bold block mt-0.5 uppercase">Recomendado para {currentPhase.name}</span>
                        </div>
                    </div>
                    <div className="bg-gray-900/50 p-2 rounded-xl text-gray-500 group-hover:text-white transition-colors">
                        <ChevronRight size={20} />
                    </div>
                </div>
                <EnvironmentCard 
                    label="Luz" 
                    value={climateTargets.lightSchedule || "18/6"} 
                    sub="Horas (ON/OFF)" 
                    icon={Sun} 
                    colorClass="text-yellow-400" 
                    onClick={() => setShowMetricsModal(true)}
                />
                <EnvironmentCard 
                    label="Ventilación" 
                    value={ventilation} 
                    sub="Extracción min." 
                    icon={Wind} 
                    colorClass="text-cyan-400" 
                    onClick={() => setShowMetricsModal(true)}
                />
            </div>
        )}

        {/* 5. Main Actions */}
        <div className="grid grid-cols-2 gap-4">
            <button 
                onClick={() => setShowWaterModal(true)}
                className={`p-5 rounded-3xl border flex flex-col justify-between h-36 relative overflow-hidden transition-all duration-300 active:scale-95 group ${
                    wateringStatus.urgent 
                    ? 'bg-cyan-500/10 border-cyan-500/40 hover:bg-cyan-500/20' 
                    : 'bg-gray-800 border-white/5 hover:bg-gray-700'
                }`}
            >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2 transition-colors ${wateringStatus.urgent ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/40' : 'bg-gray-900 text-cyan-400'}`}>
                    <CloudRain size={24} strokeWidth={2.5} />
                </div>
                <div>
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider block mb-1">Riego</span>
                    <span className={`text-lg font-bold ${wateringStatus.urgent ? 'text-cyan-300' : 'text-white'}`}>{wateringStatus.text}</span>
                    <span className="text-xs text-gray-500 font-medium block">{wateringStatus.subtext}</span>
                </div>
                {wateringStatus.urgent && <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-cyan-400 animate-ping"></div>}
            </button>

            <button 
                onClick={() => setShowCalendarModal(true)}
                className="bg-gray-800 border border-white/5 p-5 rounded-3xl flex flex-col justify-between h-36 hover:bg-gray-700 transition-all duration-300 active:scale-95 group"
            >
                <div className="w-12 h-12 rounded-2xl bg-gray-900 text-emerald-400 flex items-center justify-center mb-2 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                    <CalendarIcon size={24} strokeWidth={2.5} />
                </div>
                <div>
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider block mb-1">Cronograma</span>
                    <span className="text-lg font-bold text-white">Fase {currentPhase.name}</span>
                    <span className="text-xs text-gray-500 font-medium block">Ver historial</span>
                </div>
            </button>

            <button 
                onClick={() => setShowNutrientModal(true)}
                className="bg-gray-800 border border-white/5 p-5 rounded-3xl flex flex-col justify-between h-36 hover:bg-gray-700 transition-all duration-300 active:scale-95 group"
            >
                <div className="w-12 h-12 rounded-2xl bg-gray-900 text-purple-400 flex items-center justify-center mb-2 group-hover:bg-purple-500 group-hover:text-white transition-all">
                    <Calculator size={24} strokeWidth={2.5} />
                </div>
                <div>
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider block mb-1">Nutrientes</span>
                    <span className="text-lg font-bold text-white">Calculadora</span>
                    <span className="text-xs text-gray-500 font-medium block">Dosis exactas</span>
                </div>
            </button>

            <button 
                onClick={() => setShowRemindersModal(true)}
                className="bg-gray-800 border border-white/5 p-5 rounded-3xl flex flex-col justify-between h-36 hover:bg-gray-700 transition-all duration-300 active:scale-95 group"
            >
                <div className="w-12 h-12 rounded-2xl bg-gray-900 text-orange-400 flex items-center justify-center mb-2 group-hover:bg-orange-500 group-hover:text-white transition-all">
                    <Bell size={24} strokeWidth={2.5} />
                </div>
                <div>
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider block mb-1">Alertas</span>
                    <span className="text-lg font-bold text-white">Recordatorios</span>
                    <span className="text-xs text-gray-500 font-medium block">Próximas tareas</span>
                </div>
            </button>
        </div>
      </div>

      {/* --- MODALS --- */}
      {/* (Modal implementations reuse similar bg-gray-900 classes which map to the new lighter dark theme) */}
      
      {showEditModal && (
        <div className="fixed inset-0 z-[60] bg-gray-950/90 backdrop-blur-md flex justify-center items-end sm:items-center p-0 sm:p-4 animate-fade-in">
             <div className="bg-gray-900 w-full max-w-lg h-[90vh] sm:h-auto sm:rounded-3xl rounded-t-3xl border border-white/10 flex flex-col shadow-2xl">
                 <div className="p-4 border-b border-white/10 flex justify-between items-center bg-gray-900 rounded-t-3xl sticky top-0 z-10">
                     <h3 className="text-lg font-bold text-white flex items-center gap-2"><Settings size={18} className="text-emerald-400"/> Configuración</h3>
                     <button onClick={() => setShowEditModal(false)} className="p-2 bg-gray-800 rounded-full text-gray-400 hover:text-white"><X size={18}/></button>
                 </div>
                 
                 <div className="overflow-y-auto p-6 space-y-6">
                    <InputGroup label="Nombre"><StyledInput value={activeSpace.name} onChange={(e) => updateActiveSpace({ name: e.target.value })} /></InputGroup>
                    
                    <InputGroup label="Cepa / Genética">
                        <div className="relative">
                            <input 
                                value={strainSearchQuery}
                                onChange={(e) => {
                                    setStrainSearchQuery(e.target.value);
                                    updateActiveSpace({ strainName: e.target.value });
                                    setIsSearchingStrain(true);
                                }}
                                onFocus={() => setIsSearchingStrain(true)}
                                placeholder="Buscar cepa (ej. OG Kush)..."
                                className="w-full bg-gray-950 border border-gray-800 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-emerald-500 text-sm"
                            />
                            <Search className="absolute left-3 top-3.5 text-gray-500" size={16} />
                            {isSearchingStrain && filteredStrains.length > 0 && (
                                <div className="absolute z-50 w-full mt-2 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl max-h-48 overflow-y-auto">
                                    {filteredStrains.map((s, idx) => (
                                        <button key={idx} onClick={() => { setStrainSearchQuery(s.name); updateActiveSpace({ strainName: s.name }); setIsSearchingStrain(false); }} className="w-full text-left px-4 py-3 hover:bg-emerald-500/10 border-b border-gray-700 last:border-0">
                                            <span className="text-sm font-bold text-gray-200">{s.name}</span>
                                            <span className="text-xs text-gray-500 block">{s.seedBank}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </InputGroup>

                    <div className="grid grid-cols-2 gap-4">
                        <InputGroup label="Tipo">
                            <StyledSelect value={activeSpace.type} onChange={(e) => updateActiveSpace({ type: e.target.value as any })}>
                                <option value="Indoor">Indoor</option>
                                <option value="Outdoor">Outdoor</option>
                            </StyledSelect>
                        </InputGroup>
                        <InputGroup label="Inicio">
                             <StyledInput type="date" value={activeSpace.startDate ? new Date(activeSpace.startDate).toISOString().split('T')[0] : ''} 
                                onChange={(e) => { const d = new Date(e.target.value); if (!isNaN(d.getTime())) updateActiveSpace({ startDate: d.getTime() }); }}/>
                        </InputGroup>
                    </div>

                    {activeSpace.type === 'Indoor' && (
                        <>
                            <InputGroup label="Iluminación"><StyledSelect value={activeSpace.lightModel} onChange={(e) => updateActiveSpace({ lightModel: e.target.value })}>{LAMP_MODELS.map(m => <option key={m} value={m}>{m}</option>)}</StyledSelect></InputGroup>
                            <div className="grid grid-cols-2 gap-4">
                                <InputGroup label="Espacio"><StyledSelect value={activeSpace.tentSize || ''} onChange={(e) => updateActiveSpace({ tentSize: e.target.value })}><option value="">Tamaño</option>{TENT_SIZES.map(s => <option key={s} value={s}>{s}</option>)}</StyledSelect></InputGroup>
                                <InputGroup label="Maceta (L)"><StyledSelect value={activeSpace.potSize || 11} onChange={(e) => updateActiveSpace({ potSize: parseFloat(e.target.value) })}>{POT_SIZES.map(s => <option key={s} value={s}>{s} L</option>)}</StyledSelect></InputGroup>
                            </div>
                        </>
                    )}

                    <div className="bg-gray-800 p-4 rounded-xl border border-white/5">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-xs font-bold text-gray-300 uppercase flex items-center gap-2"><Timer size={14} className="text-cyan-400" /> Riego Automático</h4>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" checked={activeSpace.wateringSchedule?.enabled || false} onChange={(e) => updateWateringSchedule({ enabled: e.target.checked })} />
                                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                            </label>
                        </div>
                        {activeSpace.wateringSchedule?.enabled && (
                            <div className="grid grid-cols-2 gap-3 animate-fade-in">
                                <StyledInput type="number" placeholder="Días" min="1" value={activeSpace.wateringSchedule.frequencyDays} onChange={(e) => updateWateringSchedule({ frequencyDays: Number(e.target.value) })} />
                                <div className="flex gap-2"><StyledInput type="number" value={activeSpace.wateringSchedule.amount} onChange={(e) => updateWateringSchedule({ amount: Number(e.target.value) })} /><select className="bg-gray-950 border border-gray-800 rounded-xl px-2 text-white text-xs" value={activeSpace.wateringSchedule.unit} onChange={(e) => updateWateringSchedule({ unit: e.target.value as any })}><option value="ml">ml</option><option value="L">L</option></select></div>
                            </div>
                        )}
                    </div>
                 </div>

                 <div className="p-4 pb-safe-bottom border-t border-white/10 flex gap-3 bg-gray-900 rounded-b-3xl">
                     <button onClick={handleDeleteSpace} className="px-4 py-3 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 font-bold hover:bg-red-500/20 transition-colors"><Trash2 size={20}/></button>
                     <button onClick={() => { setShowEditModal(false); fetchAdvice(); }} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-emerald-900/40 transition-all active:scale-95">Guardar Cambios</button>
                 </div>
             </div>
        </div>
      )}

      {showWaterModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
              <div className="bg-gray-900 border border-white/10 rounded-3xl w-full max-w-sm p-6 pb-safe-bottom shadow-2xl relative">
                  <button onClick={() => setShowWaterModal(false)} className="absolute top-5 right-5 text-gray-500 hover:text-white"><X size={20} /></button>
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><CloudRain className="text-cyan-400" /> Registrar Riego</h3>
                  
                  <div className="bg-blue-500/10 p-4 rounded-xl mb-4 border border-blue-500/20">
                       <h4 className="text-blue-400 text-xs font-bold uppercase tracking-wider flex items-center gap-2 mb-2">
                           <Lightbulb size={14} /> Recomendación AI
                       </h4>
                       <div className="flex justify-between items-end mb-2">
                          <div>
                             <span className="text-[10px] text-gray-400 block font-bold uppercase">Cantidad</span>
                             <span className="text-2xl font-black text-white">{waterCalc.amount}</span>
                          </div>
                          <div className="text-right">
                             <span className="text-[10px] text-gray-400 block font-bold uppercase">Frecuencia</span>
                             <span className="text-lg font-bold text-white">{waterCalc.freq}</span>
                          </div>
                       </div>
                       <p className="text-[10px] text-blue-200 mt-2 border-t border-blue-500/20 pt-2 flex gap-1"><Scale size={12}/> {waterCalc.note}</p>
                  </div>

                  <div className="space-y-3 mb-6">
                      <StyledInput type="text" placeholder="Nota opcional..." value={waterNote} onChange={(e) => setWaterNote(e.target.value)} />
                      <div className="grid grid-cols-2 gap-3">
                          <div className="bg-gray-800 p-2 rounded-xl border border-gray-700 flex items-center px-3">
                             <span className="text-gray-500 text-xs font-bold mr-2">pH</span>
                             <input type="number" step="0.1" placeholder="6.2" value={waterPh} onChange={(e) => setWaterPh(e.target.value)} className="bg-transparent w-full text-white text-sm font-bold focus:outline-none" />
                          </div>
                          <div className="bg-gray-800 p-2 rounded-xl border border-gray-700 flex items-center px-3">
                             <span className="text-gray-500 text-xs font-bold mr-2">EC</span>
                             <input type="number" step="0.1" placeholder="1.2" value={waterEc} onChange={(e) => setWaterEc(e.target.value)} className="bg-transparent w-full text-white text-sm font-bold focus:outline-none" />
                          </div>
                      </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                      <button onClick={() => handleWatering(false)} className="py-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-bold hover:bg-cyan-500/20 transition-all flex flex-col items-center gap-1 text-sm"><Droplets size={20} /> Solo Agua</button>
                      <button onClick={() => handleWatering(true)} className="py-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 font-bold hover:bg-purple-500/20 transition-all flex flex-col items-center gap-1 text-sm"><Flower2 size={20} /> Con Nutrientes</button>
                  </div>
              </div>
          </div>
      )}

      {showMetricsModal && (
          <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
              <div className="bg-gray-900 border-t sm:border border-white/10 rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl">
                  <div className="p-6 border-b border-white/10 flex justify-between items-center bg-gray-900 rounded-t-3xl sticky top-0 z-10">
                       <h3 className="text-lg font-bold text-white flex items-center gap-2"><BarChart3 size={20} className="text-orange-400" /> Tendencias</h3>
                       <button onClick={() => setShowMetricsModal(false)} className="bg-gray-800 p-2 rounded-full text-gray-400 hover:text-white"><X size={18} /></button>
                  </div>
                  <div className="overflow-y-auto p-6 pb-safe-bottom space-y-8 no-scrollbar">
                      <div>
                          <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Temperatura (°C)</h4>
                          <MetricChart 
                            data={activeSpace.logs.filter(l => l.type === 'Métrica' && l.temp).map(l => ({ date: l.date, temp: l.temp }))} 
                            dataKey="temp" 
                            color="#fb923c" 
                            unit="°" 
                          />
                      </div>
                      <div>
                          <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Humedad (%)</h4>
                          <MetricChart 
                            data={activeSpace.logs.filter(l => l.type === 'Métrica' && l.humidity).map(l => ({ date: l.date, humidity: l.humidity }))} 
                            dataKey="humidity" 
                            color="#60a5fa" 
                            unit="%" 
                          />
                      </div>
                      <button 
                        onClick={() => {
                            const temp = prompt('Temperatura actual (°C):');
                            const hum = prompt('Humedad actual (%):');
                            if (temp && hum) {
                                const newLog: LogEntry = {
                                    id: Date.now().toString(),
                                    date: Date.now(),
                                    type: 'Métrica',
                                    temp: parseFloat(temp),
                                    humidity: parseFloat(hum)
                                };
                                updateActiveSpace({ logs: [newLog, ...activeSpace.logs] });
                            }
                        }}
                        className="w-full py-4 bg-orange-500/10 border border-orange-500/20 rounded-2xl text-orange-400 font-bold flex items-center justify-center gap-2"
                      >
                          <Plus size={18} /> Registrar Métrica
                      </button>
                  </div>
              </div>
          </div>
      )}

      {showConfirmDelete && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
              <div className="bg-gray-900 border border-white/10 rounded-3xl w-full max-w-sm p-6 shadow-2xl">
                  <h3 className="text-xl font-bold text-white mb-2">¿Eliminar cultivo?</h3>
                  <p className="text-gray-400 text-sm mb-6">Esta acción no se puede deshacer. Se borrarán todos los datos de "{activeSpace.name}".</p>
                  <div className="flex gap-3">
                      <button 
                        onClick={() => setShowConfirmDelete(false)}
                        className="flex-1 py-3 bg-gray-800 text-white rounded-xl font-bold text-sm"
                      >
                          Cancelar
                      </button>
                      <button 
                        onClick={confirmDeleteSpace}
                        className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold text-sm"
                      >
                          Eliminar
                      </button>
                  </div>
              </div>
          </div>
      )}

      {showNutrientModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
              <div className="bg-gray-900 border border-white/10 rounded-3xl w-full max-w-sm p-6 pb-safe-bottom shadow-2xl relative">
                  <button onClick={() => setShowNutrientModal(false)} className="absolute top-5 right-5 text-gray-500 hover:text-white"><X size={20} /></button>
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><Calculator className="text-purple-400" /> Calculadora Pro</h3>
                  <div className="space-y-4">
                      <div className="bg-gray-800 p-4 rounded-xl border border-white/5">
                          <p className="text-xs text-gray-400 mb-2 uppercase font-bold">Dosis por Litro (ml/L)</p>
                          <div className="grid grid-cols-3 gap-2">
                              {['Base', 'Grow', 'Bloom'].map(n => (
                                  <div key={n} className="text-center">
                                      <span className="text-[10px] text-gray-500 block">{n}</span>
                                      <span className="text-lg font-bold text-white">{currentPhase.name === 'Vegetación' ? '2.0' : currentPhase.name === 'Floración' ? '4.0' : '0.5'}</span>
                                  </div>
                              ))}
                          </div>
                      </div>
                      <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl">
                          <p className="text-xs text-purple-300 font-medium">Recomendación basada en tu fase actual ({currentPhase.name}) y tamaño de maceta ({activeSpace.potSize}L).</p>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {showRemindersModal && (
          <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
              <div className="bg-gray-900 border-t sm:border border-white/10 rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl">
                  <div className="p-6 border-b border-white/10 flex justify-between items-center bg-gray-900 rounded-t-3xl sticky top-0 z-10">
                       <h3 className="text-lg font-bold text-white flex items-center gap-2"><Bell size={20} className="text-orange-400" /> Recordatorios</h3>
                       <button onClick={() => setShowRemindersModal(false)} className="bg-gray-800 p-2 rounded-full text-gray-400 hover:text-white"><X size={18} /></button>
                  </div>
                  <div className="overflow-y-auto p-6 pb-safe-bottom space-y-4 no-scrollbar">
                      {[
                          { title: 'Riego Programado', date: 'Mañana', type: 'Riego' },
                          { title: 'Defoliación Preventiva', date: 'En 3 días', type: 'Poda' },
                          { title: 'Cambio de Luces', date: 'En 1 semana', type: 'Otro' }
                      ].map((r, i) => (
                          <div key={i} className="bg-gray-800 p-4 rounded-2xl border border-white/5 flex justify-between items-center">
                              <div>
                                  <h4 className="text-sm font-bold text-white">{r.title}</h4>
                                  <p className="text-xs text-gray-500">{r.date}</p>
                              </div>
                              <div className="w-6 h-6 rounded-full border-2 border-gray-700 flex items-center justify-center">
                                  <Check size={14} className="text-transparent" />
                              </div>
                          </div>
                      ))}
                      <button className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-900/40">
                          Nuevo Recordatorio
                      </button>
                  </div>
              </div>
          </div>
      )}
      {showCalendarModal && (
          <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
              <div className="bg-gray-900 border-t sm:border border-white/10 rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[85vh] flex flex-col shadow-2xl">
                  <div className="p-6 border-b border-white/10 flex justify-between items-center bg-gray-900 backdrop-blur-xl rounded-t-3xl sticky top-0 z-10">
                       <h3 className="text-lg font-bold text-white flex items-center gap-2"><Clock size={20} className="text-emerald-400" /> Cronograma</h3>
                       <button onClick={() => setShowCalendarModal(false)} className="bg-gray-800 p-2 rounded-full text-gray-400 hover:text-white"><X size={18} /></button>
                  </div>
                  <div className="overflow-y-auto p-6 pb-safe-bottom space-y-8 no-scrollbar">
                      <div className="relative pl-4 border-l border-gray-800 space-y-8">
                          {phases.map((phase, idx) => (
                              <div key={idx} className={`relative flex gap-4 ${phase.isCompleted ? 'opacity-50 grayscale' : ''}`}>
                                  <div className={`absolute -left-[21px] mt-1 w-4 h-4 rounded-full border-2 border-gray-900 ${phase.isActive ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : phase.isCompleted ? 'bg-gray-700' : 'bg-gray-800'}`}></div>
                                  <div className={`flex-1 p-4 rounded-2xl border ${phase.isActive ? 'bg-gray-800 border-white/10 shadow-lg' : 'bg-transparent border-gray-800'}`}>
                                      <div className="flex justify-between mb-1">
                                          <h4 className={`text-sm font-bold ${phase.labelColor}`}>{phase.name}</h4>
                                          <span className="text-[10px] bg-gray-950 px-2 py-0.5 rounded text-gray-500 font-mono">{phase.days}d</span>
                                      </div>
                                      <div className="text-xs text-gray-500">{formatDate(phase.startDateObj)} - {formatDate(phase.endDateObj)}</div>
                                  </div>
                              </div>
                          ))}
                      </div>

                      <div className="space-y-4 pt-4 border-t border-gray-800">
                          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2"><CheckCircle2 size={14} /> Historial</h4>
                          {(!activeSpace.logs?.length) ? <p className="text-sm text-gray-600 italic">Sin registros.</p> : (
                              <div className="space-y-3">
                                  {activeSpace.logs.map((log) => (
                                      <div key={log.id} className="bg-gray-800 p-3 rounded-xl border border-white/5 flex flex-col gap-2">
                                          <div className="flex justify-between items-start">
                                              <div>
                                                  <p className={`text-sm font-bold ${log.type === 'Nutrientes' ? 'text-purple-400' : log.type === 'Métrica' ? 'text-orange-400' : 'text-cyan-400'}`}>{log.type}</p>
                                                  <p className="text-xs text-gray-500">{new Date(log.date).toLocaleDateString()}</p>
                                              </div>
                                              {(log.ph || log.ec) && <div className="text-right text-xs text-gray-400 font-mono"><div>pH {log.ph}</div><div>EC {log.ec}</div></div>}
                                              {(log.temp || log.humidity) && <div className="text-right text-xs text-gray-400 font-mono"><div>{log.temp}°C</div><div>{log.humidity}%</div></div>}
                                          </div>
                                          {log.details && <p className="text-xs text-gray-300 italic">"{log.details}"</p>}
                                          {log.imageUrl && (
                                              <img src={log.imageUrl} alt="Log" className="w-full h-32 object-cover rounded-lg border border-white/10" referrerPolicy="no-referrer" />
                                          )}
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default GrowTracker;
