
import React, { useState, useEffect } from 'react';
import { BookOpen, AlertTriangle, CheckCircle, Wrench, X, Target } from 'lucide-react';
import { getTechniques } from '../services/geminiService';
import { Technique } from '../types';

const Techniques: React.FC = () => {
  const [techniques, setTechniques] = useState<Technique[]>([]);
  const [selectedTechnique, setSelectedTechnique] = useState<Technique | null>(null);

  useEffect(() => {
    const fetchTechniques = async () => {
      const data = await getTechniques();
      setTechniques(data);
    };
    fetchTechniques();
  }, []);

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Principiante': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Intermedio': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'Avanzado': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-gray-700 text-gray-300';
    }
  };

  return (
    <div className="px-4 pb-40 pb-safe-bottom pt-safe-top max-w-2xl mx-auto mt-2">
      <header className="mb-8 mt-2">
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200 mb-2">Manuales</h1>
        <p className="text-gray-400 text-sm">Técnicas de entrenamiento y poda (SCROG, SOG, LST).</p>
      </header>

      <div className="grid grid-cols-1 gap-4">
        {techniques.map((tech) => (
          <button
            key={tech.id}
            onClick={() => setSelectedTechnique(tech)}
            className="group relative bg-gray-900/50 hover:bg-gray-800 border border-white/5 rounded-2xl p-5 text-left transition-all duration-300 shadow-lg"
          >
            <div className="flex justify-between items-start mb-3">
              <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">{tech.title}</h3>
              <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase border ${getDifficultyColor(tech.difficulty)}`}>
                {tech.difficulty}
              </span>
            </div>
            <p className="text-gray-400 text-sm line-clamp-2 mb-3">{tech.description}</p>
            <div className="flex items-center gap-2 text-xs text-blue-300/80 bg-blue-500/5 p-2 rounded-lg border border-blue-500/10">
                <Target size={14} />
                <span>Ideal: {tech.bestFor}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Manual Modal */}
      {selectedTechnique && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-gray-900 border border-white/10 rounded-3xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl relative">
            
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex justify-between items-start sticky top-0 bg-gray-900/95 backdrop-blur-xl rounded-t-3xl z-10">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">{selectedTechnique.title}</h2>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getDifficultyColor(selectedTechnique.difficulty)}`}>
                  {selectedTechnique.difficulty}
                </span>
              </div>
              <button 
                onClick={() => setSelectedTechnique(null)}
                className="bg-gray-800 p-2 rounded-full text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content Scrollable */}
            <div className="overflow-y-auto p-6 pb-safe-bottom space-y-8 no-scrollbar">
              
              <div className="text-gray-300 leading-relaxed text-sm">
                {selectedTechnique.description}
              </div>

              {/* Tools */}
              <div>
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Wrench size={14}/> Herramientas
                </h3>
                <div className="flex flex-wrap gap-2">
                    {selectedTechnique.tools.map((tool, idx) => (
                        <span key={idx} className="bg-gray-800 text-gray-300 px-3 py-1 rounded-full text-xs border border-white/5">
                            {tool}
                        </span>
                    ))}
                </div>
              </div>

              {/* Steps */}
              <div>
                <h3 className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <CheckCircle size={14}/> Paso a Paso
                </h3>
                <div className="relative space-y-6">
                    <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gray-800"></div>
                    {selectedTechnique.steps.map((step, idx) => (
                        <div key={idx} className="relative flex gap-4">
                            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gray-900 border-2 border-emerald-500/30 text-emerald-400 flex items-center justify-center text-xs font-bold z-10 mt-0.5">
                                {idx + 1}
                            </div>
                            <p className="text-sm text-gray-200">{step}</p>
                        </div>
                    ))}
                </div>
              </div>

              {/* Tips */}
              <div className="bg-yellow-500/5 p-4 rounded-2xl border border-yellow-500/10">
                <h3 className="text-xs font-bold text-yellow-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <AlertTriangle size={14}/> Consejos Pro
                </h3>
                <ul className="space-y-2">
                    {selectedTechnique.tips.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-gray-300">
                            <span className="text-yellow-500/50 mt-1.5 text-[8px]">●</span>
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

export default Techniques;
