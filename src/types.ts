export interface CanvasItem {
  id: string;
  title: string;
  category: 'propósito' | 'objetivos' | 'equipo' | 'alcance' | 'cronograma' | 'restricciones' | 'riesgos' | 'recursos' | 'criterios';
  content: string[];
  icon: string;
}

export interface Workfront {
  id: string;
  name: string;
  leader: string;
  workersCount: number;
  status: 'active' | 'paused' | 'completed' | 'on_standby';
  safetyCheck: {
    arnes: boolean;
    lineaDeVida: boolean;
    loto: boolean; // lock-out tag-out
    eppBasico: boolean; // casco, botas, etc.
  };
  location: 'interior' | 'exterior' | 'both';
}

export interface Task {
  id: string;
  week: number;
  name: string;
  description: string;
  workfrontId: string; // references Workfront
  durationDays: number;
  progress: number; // 0 to 100
  status: 'pending' | 'in_progress' | 'completed';
  isCritical: boolean;
}

export interface Risk {
  id: string;
  title: string;
  description: string;
  mitigation: string;
  probability: 'Baja' | 'Media' | 'Alta';
  impact: 'Baja' | 'Media' | 'Alta';
  status: 'inactive' | 'mitigated' | 'active_critical';
}

export interface Material {
  id: string;
  name: string;
  quantity: string;
  provider: 'OyM' | 'Procesos Propios';
  status: 'pendiente' | 'entregado' | 'retrasado';
  criticality: 'Alta' | 'Media' | 'Baja';
}

export interface DailyReport {
  id: string;
  date: string;
  dayNumber: number;
  weather: 'Sunny' | 'Overcast' | 'Rainy';
  timeOfDay: 'Morning' | 'Afternoon';
  notes: string;
  completedTasks: string[];
}

export interface Obra {
  id: string;
  name: string;
  deadline: string;
  supervisor: string;
  coordinates: string;
  altitude: string;
  locationQuery: string;
  status: string;
  currentDay: number;
  weather: 'Sunny' | 'Overcast' | 'Rainy';
  timeOfDay: 'Morning' | 'Afternoon';
  createdAt: number;
  
  canvasItems: CanvasItem[];
  workfronts: Workfront[];
  tasks: Task[];
  risks: Risk[];
  materials: Material[];
  logs: DailyReport[];
  qualityCriteria: { id: string; category: string; text: string; verified: boolean }[];
  adminBypass?: string;
}

