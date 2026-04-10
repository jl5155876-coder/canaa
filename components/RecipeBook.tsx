
import React, { useState, useEffect, useRef } from 'react';
import { FlaskConical, Bug, Sprout, Zap, Droplets, Loader2, Sparkles } from 'lucide-react';
import { generateRecipes } from '../services/geminiService';
import { Recipe } from '../types';

const RecipeBook: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const categories = [
    { id: 'Sustrato', label: 'Sustratos Vivos', icon: Sprout, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
    { id: 'Fertilizante', label: 'Tés y Fermentos', icon: FlaskConical, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
    { id: 'Pesticida', label: 'Control Plagas', icon: Bug, color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20' },
    { id: 'Estimulante', label: 'Estimulantes', icon: Zap, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  ];

  useEffect(() => {
    let isMounted = true;

    const fetchRecipes = async () => {
      if (!activeCategory) return;
      
      setIsLoading(true);
      setRecipes([]); // Clear previous recipes immediately to show loading state cleanly

      try {
        const results = await generateRecipes(activeCategory);
        if (isMounted) {
          setRecipes(results);
        }
      } catch (error) {
        console.error("Error fetching recipes:", error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchRecipes();

    return () => {
      isMounted = false;
    };
  }, [activeCategory]);

  return (
    <div className="px-4 pb-40 pb-safe-bottom pt-safe-top max-w-2xl mx-auto mt-2">
      <header className="mb-8 mt-2">
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200 mb-2">Alquimia</h1>
        <p className="text-gray-400 text-sm">Recetario orgánico y regenerativo.</p>
      </header>

      {/* Category Selector */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              disabled={isLoading && isActive}
              className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center justify-center space-y-3 relative overflow-hidden group active:scale-95 ${
                isActive 
                  ? 'bg-gray-800 border-white/20 shadow-xl' 
                  : 'bg-gray-900/50 border-gray-800 hover:bg-gray-800'
              }`}
            >
              {isActive && <div className={`absolute inset-0 opacity-10 ${cat.bg}`}></div>}
              <div className={`p-3 rounded-full ${cat.bg} ${cat.border} border transition-transform duration-500 ${isActive ? 'rotate-12' : 'group-hover:scale-110'}`}>
                <Icon className={cat.color} size={24} />
              </div>
              <span className={`font-medium text-sm ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-200'}`}>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="min-h-[200px]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-4 animate-fade-in">
             <div className="relative">
                 <div className="absolute inset-0 bg-emerald-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
                 <Loader2 className="text-emerald-500 animate-spin relative z-10" size={40} />
             </div>
             <p className="text-emerald-500/60 text-xs font-bold uppercase tracking-widest animate-pulse">Consultando Recetario...</p>
          </div>
        ) : !activeCategory ? (
          <div className="text-center py-10 text-gray-600 border-2 border-dashed border-gray-800 rounded-3xl bg-gray-900/20">
             <Sparkles className="mx-auto mb-3 opacity-30 text-emerald-400" size={40} />
             <p className="font-medium text-sm">Selecciona una categoría</p>
             <p className="text-xs opacity-50">Para ver recetas profesionales</p>
          </div>
        ) : (
          <div className="space-y-5">
            {recipes.map((recipe, idx) => (
              <div key={idx} className="bg-gray-800/80 backdrop-blur-md rounded-3xl border border-white/5 overflow-hidden animate-fade-in shadow-lg group">
                <div className="p-5 border-b border-white/5 bg-gray-900/30 flex justify-between items-start">
                    <div>
                        <h3 className="font-bold text-xl text-white mb-1 group-hover:text-emerald-400 transition-colors">{recipe.title}</h3>
                        <span className="text-[10px] bg-gray-700/50 border border-gray-600/30 px-2 py-1 rounded text-gray-300 uppercase tracking-wider">{recipe.type}</span>
                    </div>
                    <FlaskConical className="text-gray-600 group-hover:text-emerald-500/50 transition-colors" size={20} />
                </div>
                <div className="p-6 space-y-6">
                    <div>
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> Ingredientes
                        </h4>
                        <ul className="grid grid-cols-1 gap-2">
                            {recipe.ingredients.map((ing, i) => (
                                <li key={i} className="text-sm text-gray-300 flex items-start gap-2 pl-2 border-l border-emerald-500/20">
                                    {ing}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Preparación</h4>
                        <ol className="space-y-3">
                            {recipe.instructions.map((inst, i) => (
                                <li key={i} className="text-sm text-gray-300 flex gap-3">
                                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-gray-700 text-gray-400 flex items-center justify-center text-[10px] font-bold mt-0.5">{i+1}</span>
                                    <span className="flex-1">{inst}</span>
                                </li>
                            ))}
                        </ol>
                    </div>
                    <div className="bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10 flex gap-3">
                        <Droplets className="text-emerald-500 flex-shrink-0" size={20} />
                        <div>
                            <h4 className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-1">Modo de Uso</h4>
                            <p className="text-sm text-gray-300 leading-snug">{recipe.application}</p>
                        </div>
                    </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipeBook;
