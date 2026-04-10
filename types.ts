
export interface Strain {
  name: string;
  seedBank: string; // New field
  type: 'Indica' | 'Sativa' | 'Híbrida' | 'Ruderalis';
  thcLevel: string;
  floweringTime: string;
  difficulty: 'Fácil' | 'Media' | 'Difícil' | 'Media-Difícil' | 'Muy Fácil' | 'Muy Difícil';
  yield: string;
  height: string;
  climate: string;
  description: string;
  tips: string[];
  // New detailed fields
  preferredpH: string;
  feedingLevel: string; // e.g. "Alta", "Media", "Baja"
  bestTraining: string; // e.g. "LST, SCROG"
  terpenes: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Semillas' | 'Fertilizantes' | 'Sustrato' | 'Iluminación' | 'Otros';
  quantity: number;
  unit: string;
  notes?: string;
}

export interface Recipe {
  title: string;
  type: 'Sustrato' | 'Fertilizante' | 'Pesticida' | 'Estimulante';
  ingredients: string[];
  instructions: string[];
  application: string;
}

export interface Technique {
  id: string;
  title: string;
  difficulty: 'Principiante' | 'Intermedio' | 'Avanzado';
  description: string;
  tools: string[];
  steps: string[];
  tips: string[];
  bestFor: string;
}

export interface LogEntry {
  id: string;
  date: number;
  type: 'Riego' | 'Nutrientes' | 'Poda' | 'Defoliación' | 'Pesticida' | 'Nota' | 'Métrica';
  details?: string;
  ph?: number;
  ec?: number;
  temp?: number;
  humidity?: number;
  imageUrl?: string;
}

export interface WateringSchedule {
  enabled: boolean;
  frequencyDays: number;
  amount: number;
  unit: 'ml' | 'L';
}

export interface DailyAdvice {
  advice: string;
  transplantAlert?: string;
  dimmer: string;
  lightDistance: string;
  wateringRecommendation: string;
}

export interface GrowSpace {
  id: string;
  name: string;
  type: 'Indoor' | 'Outdoor';
  lightModel?: string;
  tentSize?: string;
  potSize?: number; // Size in Liters
  
  // New fields for automation
  strainName?: string; // Link to the strain DB
  startDate: number; // Timestamp
  vegDurationWeeks: number; // User preference for photoperiods (default 4)
  
  wateringSchedule?: WateringSchedule;

  // Logs
  logs: LogEntry[];

  // Computed/Cached values
  stage: 'Germinación' | 'Plántula' | 'Vegetación' | 'Floración' | 'Secado';
  day: number;
  
  // Offline caching
  lastAdvice?: {
    date: number; // timestamp
    data: DailyAdvice;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface Reminder {
  id: string;
  title: string;
  date: number;
  completed: boolean;
  type: 'Riego' | 'Nutrientes' | 'Cosecha' | 'Otro';
}

export enum NavTab {
  DASHBOARD = 'dashboard',
  STRAINS = 'strains',
  TECHNIQUES = 'techniques',
  RECIPES = 'recipes',
  INVENTORY = 'inventory',
  CHAT = 'chat',
  SETTINGS = 'settings',
}
