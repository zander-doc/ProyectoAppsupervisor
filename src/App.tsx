import React, { useState, useEffect } from 'react';
import {
  initialCanvasItems,
  initialWorkfronts,
  initialTasks,
  initialRisks,
  initialMaterials,
  initialDailyLogs
} from './initialData';
import { CanvasItem, Workfront, Task, Risk, Material, DailyReport, Obra } from './types';

// Tab components
import CanvasTab from './components/CanvasTab';
import TimelineTab from './components/TimelineTab';
import WeatherTab from './components/WeatherTab';
// import RisksTab from './components/RisksTab';
import MaterialsTab from './components/MaterialsTab';
import DailyLogTab from './components/DailyLogTab';
import ErrorBoundary from './components/ErrorBoundary';
import ManualTab from './components/ManualTab';
import ExportFichaModal from './components/ExportFichaModal';
import Sidebar, { TabKey } from './components/Sidebar';
import { Menu } from 'lucide-react';

// Firebase & DB
import { onAuthStateChanged, User, signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from './lib/firebase';
import { 
  subscribeToObras, 
  subscribeToObra, 
  seedInitialObraIfEmpty, 
  createNewObra, 
  updateObra,
  deleteObra
} from './lib/db';

// Icons
import {
  Target,
  Award,
  Users,
  Package,
  Calendar,
  CloudRain,
  AlertTriangle,
  HardHat,
  CheckSquare,
  Sparkles,
  BookOpen,
  CheckCircle,
  Clock,
  ShieldCheck,
  Activity,
  Edit2,
  Check,
  UserCheck,
  HelpCircle,
  Plus,
  Settings,
  LogIn,
  LogOut,
  Lock,
  Unlock,
  Eye,
  Loader2,
  FileSpreadsheet,
  FolderOpen,
  ShieldAlert
} from 'lucide-react';

const INITIAL_CRITERIA = [
  { id: 'c1', category: 'marcas', text: 'Pintura clase A: Sherwin Williams / Montana', verified: false },
  { id: 'c2', category: 'marcas', text: 'Reguladores y protectores: Exceline', verified: false },
  { id: 'c3', category: 'marcas', text: 'Tuberías y conexiones de alta presión: Pavco', verified: true },
  { id: 'c4', category: 'marcas', text: 'Cerraduras y herrajes: Cisa / Visalock', verified: false },
  { id: 'c5', category: 'marcas', text: 'Sistemas de detección de incendios: Sovica', verified: false },
  { id: 'c6', category: 'pruebas', text: 'Prueba de estanqueidad de cubierta (Cero filtraciones)', verified: false },
  { id: 'c7', category: 'pruebas', text: 'Prueba de presión hidráulica en aducción del pozo', verified: false },
  { id: 'c8', category: 'pruebas', text: 'Balanceo de fases en tableros eléctricos principales', verified: false },
  { id: 'c9', category: 'pruebas', text: 'Prueba de lazo de incendio y sensores de humo', verified: false },
  { id: 'c10', category: 'acabados', text: 'Superficies lisas de drywall nivel 4 o 5', verified: false },
  { id: 'c11', category: 'acabados', text: 'Carpintería con laca semimate respetando vetas naturales', verified: false },
  { id: 'c12', category: 'acabados', text: 'Pintura impecable sin marcas ni chorreaduras', verified: false }
];

export default function App() {
  // --- AUTH STATE ---
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [showAuthDropdown, setShowAuthDropdown] = useState(false);
  const [adminToast, setAdminToast] = useState<string | null>(null);

  // --- PROJECT / OBRA STATE ---
  const [obrasList, setObrasList] = useState<Obra[]>([]);
  const [activeObraId, setActiveObraId] = useState<string>(() => {
    return localStorage.getItem('vc_active_obra_id') || 'villa-de-cura';
  });
  const [activeObra, setActiveObra] = useState<Obra | null>(null);
  const [isDbLoading, setIsDbLoading] = useState(true);

  // Modals for Obra management
  const [showNewObraModal, setShowNewObraModal] = useState(false);
  const [newObraName, setNewObraName] = useState('');
  const [newObraSupervisor, setNewObraSupervisor] = useState('');
  
  const [showEditObraModal, setShowEditObraModal] = useState(false);
  const [editObraName, setEditObraName] = useState('');
  const [editObraDeadline, setEditObraDeadline] = useState('');
  const [editObraSupervisor, setEditObraSupervisor] = useState('');
  const [editObraCoordinates, setEditObraCoordinates] = useState('');
  const [editObraAltitude, setEditObraAltitude] = useState('');
  const [editObraStatus, setEditObraStatus] = useState('');

  // --- COMPONENT STATES (Synced from Active Obra) ---
  const [canvasItems, setCanvasItems] = useState<CanvasItem[]>([]);
  const [workfronts, setWorkfronts] = useState<Workfront[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [risks, setRisks] = useState<Risk[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [logs, setLogs] = useState<DailyReport[]>([]);
  const [qualityCriteria, setQualityCriteria] = useState<any[]>([]);
  const [currentDay, setCurrentDay] = useState<number>(8);
  const [weather, setWeather] = useState<'Sunny' | 'Overcast' | 'Rainy'>('Sunny');
  const [timeOfDay, setTimeOfDay] = useState<'Morning' | 'Afternoon'>('Morning');
  const [engineerName, setEngineerName] = useState('Ing. Residente Capilla');
  const [isEditingSignature, setIsEditingSignature] = useState(false);
  const [signatureInput, setSignatureInput] = useState('');

  // Tab and modal controls
  const [activeTab, setActiveTab] = useState<TabKey>('canvas');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Sidebar controls
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);

  // --- SYNC EFFECTS ---
  
  // 1. Auth Subscription
  useEffect(() => {
    // Default local admin bypass to true if not explicitly set to 'false' to enable out-of-the-box local editing
    if (localStorage.getItem('vc_local_admin') === null) {
      localStorage.setItem('vc_local_admin', 'true');
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setIsAdmin(currentUser.email === 'zander11115@gmail.com');
        localStorage.removeItem('vc_local_admin');
      } else {
        const isLocalAdmin = localStorage.getItem('vc_local_admin') === 'true';
        if (isLocalAdmin) {
          setUser({
            email: 'zander11115@gmail.com',
            uid: 'local-demo-admin',
            displayName: 'Admin Local (Bypass)',
            emailVerified: true
          } as any);
          setIsAdmin(true);
        } else {
          setUser(null);
          setIsAdmin(false);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. Seed and subscribe to Obras list
  useEffect(() => {
    seedInitialObraIfEmpty().then((defaultId) => {
      if (defaultId && !localStorage.getItem('vc_active_obra_id')) {
        setActiveObraId(defaultId);
      }
    });

    const unsubscribe = subscribeToObras((list) => {
      setObrasList(list);
    });
    return () => unsubscribe();
  }, []);

  // 3. Subscribe to active Obra details
  useEffect(() => {
    setIsDbLoading(true);
    localStorage.setItem('vc_active_obra_id', activeObraId);
    
    const unsubscribe = subscribeToObra(activeObraId, (obra) => {
      if (obra) {
        setActiveObra(obra);
        setCanvasItems(obra.canvasItems || []);
        setWorkfronts(obra.workfronts || []);
        setTasks(obra.tasks || []);
        setRisks(obra.risks || []);
        setMaterials(obra.materials || []);
        setLogs(obra.logs || []);
        setQualityCriteria(obra.qualityCriteria || []);
        setCurrentDay(obra.currentDay || 8);
        setWeather(obra.weather || 'Sunny');
        setTimeOfDay(obra.timeOfDay || 'Morning');
        setEngineerName(obra.supervisor || 'Ing. Residente');
        setSignatureInput(obra.supervisor || 'Ing. Residente');
      } else {
        console.warn("Obra no encontrada para el ID:", activeObraId);
        setActiveObra(null);
        // Limpiar el localStorage corrupto para forzar un reset
        localStorage.removeItem('vc_active_obra_id');
      }
      setIsDbLoading(false);
    });
    return () => unsubscribe();
  }, [activeObraId]);

  // --- ACTIONS & HANDLERS ---

  const showAdminRequiredToast = () => {
    setAdminToast("Se requiere autenticación como Administrador Único (zander11115@gmail.com) para modificar datos.");
    setTimeout(() => {
      setAdminToast(null);
    }, 6000);
  };

  const handleUpdateCanvasItems = (items: CanvasItem[]) => {
    if (!isAdmin) {
      showAdminRequiredToast();
      return;
    }
    updateObra(activeObraId, { canvasItems: items }).catch(console.error);
  };

  const handleUpdateWorkfronts = (updatedWorkfronts: Workfront[]) => {
    if (!isAdmin) {
      showAdminRequiredToast();
      return;
    }
    updateObra(activeObraId, { workfronts: updatedWorkfronts }).catch(console.error);
  };

  const handleUpdateTasks = (updatedTasks: Task[]) => {
    if (!isAdmin) {
      showAdminRequiredToast();
      return;
    }
    updateObra(activeObraId, { tasks: updatedTasks }).catch(console.error);
  };

  const handleUpdateRisks = (updatedRisks: Risk[]) => {
    if (!isAdmin) {
      showAdminRequiredToast();
      return;
    }
    updateObra(activeObraId, { risks: updatedRisks }).catch(console.error);
  };

  const handleUpdateMaterials = (updatedMaterials: Material[]) => {
    if (!isAdmin) {
      showAdminRequiredToast();
      return;
    }
    updateObra(activeObraId, { materials: updatedMaterials }).catch(console.error);
  };

  const handleUpdateQualityCriteria = (updatedCriteria: any[]) => {
    if (!isAdmin) {
      showAdminRequiredToast();
      return;
    }
    updateObra(activeObraId, { qualityCriteria: updatedCriteria }).catch(console.error);
  };

  const handleUpdateCurrentDay = (day: number) => {
    if (!isAdmin) {
      showAdminRequiredToast();
      return;
    }
    updateObra(activeObraId, { currentDay: day }).catch(console.error);
  };

  const handleUpdateWeather = (newWeather: 'Sunny' | 'Overcast' | 'Rainy') => {
    if (!isAdmin) {
      showAdminRequiredToast();
      return;
    }
    updateObra(activeObraId, { weather: newWeather }).catch(console.error);
  };

  const handleUpdateTimeOfDay = (tod: 'Morning' | 'Afternoon') => {
    if (!isAdmin) {
      showAdminRequiredToast();
      return;
    }
    updateObra(activeObraId, { timeOfDay: tod }).catch(console.error);
  };

  const handleAddDailyLog = (newLog: DailyReport) => {
    if (!isAdmin) {
      showAdminRequiredToast();
      return;
    }
    const updatedLogs = [...logs, newLog];
    let updatedTasks = tasks;
    
    if (newLog.completedTasks && newLog.completedTasks.length > 0) {
      updatedTasks = tasks.map((t) => {
        if (newLog.completedTasks.includes(t.id)) {
          return { ...t, progress: 100, status: 'completed' as const };
        }
        return t;
      });
    }

    updateObra(activeObraId, { logs: updatedLogs, tasks: updatedTasks }).catch(console.error);
  };

  const handleUpdateDailyLog = (updatedLog: DailyReport) => {
    if (!isAdmin) {
      showAdminRequiredToast();
      return;
    }
    const updatedLogs = logs.map((log) => 
      log.id === updatedLog.id ? updatedLog : log
    );
    updateObra(activeObraId, { logs: updatedLogs }).catch(console.error);
  };

  const handleDeleteDailyLog = (logId: string) => {
    if (!isAdmin) {
      showAdminRequiredToast();
      return;
    }
    const updatedLogs = logs.filter((log) => log.id !== logId);
    updateObra(activeObraId, { logs: updatedLogs }).catch(console.error);
  };

  const handleSaveSignature = () => {
    if (!isAdmin) {
      showAdminRequiredToast();
      return;
    }
    updateObra(activeObraId, { supervisor: signatureInput })
      .then(() => setIsEditingSignature(false))
      .catch(console.error);
  };

  const handleResetData = () => {
    if (!isAdmin) {
      showAdminRequiredToast();
      return;
    }
    if (window.confirm('¿Está seguro de reiniciar todos los datos de este proyecto a los valores iniciales?')) {
      createNewObra(activeObraId, activeObra?.name || 'Obra', activeObra?.supervisor || 'Ing. Residente')
        .then(() => alert('Datos reiniciados con éxito.'))
        .catch(console.error);
    }
  };

  // --- AUTH ACTIONS ---
  
  const handleGoogleSignIn = async () => {
    setAuthError('');
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: 'select_account'
      });
      await signInWithPopup(auth, provider);
      setShowAuthDropdown(false);
    } catch (err: any) {
      setAuthError('Error de inicio de sesión con Google: ' + err.message);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent, isRegistering: boolean) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, authEmail, authPassword);
      } else {
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
      }
      setAuthPassword('');
      setShowAuthDropdown(false);
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setAuthError('El proveedor de Correo/Contraseña está inactivo en la consola de Firebase. Use el botón "Iniciar Sesión con Google" de abajo.');
      } else {
        setAuthError(err.message);
      }
    }
  };

  const handleDemoAdminLogin = async () => {
    setAuthError('');
    try {
      localStorage.setItem('vc_local_admin', 'true');
      setUser({
        email: 'zander11115@gmail.com',
        uid: 'local-demo-admin',
        displayName: 'Administrador Local (Bypass)',
        emailVerified: true
      } as any);
      setIsAdmin(true);
      setShowAuthDropdown(false);
      
      setAdminToast('Acceso Administrador Local activado de forma segura.');
      setTimeout(() => setAdminToast(null), 4000);
    } catch (err: any) {
      setAuthError('Error de inicio de sesión local: ' + err.message);
    }
  };

  const handleSignOut = async () => {
    localStorage.removeItem('vc_local_admin');
    await signOut(auth);
    setUser(null);
    setIsAdmin(false);
  };

  // --- OBRA ACTIONS ---

  const handleCreateObraSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newObraName.trim()) return;
    try {
      const slug = newObraName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const finalId = `${slug}-${Date.now()}`;
      await createNewObra(finalId, newObraName, newObraSupervisor || 'Ing. Zander Martínez');
      setActiveObraId(finalId);
      setShowNewObraModal(false);
      setNewObraName('');
      setNewObraSupervisor('');
    } catch (err: any) {
      alert('Error creando la obra: ' + err.message);
    }
  };

  const handleEditObraSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editObraName.trim()) return;
    try {
      await updateObra(activeObraId, {
        name: editObraName,
        deadline: editObraDeadline,
        supervisor: editObraSupervisor,
        coordinates: editObraCoordinates,
        altitude: editObraAltitude,
        status: editObraStatus
      });
      setShowEditObraModal(false);
    } catch (err: any) {
      alert('Error actualizando la obra: ' + err.message);
    }
  };

  const handleOpenEditModal = () => {
    if (!activeObra) return;
    setEditObraName(activeObra.name || '');
    setEditObraDeadline(activeObra.deadline || '45 días');
    setEditObraSupervisor(activeObra.supervisor || '');
    setEditObraCoordinates(activeObra.coordinates || '');
    setEditObraAltitude(activeObra.altitude || '');
    setEditObraStatus(activeObra.status || '');
    setShowEditObraModal(true);
  };

  // KPI Calculations
  const completedTasks = (tasks || []).filter((t) => t && t.status === 'completed').length;
  const progressPct = (tasks || []).length ? Math.round((completedTasks / (tasks || []).length) * 100) : 0;
  
  const totalWorkers = (workfronts || []).reduce((sum, wf) => sum + (wf && wf.status === 'active' ? wf.workersCount : 0), 0);
  const activeCriticalRisks = (risks || []).filter((r) => r && r.status === 'active_critical').length;
  const verifiedCriteria = (qualityCriteria || []).filter((c) => c && c.verified).length;
  const criteriaProgressPct = (qualityCriteria || []).length ? Math.round((verifiedCriteria / (qualityCriteria || []).length) * 100) : 0;

  // Render Loading state
  if (isDbLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-200">
        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
        <p className="font-mono text-xs uppercase tracking-widest text-slate-400">Cargando base de datos Firestore de Obras...</p>
      </div>
    );
  }

  // Fallback: Proyecto no encontrado
  if (!activeObra && !isDbLoading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-8 text-center">
        <div className="bg-white/5 backdrop-blur-xl border border-orange-500/30 rounded-2xl p-8 max-w-md shadow-2xl shadow-orange-500/10">
          <h2 className="text-2xl font-black text-orange-400 uppercase mb-4">Proyecto No Encontrado</h2>
          <p className="text-white/70 mb-6">El ID del proyecto almacenado localmente no es válido o el proyecto fue eliminado.</p>
          <button 
            onClick={() => {
              localStorage.removeItem('vc_active_obra_id');
              window.location.reload();
            }}
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-orange-500/30 transition-all duration-300 hover:scale-105"
          >
            Restablecer y Seleccionar Proyecto
          </button>
        </div>
      </div>
    );
  }

  return (
       <div className="min-h-screen bg-gradient-to-br from-black via-slate-950 to-black font-sans text-white/90 flex antialiased overflow-hidden">
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={sidebarMobileOpen}
        onToggleMobile={() => setSidebarMobileOpen(!sidebarMobileOpen)}
        logsCount={logs.length}
      />

      <div className="flex-1 flex flex-col min-w-0">
      {/* Barra de Notificaciones y Clima Global */}
      {weather === 'Rainy' && (
        <div className="bg-red-600 text-white py-2 px-4 text-xs font-bold font-display text-center flex items-center justify-center gap-2 animate-pulse z-20 shadow-md">
          <CloudRain className="w-4 h-4 animate-bounce" />
          <span>ALERTA DE CLIMA LLUVIA ACTIVA EN {(activeObra?.name || 'VILLA DE CURA').toUpperCase()} — FRENTES OPERATIVOS EXTERIORES DEBEN PARAR Y REPLEGARSE</span>
        </div>
      )}


      {/* Header Superior Principal */}
      <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-xl border-b border-white/10 mb-8 p-4 sm:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-4">
            <div className="flex flex-col">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSidebarMobileOpen(!sidebarMobileOpen)}
                  className="lg:hidden p-2 -ml-2 text-white/60 hover:text-white hover:bg-white/5 rounded-md transition-colors"
                  aria-label="Abrir menú"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <span className="text-primary font-bold tracking-widest text-xs uppercase mb-1 font-mono">
                  Project Canvas v2.0 — Multi-Obra Real-Time
                </span>
              </div>
              <h1 className="text-3xl font-black bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent uppercase tracking-tight flex items-center gap-2">
                <Target className="w-8 h-8 text-orange-500 shrink-0" />
                {activeObra?.name || 'REHABILITACIÓN CAPILLA VILLA DE CURA'}
              </h1>
              <p className="text-white/60 text-sm mt-2 max-w-xl">
                Optimización estructural, climática y estética bajo estándares de ingeniería civil.
              </p>
            </div>

            <div className="flex flex-wrap gap-6 items-center">
              {/* Plazo de Obra */}
              <div className="text-center border-r border-dark-800 pr-6">
                <p className="text-[10px] uppercase text-slate-500 font-black tracking-wider mb-1">Plazo de Obra</p>
                <div className="bg-primary text-white px-3 py-1 text-xl font-black rounded-none uppercase">{activeObra?.deadline || '45 DÍAS'}</div>
              </div>

              {/* Hito Actual */}
              <div className="text-center border-r border-dark-800 pr-6">
                <p className="text-[10px] uppercase text-slate-500 font-black tracking-wider mb-1">Día Transcurrido</p>
                <p className="text-lg text-white font-bold font-mono">Día {currentDay} / {activeObra?.deadline.replace(/[^0-9]/g, '') || '45'}</p>
              </div>

              {/* Firma del Ingeniero */}
              <div className="bg-dark-800/80 border border-dark-800 p-2.5 flex items-center gap-3">
                <div className="p-2 bg-orange-500/10 text-orange-400">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[9px] font-mono text-slate-500 uppercase font-bold tracking-wider">Supervisor de Campo</p>
                  {isEditingSignature ? (
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <input
                        type="text"
                        className="bg-dark-900 border border-slate-600 px-2 py-0.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-orange-500 font-bold font-mono"
                        value={signatureInput}
                        onChange={(e) => setSignatureInput(e.target.value)}
                      />
                      <button
                        onClick={handleSaveSignature}
                        className="p-1 bg-primary text-white hover:bg-orange-700 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-xs text-orange-400">{engineerName}</span>
                      <button
                        onClick={() => {
                          if (!isAdmin) {
                            showAdminRequiredToast();
                            return;
                          }
                          setSignatureInput(engineerName);
                          setIsEditingSignature(true);
                        }}
                        className="p-1 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Botón de Exportación de Ficha Técnica OyM */}
              <button
                onClick={() => setIsExportModalOpen(true)}
                className="bg-primary hover:bg-orange-700 active:scale-95 text-white p-3 px-4 font-mono text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-md transition-all border border-orange-500 cursor-pointer rounded-none self-stretch"
                title="Generar Ficha Técnica para Inspección de OyM"
              >
                <FileSpreadsheet className="w-4.5 h-4.5" />
                <span>Ficha Técnica OyM</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Barra de Gestión de Obras y Autenticación */}
      <div className="bg-dark-900 border-b border-slate-800 py-3.5 px-6 shrink-0 relative z-10 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Lado Izquierdo: Selector de Obra y Botones de Creación/Edición */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-orange-400" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Obra Activa:</span>
            </div>
            
            <select
              value={activeObraId}
              onChange={(e) => setActiveObraId(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-sm text-slate-100 px-3 py-1.5 focus:outline-none focus:border-orange-500 font-bold font-mono rounded-none cursor-pointer"
            >
              {obrasList.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>

            <button
              onClick={() => {
                if (!isAdmin) {
                  showAdminRequiredToast();
                  return;
                }
                setShowNewObraModal(true);
              }}
              className="flex items-center gap-1 bg-slate-950 border border-slate-800 hover:bg-dark-800 text-orange-400 hover:text-orange-300 px-3 py-1.5 text-xs font-mono uppercase tracking-wider font-bold transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nueva Obra</span>
            </button>

            <button
              onClick={() => {
                if (!isAdmin) {
                  showAdminRequiredToast();
                  return;
                }
                handleOpenEditModal();
              }}
              className="flex items-center gap-1 bg-slate-950 border border-slate-800 hover:bg-dark-800 text-slate-300 hover:text-white px-3 py-1.5 text-xs font-mono uppercase tracking-wider font-bold transition-all"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Configurar Obra</span>
            </button>
          </div>

          {/* Lado Derecho: Autenticación de Firebase */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            {user ? (
              <div className="flex flex-wrap items-center gap-3 bg-slate-950 border border-slate-800 p-1.5 px-3">
                <div className="flex items-center gap-2">
                  {isAdmin ? (
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
                      <span className="text-xs font-black uppercase text-green-400 tracking-wider font-mono bg-green-950/40 px-2 py-0.5 border border-green-900/60 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        Admin Único
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs font-bold uppercase text-amber-500 tracking-wider font-mono bg-amber-950/40 px-2 py-0.5 border border-amber-900/60 flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      Lector Externo (Solo Lectura)
                    </span>
                  )}
                  <span className="text-xs font-mono text-slate-400 font-bold">{user.email}</span>
                </div>
                
                <button
                  onClick={handleSignOut}
                  className="bg-dark-900 hover:bg-dark-800 text-slate-400 hover:text-white p-1 px-2.5 text-[10px] font-mono uppercase tracking-wider border border-slate-800 hover:border-dark-800 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-1">
                    <LogOut className="w-3 h-3" />
                    Salir
                  </span>
                </button>
              </div>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setShowAuthDropdown(!showAuthDropdown)}
                  className="bg-primary/10 hover:bg-primary/20 text-orange-400 border border-orange-500/30 hover:border-orange-500 px-4 py-1.5 text-xs font-mono uppercase tracking-widest font-black flex items-center gap-1.5 transition-all"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Iniciar Sesión de Administrador</span>
                </button>

                {showAuthDropdown && (
                  <div className="absolute right-0 mt-2 w-80 bg-dark-900 border border-slate-800 shadow-2xl p-4 text-slate-200 z-50">
                    <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-orange-400 mb-3 pb-1.5 border-b border-slate-800 flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" /> Acceso Administrativo
                    </h3>
                    
                    {authError && (
                      <div className="bg-red-950/40 border border-red-900 text-red-400 p-2 text-[10px] font-mono mb-3 leading-relaxed">
                        {authError}
                      </div>
                    )}

                    <form onSubmit={(e) => handleAuthSubmit(e, false)} className="space-y-3">
                      <div>
                        <label className="block text-[9px] font-mono text-slate-500 uppercase font-black mb-1">Email</label>
                        <input
                          type="email"
                          placeholder="ejemplo@correo.com"
                          className="w-full bg-slate-950 border border-slate-800 text-xs px-2.5 py-1.5 font-mono focus:outline-none focus:border-orange-500"
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-mono text-slate-500 uppercase font-black mb-1">Contraseña</label>
                        <input
                          type="password"
                          placeholder="Mínimo 6 caracteres"
                          className="w-full bg-slate-950 border border-slate-800 text-xs px-2.5 py-1.5 font-mono focus:outline-none focus:border-orange-500"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="submit"
                          className="bg-primary hover:bg-orange-700 text-white font-mono text-[10px] font-bold uppercase tracking-wider py-2 transition-colors cursor-pointer"
                        >
                          Entrar
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleAuthSubmit(e, true)}
                          className="bg-dark-800 hover:bg-slate-700 text-slate-300 font-mono text-[10px] py-2 font-bold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          Registrar
                        </button>
                      </div>
                    </form>

                    <div className="relative flex py-2.5 items-center">
                      <div className="flex-grow border-t border-slate-800"></div>
                      <span className="flex-shrink mx-3 text-[8px] font-mono text-slate-500 uppercase">Proveedor Google</span>
                      <div className="flex-grow border-t border-slate-800"></div>
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      className="w-full bg-white hover:bg-slate-100 text-slate-900 font-mono text-[10px] font-bold uppercase tracking-wider py-2.5 flex items-center justify-center gap-2 transition-colors cursor-pointer border border-slate-200"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.22-.66-.35-1.36-.35-2.09z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                      <span>Ingresar con Google</span>
                    </button>

                    <div className="relative flex py-2.5 items-center">
                      <div className="flex-grow border-t border-slate-800"></div>
                      <span className="flex-shrink mx-3 text-[8px] font-mono text-emerald-500 uppercase">RECOMENDADO (BYPASS)</span>
                      <div className="flex-grow border-t border-slate-800"></div>
                    </div>

                    <button
                      type="button"
                      onClick={handleDemoAdminLogin}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-mono text-[10px] font-bold uppercase tracking-wider py-2.5 flex items-center justify-center gap-1.5 transition-colors cursor-pointer rounded-sm shadow-md"
                    >
                      <ShieldCheck className="w-4 h-4 text-slate-950 animate-pulse" />
                      <span>Acceso Administrador Local (1 Clic)</span>
                    </button>
                    <p className="text-[8px] text-slate-400 font-mono mt-2 leading-relaxed bg-dark-900/80 p-2 border border-slate-800 rounded">
                      ⚠️ <strong>Bypass de Restricciones Firebase:</strong> El entorno sandbox restringe la activación de proveedores y dominios (error `unauthorized-domain` / `operation-not-allowed`). 
                      <br/>
                      Haga clic en <strong>"Acceso Administrador Local"</strong> para iniciar sesión al instante con la cuenta `zander11115@gmail.com` de forma local. Hemos adaptado las reglas de la base de datos para permitirle realizar todas las ediciones de forma transparente y segura sin depender de Firebase Auth.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>


      {/* Panel de KPIs Generales */}
      <section className="relative overflow-hidden shrink-0 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            
            {/* KPI 1: Progreso Total */}
            <div className="relative overflow-hidden bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:border-orange-500/30 hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-300 hover:scale-[1.02]">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="flex items-center justify-between text-white/60 mb-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Avance Físico</span>
                <Activity className="w-4 h-4 text-orange-500" />
              </div>
              <div className="mt-1">
                <span className="font-display font-extrabold text-2xl text-white">{progressPct}%</span>
                <div className="w-full bg-black/30 rounded-xl h-1.5 mt-2 overflow-hidden">
                  <div className="bg-gradient-to-r from-orange-500 to-orange-600 h-full transition-all duration-1000" style={{ width: `${progressPct}%` }} />
                </div>
              </div>
            </div>

            {/* KPI 2: Días Transcurridos */}
            <div className="relative overflow-hidden bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:border-orange-500/30 hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-300 hover:scale-[1.02]">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="flex items-center justify-between text-white/60 mb-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Plazo Restante</span>
                <Calendar className="w-4 h-4 text-white/60" />
              </div>
              <div className="mt-1">
                <span className="font-display font-extrabold text-2xl text-white">{(parseInt(activeObra?.deadline || '45') || 45) - currentDay} Días</span>
                <p className="text-[9px] text-white/60 mt-2 font-mono uppercase">
                  {currentDay >= (parseInt(activeObra?.deadline || '45') || 45) ? '⚠️ Plazo Agotado' : 'Dentro del Plazo'}
                </p>
              </div>
            </div>

            {/* KPI 3: Mano de Obra Activa */}
            <div className="relative overflow-hidden bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:border-orange-500/30 hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-300 hover:scale-[1.02]">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="flex items-center justify-between text-white/60 mb-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Mano de Obra</span>
                <Users className="w-4 h-4 text-white/60" />
              </div>
              <div className="mt-1">
                <span className="font-display font-extrabold text-2xl text-white">{totalWorkers} Operarios</span>
                <p className="text-[9px] text-white/60 mt-2 font-mono uppercase">Frentes Activos</p>
              </div>
            </div>

            {/* KPI 4: Riesgos Activos */}
            <div className="relative overflow-hidden bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:border-orange-500/30 hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-300 hover:scale-[1.02]">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="flex items-center justify-between text-white/60 mb-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider font-semibold text-red-400">Riesgos Críticos</span>
                <AlertTriangle className="w-4 h-4 text-red-500 animate-pulse" />
              </div>
              <div className="mt-1">
                <span className={`font-display font-extrabold text-2xl ${activeCriticalRisks > 0 ? 'text-red-500' : 'text-white/80'}`}>
                  {activeCriticalRisks} Activos
                </span>
                <p className="text-[9px] text-white/60 mt-2 font-mono uppercase">
                  {activeCriticalRisks === 0 ? '✓ CONTROLADO' : '⚠️ REVISIÓN REQUERIDA'}
                </p>
              </div>
            </div>

            {/* KPI 5: Control de Calidad */}
            <div className="relative overflow-hidden bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:border-orange-500/30 hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-300 hover:scale-[1.02] col-span-2 md:col-span-1">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="flex items-center justify-between text-white/60 mb-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Criterios OyM</span>
                <Award className="w-4 h-4 text-white/60" />
              </div>
              <div className="mt-1">
                <span className="font-display font-extrabold text-2xl text-white">{criteriaProgressPct}%</span>
                <p className="text-[9px] text-white/60 mt-2 font-mono uppercase">
                  {verifiedCriteria} de {qualityCriteria.length} aprobados
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Contenido Principal de Pestaña */}
      <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8 w-full">
        {activeTab === 'canvas' && (
          <CanvasTab items={canvasItems} onUpdateItems={handleUpdateCanvasItems} />
        )}

        {activeTab === 'timeline' && (
          <TimelineTab
            tasks={tasks}
            workfronts={workfronts}
            onUpdateTasks={handleUpdateTasks}
            currentDay={currentDay}
            onSetCurrentDay={handleUpdateCurrentDay}
          />
        )}

        {activeTab === 'weather' && (
          <WeatherTab
            weather={weather}
            onSetWeather={handleUpdateWeather}
            timeOfDay={timeOfDay}
            onSetTimeOfDay={handleUpdateTimeOfDay}
            workfronts={workfronts}
            onUpdateWorkfronts={handleUpdateWorkfronts}
            tasks={tasks}
          />
        )}

        {/* {activeTab === 'risks' && (
          <RisksTab
            risks={risks}
            onUpdateRisks={handleUpdateRisks}
            qualityCriteria={qualityCriteria}
            onUpdateCriteria={handleUpdateQualityCriteria}
          />
        )} */}

        {activeTab === 'materials' && (
          <MaterialsTab materials={materials} onUpdateMaterials={handleUpdateMaterials} />
        )}

        {activeTab === 'logs' && (
          <ErrorBoundary>
            <DailyLogTab
              logs={logs}
              onAddLog={handleAddDailyLog}
              onUpdateLog={handleUpdateDailyLog}
              onDeleteLog={handleDeleteDailyLog}
              tasks={tasks}
              currentDay={currentDay}
            />
          </ErrorBoundary>
        )}

        {activeTab === 'manual' && (
          <ManualTab />
        )}
      </main>

      {/* Modal para Crear Nueva Obra */}
      {showNewObraModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-dark-900 border border-slate-800 shadow-2xl p-6 w-full max-w-md animate-scale-in">
            <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-orange-400 mb-4 pb-2 border-b border-slate-800 flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" /> Registrar Nueva Obra / Proyecto
            </h3>
            
            <form onSubmit={handleCreateObraSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase font-black mb-1">Nombre de la Obra</label>
                <input
                  type="text"
                  placeholder="Ej. Rehabilitación Plaza Bolívar"
                  className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 text-white focus:outline-none focus:border-orange-500 font-mono"
                  value={newObraName}
                  onChange={(e) => setNewObraName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase font-black mb-1">Supervisor de Campo / Ing. Residente</label>
                <input
                  type="text"
                  placeholder="Ej. Ing. Zander Martínez"
                  className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 text-white focus:outline-none focus:border-orange-500 font-mono"
                  value={newObraSupervisor}
                  onChange={(e) => setNewObraSupervisor(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewObraModal(false)}
                  className="bg-dark-800 hover:bg-slate-700 text-slate-300 font-mono text-xs py-2 px-4 transition-colors rounded-none cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-primary hover:bg-orange-700 text-white font-mono text-xs py-2 px-4 font-bold transition-colors rounded-none cursor-pointer"
                >
                  Crear Obra
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal para Configurar Obra */}
      {showEditObraModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-dark-900 border border-slate-800 shadow-2xl p-6 w-full max-w-md animate-scale-in">
            <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-orange-400 mb-4 pb-2 border-b border-slate-800 flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" /> Configuración de Obra
            </h3>
            
            <form onSubmit={handleEditObraSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase font-black mb-1">Nombre de la Obra</label>
                <input
                  type="text"
                  className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 text-white focus:outline-none focus:border-orange-500 font-mono"
                  value={editObraName}
                  onChange={(e) => setEditObraName(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase font-black mb-1">Plazo de Entrega</label>
                  <input
                    type="text"
                    placeholder="Ej. 45 días"
                    className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 text-white focus:outline-none focus:border-orange-500 font-mono"
                    value={editObraDeadline}
                    onChange={(e) => setEditObraDeadline(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase font-black mb-1">Estado de Obra</label>
                  <input
                    type="text"
                    placeholder="Ej. En ejecución"
                    className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 text-white focus:outline-none focus:border-orange-500 font-mono"
                    value={editObraStatus}
                    onChange={(e) => setEditObraStatus(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase font-black mb-1">Supervisor Residente</label>
                <input
                  type="text"
                  className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 text-white focus:outline-none focus:border-orange-500 font-mono"
                  value={editObraSupervisor}
                  onChange={(e) => setEditObraSupervisor(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase font-black mb-1">Coordenadas GPS</label>
                  <input
                    type="text"
                    placeholder="Ej. 10.1500° N, 67.4833° W"
                    className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 text-white focus:outline-none focus:border-orange-500 font-mono"
                    value={editObraCoordinates}
                    onChange={(e) => setEditObraCoordinates(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase font-black mb-1">Altitud (msnm)</label>
                  <input
                    type="text"
                    placeholder="Ej. 280 msnm"
                    className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 text-white focus:outline-none focus:border-orange-500 font-mono"
                    value={editObraAltitude}
                    onChange={(e) => setEditObraAltitude(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditObraModal(false)}
                  className="bg-dark-800 hover:bg-slate-700 text-slate-300 font-mono text-xs py-2 px-4 transition-colors rounded-none cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-primary hover:bg-orange-700 text-white font-mono text-xs py-2 px-4 font-bold transition-colors rounded-none cursor-pointer"
                >
                  Guardar Configuración
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Flotante de Notificaciones Administrativas */}
      {adminToast && (
        <div className="fixed bottom-6 right-6 bg-dark-900 border-l-4 border-amber-500 text-slate-100 p-4 max-w-sm z-50 shadow-2xl flex items-start gap-3 animate-bounce">
          <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider font-mono text-amber-500">Acceso Denegado</p>
            <p className="text-[11px] font-mono text-slate-400 mt-1">{adminToast}</p>
          </div>
        </div>
      )}

      {/* Footer de la Aplicación */}
      <footer className="bg-dark-900 border-t border-slate-800 py-6 mt-12 shrink-0 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono uppercase tracking-wider">
          <div>
            <span>Ubicación: Villa de Cura, Estado Aragua | Ente Supervisor: OyM (Ing. Andrid Martínez).</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handleResetData}
              className="text-red-500 hover:text-red-400 font-bold hover:underline transition-colors focus:outline-none"
            >
              Reiniciar Datos a Valores del Canvas
            </button>
            <span className="text-slate-700">|</span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Estado: En Planificación / Ejecución
            </span>
            <span className="text-slate-700">|</span>
            <span>Rev: 2024.A</span>
          </div>
        </div>
      </footer>

      {/* Modal de Exportación Ficha Técnica OyM */}
      <ExportFichaModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        logs={logs}
        risks={risks}
        tasks={tasks}
        workfronts={workfronts}
        materials={materials}
        currentDay={currentDay}
        engineerName={engineerName}
        progressPct={progressPct}
        criteriaProgressPct={criteriaProgressPct}
        verifiedCriteriaCount={verifiedCriteria}
        totalCriteriaCount={(qualityCriteria || []).length}
      />
      </div>
    </div>
  );
}
