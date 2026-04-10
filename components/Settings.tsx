
import React, { useEffect, useState, useRef } from 'react';
import { Settings as SettingsIcon, Database, Cloud, Trash2, Smartphone, ShieldCheck, Github, LogOut, RefreshCw, Download, Upload, Bell, Thermometer, Ruler, Zap, Eye, ToggleLeft, ToggleRight, Scale } from 'lucide-react';
import { auth } from '../services/firebase';

const Section = ({ title, children }: { title: string, children?: React.ReactNode }) => (
    <div className="mb-6">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 ml-2">{title}</h3>
        <div className="bg-gray-900/50 border border-white/5 rounded-2xl overflow-hidden">
            {children}
        </div>
    </div>
);

const Row = ({ icon: Icon, label, value, onClick, danger = false }: any) => (
    <button 
        onClick={onClick}
        className={`w-full flex items-center justify-between p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors ${danger ? 'text-red-400' : 'text-gray-200'}`}
    >
        <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${danger ? 'bg-red-500/10' : 'bg-gray-800'}`}>
                <Icon size={18} />
            </div>
            <span className="font-medium text-sm text-left">{label}</span>
        </div>
        {value && <span className="text-xs text-gray-500 font-medium">{value}</span>}
    </button>
);

const ToggleRow = ({ icon: Icon, label, checked, onChange }: any) => (
    <div className="w-full flex items-center justify-between p-4 border-b border-white/5 last:border-0 bg-transparent">
        <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gray-800 text-gray-200">
                <Icon size={18} />
            </div>
            <span className="font-medium text-sm text-gray-200">{label}</span>
        </div>
        <button 
            onClick={() => onChange(!checked)}
            className={`w-11 h-6 rounded-full relative transition-colors duration-300 ${checked ? 'bg-emerald-500' : 'bg-gray-700'}`}
        >
            <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-300 shadow-sm ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
        </button>
    </div>
);

const SelectRow = ({ icon: Icon, label, value, options, onChange }: any) => (
    <div className="w-full flex items-center justify-between p-4 border-b border-white/5 last:border-0 bg-transparent">
        <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gray-800 text-gray-200">
                <Icon size={18} />
            </div>
            <span className="font-medium text-sm text-gray-200">{label}</span>
        </div>
        <select 
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="bg-gray-950 border border-gray-700 rounded-lg text-xs text-white py-1 px-2 focus:outline-none focus:border-emerald-500"
        >
            {options.map((opt: string) => (
                <option key={opt} value={opt}>{opt}</option>
            ))}
        </select>
    </div>
);

interface AppSettings {
    haptics: boolean;
    discreetMode: boolean;
    tempUnit: 'Celsius (°C)' | 'Fahrenheit (°F)';
    volUnit: 'Litros (L)' | 'Galones (gal)';
    distUnit: 'Centímetros (cm)' | 'Pulgadas (in)';
    notifyWater: boolean;
    notifyPhase: boolean;
}

const Settings: React.FC = () => {
  const [cacheSize, setCacheSize] = useState<string>('0 KB');
  const [user, setUser] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // App Settings State with defaults
  const [settings, setSettings] = useState<AppSettings>(() => {
      const saved = localStorage.getItem('appSettings');
      return saved ? JSON.parse(saved) : {
          haptics: true,
          discreetMode: false,
          tempUnit: 'Celsius (°C)',
          volUnit: 'Litros (L)',
          distUnit: 'Centímetros (cm)',
          notifyWater: true,
          notifyPhase: true
      };
  });

  const [modalConfig, setModalConfig] = useState<{
    show: boolean;
    title: string;
    message: string;
    type: 'alert' | 'confirm';
    onConfirm?: () => void;
  }>({ show: false, title: '', message: '', type: 'alert' });

  useEffect(() => {
    localStorage.setItem('appSettings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    calculateCache();
    if (auth) {
        setUser(auth.currentUser);
    }
  }, []);

  const updateSetting = (key: keyof AppSettings, value: any) => {
      if (settings.haptics && typeof navigator.vibrate === 'function') {
          navigator.vibrate(5);
      }
      setSettings(prev => ({ ...prev, [key]: value }));
  };

  const calculateCache = () => {
    let total = 0;
    for (let x in localStorage) {
        if (localStorage.hasOwnProperty(x)) {
            total += ((localStorage[x].length * 2));
        }
    }
    const kb = (total / 1024).toFixed(2);
    setCacheSize(`${kb} KB`);
  };

  const handleClearData = () => {
    setModalConfig({
        show: true,
        title: '¿Borrar todos los datos?',
        message: 'Esta acción eliminará permanentemente tus cultivos y logs guardados localmente.',
        type: 'confirm',
        onConfirm: () => {
            localStorage.clear();
            window.location.reload();
        }
    });
  };

  const handleExportData = () => {
    try {
        const data = {
            growSpaces: JSON.parse(localStorage.getItem('growSpaces') || '[]'),
            inventory: JSON.parse(localStorage.getItem('inventory') || '[]'),
            settings: settings,
            exportDate: new Date().toISOString(),
            appVersion: '1.2.0'
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cannacultivo-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    } catch (e) {
        setModalConfig({
            show: true,
            title: 'Error',
            message: 'No se pudieron exportar los datos.',
            type: 'alert'
        });
    }
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const json = event.target?.result as string;
            const data = JSON.parse(json);
            
            setModalConfig({
                show: true,
                title: '¿Restaurar copia?',
                message: `¿Restaurar copia de seguridad de fecha ${data.exportDate || 'desconocida'}? Esto sobrescribirá los datos actuales.`,
                type: 'confirm',
                onConfirm: () => {
                    if (data.growSpaces) localStorage.setItem('growSpaces', JSON.stringify(data.growSpaces));
                    if (data.inventory) localStorage.setItem('inventory', JSON.stringify(data.inventory));
                    if (data.settings) setSettings(data.settings);
                    
                    setModalConfig({
                        show: true,
                        title: 'Éxito',
                        message: 'Restauración completada. La aplicación se recargará.',
                        type: 'alert',
                        onConfirm: () => window.location.reload()
                    });
                }
            });
        } catch (err) {
            setModalConfig({
                show: true,
                title: 'Error',
                message: 'Archivo de respaldo inválido o corrupto.',
                type: 'alert'
            });
        }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="px-4 pb-32 pb-safe-bottom pt-safe-top max-w-2xl mx-auto mt-2">
        {modalConfig.show && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
                <div className="bg-gray-900 border border-white/10 rounded-3xl w-full max-w-sm p-6 shadow-2xl">
                    <h3 className="text-xl font-bold text-white mb-2">{modalConfig.title}</h3>
                    <p className="text-gray-400 text-sm mb-6">{modalConfig.message}</p>
                    <div className="flex gap-3">
                        {modalConfig.type === 'confirm' && (
                            <button 
                                onClick={() => setModalConfig({ ...modalConfig, show: false })}
                                className="flex-1 py-3 bg-gray-800 text-white rounded-xl font-bold text-sm"
                            >
                                Cancelar
                            </button>
                        )}
                        <button 
                            onClick={() => {
                                setModalConfig({ ...modalConfig, show: false });
                                if (modalConfig.onConfirm) modalConfig.onConfirm();
                            }}
                            className={`flex-1 py-3 text-white rounded-xl font-bold text-sm ${modalConfig.type === 'confirm' ? 'bg-emerald-600' : 'bg-gray-800'}`}
                        >
                            {modalConfig.type === 'confirm' ? 'Confirmar' : 'Entendido'}
                        </button>
                    </div>
                </div>
            </div>
        )}
        <header className="mb-8 mt-2">
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200 mb-2">Ajustes</h1>
            <p className="text-gray-400 text-sm">Configuración global y preferencias.</p>
        </header>

        <Section title="Preferencias Generales">
            <ToggleRow 
                icon={Zap} 
                label="Vibración (Haptics)" 
                checked={settings.haptics} 
                onChange={(val: boolean) => updateSetting('haptics', val)} 
            />
            <ToggleRow 
                icon={Eye} 
                label="Modo Discreto (Ocultar cepas)" 
                checked={settings.discreetMode} 
                onChange={(val: boolean) => updateSetting('discreetMode', val)} 
            />
        </Section>

        <Section title="Unidades de Medida">
            <SelectRow 
                icon={Thermometer} 
                label="Temperatura" 
                value={settings.tempUnit} 
                options={['Celsius (°C)', 'Fahrenheit (°F)']}
                onChange={(val: any) => updateSetting('tempUnit', val)} 
            />
            <SelectRow 
                icon={Scale} 
                label="Volumen / Riego" 
                value={settings.volUnit} 
                options={['Litros (L)', 'Galones (gal)']}
                onChange={(val: any) => updateSetting('volUnit', val)} 
            />
            <SelectRow 
                icon={Ruler} 
                label="Longitud / Altura" 
                value={settings.distUnit} 
                options={['Centímetros (cm)', 'Pulgadas (in)']}
                onChange={(val: any) => updateSetting('distUnit', val)} 
            />
        </Section>

        <Section title="Notificaciones">
            <ToggleRow 
                icon={Bell} 
                label="Recordatorios de Riego" 
                checked={settings.notifyWater} 
                onChange={(val: boolean) => updateSetting('notifyWater', val)} 
            />
            <ToggleRow 
                icon={RefreshCw} 
                label="Alertas de Cambio de Fase" 
                checked={settings.notifyPhase} 
                onChange={(val: boolean) => updateSetting('notifyPhase', val)} 
            />
        </Section>

        <Section title="Nube y Sincronización">
            <Row 
                icon={Cloud} 
                label="Estado de Conexión" 
                value={user ? 'Conectado (Anónimo)' : 'Offline'} 
                onClick={() => {}}
            />
            <Row 
                icon={ShieldCheck} 
                label="ID de Usuario" 
                value={user ? user.uid.slice(0, 8) + '...' : '-'} 
                onClick={() => {}}
            />
        </Section>

        <Section title="Copias de Seguridad">
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImportData} 
                accept=".json" 
                className="hidden" 
            />
            <Row 
                icon={Download} 
                label="Exportar Datos (JSON)" 
                onClick={handleExportData}
            />
            <Row 
                icon={Upload} 
                label="Restaurar Copia" 
                onClick={() => fileInputRef.current?.click()}
            />
        </Section>

        <Section title="Datos y Almacenamiento">
            <Row 
                icon={Database} 
                label="Almacenamiento Local" 
                value={cacheSize} 
                onClick={() => {}}
            />
            <Row 
                icon={RefreshCw} 
                label="Recargar Aplicación" 
                onClick={() => window.location.reload()}
            />
            <Row 
                icon={Trash2} 
                label="Borrar todos los datos" 
                danger={true}
                onClick={handleClearData}
            />
        </Section>

        <Section title="Aplicación">
            <Row 
                icon={Smartphone} 
                label="Versión" 
                value="v1.3.0 (Cyber-Organic)" 
                onClick={() => {}}
            />
            <Row 
                icon={Github} 
                label="Licencia" 
                value="MIT" 
                onClick={() => {}}
            />
        </Section>

        <div className="text-center mt-10">
            <p className="text-[10px] text-gray-600 uppercase tracking-widest font-bold">CannaCultivo AI</p>
            <p className="text-[10px] text-gray-700 mt-1">Hecho con 💚 y Tecnología Gemini</p>
        </div>
    </div>
  );
};

export default Settings;
