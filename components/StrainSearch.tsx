
import React, { useState, useMemo, useEffect } from 'react';
import { Search, Cannabis, Thermometer, Clock, Scaling, Zap, Utensils, Beaker, Scissors, Info, ArrowLeft, Leaf, Filter, ChevronDown, Building } from 'lucide-react';
import { STRAINS_DB } from '../services/geminiService';
import { Strain } from '../types';

const StrainSearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selectedStrain, setSelectedStrain] = useState<Strain | null>(null);
  const [activeFilter, setActiveFilter] = useState('Todas');
  const [selectedBank, setSelectedBank] = useState('Todos');
  const [visibleCount, setVisibleCount] = useState(20);

  const filters = [
      { label: 'Todas', value: 'Todas' },
      { label: 'Indica', value: 'Indica' },
      { label: 'Sativa', value: 'Sativa' },
      { label: 'Híbrida', value: 'Híbrida' },
      { label: 'Fácil', value: 'Fácil' },
      { label: 'Alta Prod.', value: 'Yield' },
      { label: 'CBD', value: 'CBD' }
  ];

  // Extraer bancos únicos para el filtro
  const availableBanks = useMemo(() => {
    const banks = new Set(STRAINS_DB.map(s => s.seedBank).filter(Boolean));
    return ['Todos', ...Array.from(banks).sort()];
  }, []);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(20);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [query, activeFilter, selectedBank]);

  // Filtrado avanzado
  const filteredStrains = useMemo(() => {
    const q = query.toLowerCase();
    
    return STRAINS_DB.filter(s => {
        // Text Match (Nombre o Banco)
        const matchesText = s.name.toLowerCase().includes(q) || (s.seedBank && s.seedBank.toLowerCase().includes(q));
        if (!matchesText) return false;

        // Bank Match
        if (selectedBank !== 'Todos' && s.seedBank !== selectedBank) return false;

        // Filter Match
        if (activeFilter === 'Todas') return true;
        if (activeFilter === 'Indica') return s.type === 'Indica';
        if (activeFilter === 'Sativa') return s.type === 'Sativa';
        if (activeFilter === 'Híbrida') return s.type === 'Híbrida';
        if (activeFilter === 'Fácil') return s.difficulty === 'Fácil' || s.difficulty === 'Muy Fácil';
        if (activeFilter === 'Yield') return s.yield.includes('Alta') || s.yield.includes('XXL');
        if (activeFilter === 'CBD') return s.thcLevel.includes('CBD') || s.description.includes('CBD');
        
        return true;
    });
  }, [query, activeFilter, selectedBank]);

  const visibleStrains = useMemo(() => {
    return filteredStrains.slice(0, visibleCount);
  }, [filteredStrains, visibleCount]);

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 20);
  };

  const getTypeColor = (type: string) => {
    if (type === 'Sativa') return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
    if (type === 'Indica') return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
    return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
  };

  const getGradient = (type: string) => {
    if (type === 'Sativa') return 'bg-gradient-to-br from-yellow-500/20 to-orange-600/20';
    if (type === 'Indica') return 'bg-gradient-to-br from-purple-500/20 to-indigo-600/20';
    return 'bg-gradient-to-br from-emerald-500/20 to-teal-600/20';
  };

  return (
    <div className="p-4 pb-28 sm:pb-32 pb-safe-bottom max-w-2xl mx-auto space-y-6">
      
      {/* HEADER & SEARCH or BACK BUTTON */}
      <div className="flex flex-col gap-4 sticky top-0 bg-gray-950/90 backdrop-blur-xl z-30 py-2 -mx-4 px-4 border-b border-white/5 shadow-xl pt-safe-top">
        {!selectedStrain ? (
            <>
                <header>
                    <h1 className="text-4xl font-black text-white tracking-tight mb-1">Genética</h1>
                    <p className="text-gray-400 font-medium text-sm">Base de datos de {STRAINS_DB.length} cepas.</p>
                </header>
                
                {/* Search Input */}
                <div className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
                    <div className="relative flex items-center bg-gray-900 border border-white/10 rounded-2xl p-1">
                        <Search className="absolute left-4 text-gray-500" size={18} />
                        <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Buscar cepa o banco..."
                        className="w-full bg-transparent text-white py-3 px-4 pl-11 focus:outline-none placeholder-gray-600 font-medium text-sm"
                        />
                    </div>
                </div>

                {/* Filters Row 1: Categories */}
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                     <div className="flex items-center text-gray-500 mr-1">
                        <Filter size={14} />
                     </div>
                     {filters.map(filter => (
                         <button
                            key={filter.value}
                            onClick={() => setActiveFilter(filter.value)}
                            className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wide whitespace-nowrap transition-all border ${
                                activeFilter === filter.value 
                                ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/20' 
                                : 'bg-gray-800 text-gray-400 border-gray-700 hover:bg-gray-700'
                            }`}
                         >
                             {filter.label}
                         </button>
                     ))}
                </div>

                {/* Filters Row 2: Banks Dropdown */}
                 <div className="relative w-full">
                    <Building className="absolute left-3 top-3 text-gray-500" size={14} />
                    <select
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 rounded-xl py-2 pl-9 pr-8 text-xs text-gray-300 font-medium appearance-none focus:outline-none focus:border-emerald-500"
                    >
                        <option value="Todos">Todos los Bancos</option>
                        {availableBanks.filter(b => b !== 'Todos').map(bank => (
                            <option key={bank} value={bank}>{bank}</option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-3 text-gray-500 pointer-events-none" size={14} />
                 </div>
            </>
        ) : (
            <div className="flex items-center gap-3 pt-2">
                <button 
                    onClick={() => setSelectedStrain(null)}
                    className="bg-gray-800 hover:bg-gray-700 p-2 rounded-xl text-white transition-colors"
                >
                    <ArrowLeft size={20} />
                </button>
                <h2 className="text-xl font-bold text-white">Detalles de Cepa</h2>
            </div>
        )}
      </div>

      {/* CONTENT AREA */}
      {!selectedStrain ? (
        <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-fade-in">
            {visibleStrains.length > 0 ? (
                visibleStrains.map((strain, idx) => (
                    <button
                        key={idx}
                        onClick={() => setSelectedStrain(strain)}
                        className="bg-gray-900/50 hover:bg-gray-800 border border-white/5 rounded-2xl p-4 text-left transition-all duration-300 group relative overflow-hidden flex flex-col justify-between min-h-[9rem] h-auto"
                    >
                        <div className={`absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity rotate-12 ${
                            strain.type === 'Sativa' ? 'text-yellow-500' : strain.type === 'Indica' ? 'text-purple-500' : 'text-emerald-500'
                        }`}>
                            <Cannabis size={60} />
                        </div>
                        
                        <div className="relative z-10 mb-2">
                            <div className="flex justify-between items-start mb-2">
                                <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider border ${getTypeColor(strain.type)}`}>
                                    {strain.type}
                                </span>
                            </div>
                            <h3 className="text-lg font-bold text-white leading-tight group-hover:text-emerald-400 transition-colors mb-1 break-words">
                                {strain.name}
                            </h3>
                             {strain.seedBank && (
                                <p className="text-[10px] text-gray-500 flex items-center gap-1 font-medium mb-2">
                                    <Building size={10} /> {strain.seedBank}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center gap-3 text-xs text-gray-400 font-medium relative z-10 border-t border-white/5 pt-2 mt-auto">
                            <span className="flex items-center gap-1 flex-shrink-0"><Clock size={12} className="text-blue-400"/> {strain.floweringTime.split(' ')[0]} sem</span>
                            <span className="flex items-center gap-1 flex-shrink-0"><Zap size={12} className="text-yellow-400"/> {strain.thcLevel}</span>
                        </div>
                    </button>
                ))
            ) : (
                <div className="col-span-full py-10 text-center text-gray-500">
                    <Leaf size={48} className="mx-auto mb-3 opacity-20" />
                    <p>No se encontraron cepas.</p>
                    <button onClick={() => {setQuery(''); setActiveFilter('Todas'); setSelectedBank('Todos');}} className="mt-2 text-emerald-500 text-sm font-bold hover:underline">Limpiar filtros</button>
                </div>
            )}
            </div>
            
            {/* Load More Button */}
            {filteredStrains.length > visibleCount && (
                <div className="flex justify-center pt-4 pb-8">
                    <button 
                        onClick={handleLoadMore}
                        className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold py-3 px-6 rounded-full transition-all border border-white/5 active:scale-95"
                    >
                        <span>Cargar más</span>
                        <ChevronDown size={16} />
                    </button>
                </div>
            )}
            <div className="text-center text-xs text-gray-600 pb-10">
                Mostrando {Math.min(visibleCount, filteredStrains.length)} de {filteredStrains.length} cepas
            </div>
        </>
      ) : (
        <div className="animate-fade-in relative">
          {/* Card Container - DETAIL VIEW */}
          <div className="bg-gray-900/80 backdrop-blur-xl rounded-[32px] overflow-hidden border border-white/10 shadow-2xl relative mb-20">
            
            {/* Header / Art */}
            <div className={`h-48 relative p-6 flex flex-col justify-between overflow-hidden ${getGradient(selectedStrain.type)}`}>
               <div className="absolute -right-10 -top-10 opacity-20 rotate-12"><Cannabis size={200} /></div>
               <div className="flex justify-between items-start relative z-10">
                   <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border backdrop-blur-sm ${getTypeColor(selectedStrain.type)}`}>
                        {selectedStrain.type}
                   </span>
                   <div className="bg-black/30 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 flex items-center gap-1">
                       <Zap size={12} className="text-yellow-400 fill-current" />
                       <span className="text-xs font-bold text-white">{selectedStrain.thcLevel} THC</span>
                   </div>
               </div>
               <div className="relative z-10">
                   <h2 className="text-3xl font-black text-white leading-none mb-1 break-words">{selectedStrain.name}</h2>
                   {selectedStrain.seedBank && (
                        <div className="inline-flex items-center gap-1.5 bg-black/20 backdrop-blur-sm px-2 py-1 rounded-lg border border-white/10">
                            <Building size={12} className="text-emerald-300"/> 
                            <span className="text-xs font-bold text-emerald-100">{selectedStrain.seedBank}</span>
                        </div>
                   )}
               </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
                
                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-3">
                    {[
                        { label: 'Tiempo', val: selectedStrain.floweringTime, icon: Clock, color: 'text-blue-400' },
                        { label: 'Dificultad', val: selectedStrain.difficulty, icon: Scaling, color: 'text-orange-400' },
                        { label: 'Clima', val: selectedStrain.climate, icon: Thermometer, color: 'text-red-400' }
                    ].map((stat, i) => (
                        <div key={i} className="bg-gray-800/50 p-3 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center gap-1">
                            <stat.icon size={18} className={stat.color} />
                            <span className="text-[10px] text-gray-500 uppercase font-bold">{stat.label}</span>
                            <span className="text-xs font-bold text-gray-200 leading-tight">{stat.val}</span>
                        </div>
                    ))}
                </div>

                <div className="bg-gray-800/30 p-4 rounded-2xl border border-white/5">
                    <p className="text-sm text-gray-300 italic font-medium leading-relaxed">"{selectedStrain.description}"</p>
                    {selectedStrain.terpenes && (
                        <div className="mt-3 flex items-center gap-2 text-xs text-gray-400 border-t border-white/5 pt-2">
                            <Beaker size={14} className="text-emerald-500"/>
                            <span>Terpenos: {selectedStrain.terpenes}</span>
                        </div>
                    )}
                </div>

                {/* Info Blocks */}
                <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase"><Utensils size={14} className="text-emerald-500"/> Nutrición</div>
                        <p className="text-sm font-medium text-white">{selectedStrain.feedingLevel}</p>
                        <p className="text-xs text-gray-400">{selectedStrain.preferredpH}</p>
                     </div>
                     <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase"><Scissors size={14} className="text-purple-500"/> Poda</div>
                        <p className="text-sm font-medium text-white">{selectedStrain.bestTraining}</p>
                     </div>
                </div>

                {/* Tips */}
                <div className="space-y-3 pt-2">
                    <h3 className="text-xs font-bold text-emerald-500 uppercase tracking-wider flex items-center gap-2">
                        <Info size={14} /> Tips de Cultivo
                    </h3>
                    <ul className="space-y-2">
                        {selectedStrain.tips.map((tip, idx) => (
                            <li key={idx} className="bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-xl text-sm text-gray-300 flex gap-3">
                                <span className="text-emerald-500 font-bold">•</span>
                                {tip}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StrainSearch;
