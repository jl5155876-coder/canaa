
import React, { useState, useEffect, useMemo } from 'react';
import { Package, Plus, Trash2, Edit2, AlertCircle, Box, Search, Minus, Save, X, FlaskConical, Sprout, Zap, LayoutGrid, Filter, ChevronDown, Scale } from 'lucide-react';
import { InventoryItem } from '../types';
import { db, auth } from '../services/firebase';
import { ref, set, onValue } from 'firebase/database';
import { onAuthStateChanged } from 'firebase/auth';

const UNIT_OPTIONS = {
    'Volumen': [
        { val: 'ml', label: 'Mililitros (ml)' },
        { val: 'L', label: 'Litros (L)' },
        { val: 'gal', label: 'Galones (gal)' }
    ],
    'Peso': [
        { val: 'g', label: 'Gramos (g)' },
        { val: 'kg', label: 'Kilogramos (kg)' },
        { val: 'oz', label: 'Onzas (oz)' },
        { val: 'lb', label: 'Libras (lb)' }
    ],
    'Unidad': [
        { val: 'uds', label: 'Unidades (uds)' },
        { val: 'pack', label: 'Paquetes' },
        { val: 'sem', label: 'Semillas' },
        { val: 'kit', label: 'Kits' }
    ]
};

const Inventory: React.FC = () => {
  const [items, setItems] = useState<InventoryItem[]>(() => {
    const saved = localStorage.getItem('inventory');
    return saved ? JSON.parse(saved) : [];
  });
  
  // UI States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [isCloudConnected, setIsCloudConnected] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<InventoryItem>>({ 
    category: 'Otros', 
    quantity: 1, 
    unit: 'uds',
    name: '',
    notes: ''
  });

  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const categories = ['Todos', 'Semillas', 'Fertilizantes', 'Sustrato', 'Iluminación', 'Otros'];

  // Sync with Firebase
  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (user && db) {
            setIsCloudConnected(true);
            const inventoryRef = ref(db, `users/${user.uid}/inventory`);
            onValue(inventoryRef, (snapshot) => {
                const data = snapshot.val();
                if (data) {
                    const loadedItems = Array.isArray(data) ? data : Object.values(data);
                    setItems(loadedItems);
                }
            });
        } else {
            setIsCloudConnected(false);
        }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem('inventory', JSON.stringify(items));
    if (auth && auth.currentUser && db && isCloudConnected) {
        set(ref(db, `users/${auth.currentUser.uid}/inventory`), items).catch(console.error);
    }
  }, [items, isCloudConnected]);

  // Actions
  const handleOpenModal = (item?: InventoryItem) => {
    if (item) {
        setEditingId(item.id);
        setFormData(item);
    } else {
        setEditingId(null);
        setFormData({ category: 'Otros', quantity: 1, unit: 'uds', name: '', notes: '' });
    }
    setIsModalOpen(true);
  };

  const handleCategoryChange = (cat: string) => {
      // Smart Unit Switching
      let defaultUnit = formData.unit;
      if (!editingId) { // Only change unit automatically if creating new
          if (cat === 'Fertilizantes') defaultUnit = 'ml';
          if (cat === 'Sustrato') defaultUnit = 'L';
          if (cat === 'Semillas') defaultUnit = 'sem';
          if (cat === 'Iluminación') defaultUnit = 'uds';
          if (cat === 'Otros') defaultUnit = 'uds';
      }
      setFormData({ ...formData, category: cat as any, unit: defaultUnit });
  };

  const handleSaveItem = () => {
    if (!formData.name) return;

    if (editingId) {
        // Edit existing
        setItems(items.map(i => i.id === editingId ? { ...i, ...formData } as InventoryItem : i));
    } else {
        // Add new
        const newItem: InventoryItem = {
            id: Date.now().toString(),
            name: formData.name!,
            category: formData.category as any,
            quantity: formData.quantity || 0,
            unit: formData.unit || 'uds',
            notes: formData.notes
        };
        setItems([...items, newItem]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setItemToDelete(id);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
        setItems(items.filter(i => i.id !== itemToDelete));
        setIsModalOpen(false);
        setItemToDelete(null);
    }
  };

  const adjustQuantity = (id: string, delta: number) => {
    setItems(items.map(i => {
        if (i.id === id) {
            const newQ = Math.max(0, parseFloat((i.quantity + delta).toFixed(2)));
            return { ...i, quantity: newQ };
        }
        return i;
    }));
  };

  // Filter Logic
  const filteredItems = useMemo(() => {
    return items.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              (item.notes && item.notes.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesCategory = activeCategory === 'Todos' || item.category === activeCategory;
        return matchesSearch && matchesCategory;
    });
  }, [items, searchQuery, activeCategory]);

  // Icons Helper
  const getIcon = (cat: string) => {
    switch(cat) {
        case 'Semillas': return <Sprout size={18} className="text-emerald-400"/>;
        case 'Fertilizantes': return <FlaskConical size={18} className="text-purple-400"/>;
        case 'Sustrato': return <Package size={18} className="text-amber-700"/>;
        case 'Iluminación': return <Zap size={18} className="text-yellow-400"/>;
        default: return <Box size={18} className="text-gray-400"/>;
    }
  };

  // Styles
  const StyledInput = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input {...props} className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white focus:outline-none focus:border-emerald-500 transition-colors text-sm placeholder-gray-600" />
  );

  return (
    <div className="flex flex-col h-full pb-28 sm:pb-32 pb-safe-bottom relative">
      
      {itemToDelete && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
              <div className="bg-gray-900 border border-white/10 rounded-3xl w-full max-w-sm p-6 shadow-2xl">
                  <h3 className="text-xl font-bold text-white mb-2">¿Eliminar producto?</h3>
                  <p className="text-gray-400 text-sm mb-6">Esta acción borrará el producto de tu inventario.</p>
                  <div className="flex gap-3">
                      <button 
                        onClick={() => setItemToDelete(null)}
                        className="flex-1 py-3 bg-gray-800 text-white rounded-xl font-bold text-sm"
                      >
                          Cancelar
                      </button>
                      <button 
                        onClick={confirmDelete}
                        className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold text-sm"
                      >
                          Eliminar
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* 1. Sticky Header with Search & Filters */}
      <div className="sticky top-0 z-30 bg-gray-950/90 backdrop-blur-xl border-b border-white/5 pt-safe-top pt-2">
          <div className="px-4 pb-3 space-y-3">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Inventario</h1>
                    <p className="text-xs text-gray-400">{items.length} productos en stock</p>
                </div>
                <button 
                    onClick={() => handleOpenModal()}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white p-2.5 rounded-xl shadow-lg shadow-emerald-900/40 transition-all active:scale-95"
                >
                    <Plus size={20} />
                </button>
            </div>

            {/* Search Bar */}
            <div className="relative">
                <Search className="absolute left-3 top-2.5 text-gray-500" size={16} />
                <input 
                    type="text" 
                    placeholder="Buscar producto..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-gray-900/50 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-sm text-gray-200 focus:outline-none focus:border-emerald-500/50"
                />
            </div>

            {/* Filter Chips */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
                {categories.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wide whitespace-nowrap transition-all border ${
                            activeCategory === cat 
                            ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/20' 
                            : 'bg-gray-800 text-gray-400 border-gray-700 hover:bg-gray-700'
                        }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>
          </div>
      </div>

      {/* 2. Inventory List */}
      <div className="p-4 space-y-3 min-h-[300px]">
        {filteredItems.length === 0 ? (
            <div className="text-center py-12 flex flex-col items-center opacity-50">
                <LayoutGrid size={48} className="mb-3 text-gray-600" />
                <p className="text-gray-400 text-sm">No se encontraron productos.</p>
                <button onClick={() => {setSearchQuery(''); setActiveCategory('Todos');}} className="mt-2 text-emerald-500 text-xs font-bold">Limpiar filtros</button>
            </div>
        ) : (
            filteredItems.map(item => {
                const isLowStock = item.quantity <= 2;
                return (
                    <div key={item.id} className="group bg-gray-800/40 hover:bg-gray-800 border border-white/5 rounded-2xl p-4 transition-all duration-300 relative overflow-hidden">
                        
                        {/* Status Bar Indicator */}
                        <div className={`absolute left-0 top-0 bottom-0 w-1 ${isLowStock ? 'bg-orange-500' : 'bg-emerald-500/30'}`}></div>

                        <div className="flex justify-between items-start pl-3">
                            {/* Icon & Info */}
                            <div className="flex gap-3 items-start flex-1 cursor-pointer" onClick={() => handleOpenModal(item)}>
                                <div className="mt-0.5 p-2 rounded-lg bg-gray-900 border border-white/5">
                                    {getIcon(item.category)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-200 leading-tight">{item.name}</h3>
                                    <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold mt-1 flex items-center gap-2">
                                        {item.category}
                                        {isLowStock && <span className="text-orange-400 flex items-center gap-1"><AlertCircle size={10}/> Stock Bajo</span>}
                                    </p>
                                    {item.notes && <p className="text-xs text-gray-400 mt-1 line-clamp-1 italic">{item.notes}</p>}
                                </div>
                            </div>

                            {/* Controls */}
                            <div className="flex flex-col items-end gap-2">
                                <div className="flex items-center bg-gray-900 rounded-lg border border-gray-700 p-0.5">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); adjustQuantity(item.id, -1); }}
                                        className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md transition-colors"
                                    >
                                        <Minus size={14} />
                                    </button>
                                    <div className="w-16 text-center">
                                        <span className={`text-sm font-bold block leading-none ${isLowStock ? 'text-orange-400' : 'text-white'}`}>{item.quantity}</span>
                                        <span className="text-[9px] text-gray-500 font-mono leading-none">{item.unit}</span>
                                    </div>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); adjustQuantity(item.id, 1); }}
                                        className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md transition-colors"
                                    >
                                        <Plus size={14} />
                                    </button>
                                </div>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); handleOpenModal(item); }}
                                    className="text-gray-600 hover:text-emerald-400 p-1"
                                >
                                    <Edit2 size={14} />
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })
        )}
      </div>

      {/* 3. Add/Edit Modal */}
      {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
              <div className="bg-gray-900 w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-white/10 shadow-2xl flex flex-col max-h-[90vh]">
                  {/* Modal Header */}
                  <div className="p-5 border-b border-white/10 flex justify-between items-center bg-gray-900 rounded-t-3xl">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          {editingId ? <Edit2 size={18} className="text-emerald-400"/> : <Plus size={18} className="text-emerald-400"/>}
                          {editingId ? 'Editar Producto' : 'Nuevo Producto'}
                      </h3>
                      <button onClick={() => setIsModalOpen(false)} className="p-2 bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
                          <X size={18} />
                      </button>
                  </div>

                  {/* Modal Body */}
                  <div className="p-6 space-y-4 overflow-y-auto">
                      <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Nombre</label>
                          <StyledInput 
                              value={formData.name} 
                              onChange={e => setFormData({...formData, name: e.target.value})} 
                              placeholder="Ej. BioBizz Grow"
                              autoFocus
                          />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Categoría</label>
                              <div className="relative">
                                <select 
                                    className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white appearance-none focus:outline-none focus:border-emerald-500 text-sm"
                                    value={formData.category}
                                    onChange={e => handleCategoryChange(e.target.value)}
                                >
                                    {categories.filter(c => c !== 'Todos').map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                                <div className="absolute right-3 top-3.5 pointer-events-none text-gray-500"><Filter size={14}/></div>
                              </div>
                          </div>
                          <div>
                             <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1 flex items-center gap-1"><Scale size={12}/> Cantidad</label>
                             <div className="flex gap-2">
                                 <StyledInput 
                                    type="number" 
                                    value={formData.quantity} 
                                    onChange={e => setFormData({...formData, quantity: parseFloat(e.target.value)})}
                                    step="0.1"
                                    className="w-1/2"
                                 />
                                 <div className="relative w-1/2">
                                     <select
                                        className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 pr-8 text-white appearance-none focus:outline-none focus:border-emerald-500 text-sm h-full"
                                        value={formData.unit}
                                        onChange={e => setFormData({...formData, unit: e.target.value})}
                                     >
                                         {Object.entries(UNIT_OPTIONS).map(([group, opts]) => (
                                             <optgroup key={group} label={group}>
                                                 {opts.map(opt => (
                                                     <option key={opt.val} value={opt.val}>{opt.val}</option>
                                                 ))}
                                             </optgroup>
                                         ))}
                                     </select>
                                     <div className="absolute right-3 top-3.5 pointer-events-none text-gray-500"><ChevronDown size={14}/></div>
                                 </div>
                             </div>
                          </div>
                      </div>

                      <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Notas (Opcional)</label>
                          <textarea 
                              className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white focus:outline-none focus:border-emerald-500 text-sm placeholder-gray-600 resize-none h-24"
                              value={formData.notes || ''} 
                              onChange={e => setFormData({...formData, notes: e.target.value})} 
                              placeholder="Detalles sobre dosis, fecha de compra, etc."
                          />
                      </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="p-4 pb-safe-bottom border-t border-white/10 flex gap-3 bg-gray-900 rounded-b-3xl">
                      {editingId && (
                          <button 
                            onClick={() => handleDelete(editingId)} 
                            className="px-4 py-3 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors"
                          >
                              <Trash2 size={20} />
                          </button>
                      )}
                      <button 
                        onClick={handleSaveItem}
                        disabled={!formData.name}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl shadow-lg shadow-emerald-900/40 transition-all active:scale-95 flex justify-center items-center gap-2"
                      >
                          <Save size={18} />
                          Guardar
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default Inventory;
