import React, { useState } from 'react';
import { Task, Workfront } from '../types';
import { AlertTriangle, Plus, CheckCircle, Clock, Check, Calendar, ChevronRight, HardHat, Sparkles } from 'lucide-react';

interface TimelineTabProps {
  tasks: Task[];
  workfronts: Workfront[];
  onUpdateTasks: (updated: Task[]) => void;
  currentDay: number;
  onSetCurrentDay: (day: number) => void;
}

export default function TimelineTab({
  tasks,
  workfronts,
  onUpdateTasks,
  currentDay,
  onSetCurrentDay
}: TimelineTabProps) {
  const [selectedWeek, setSelectedWeek] = useState<number | 'all'>('all');
  const [showAddTask, setShowAddTask] = useState(false);

  // New task form state
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskWeek, setNewTaskWeek] = useState<number>(2);
  const [newTaskDuration, setNewTaskDuration] = useState<number>(5);
  const [newTaskWf, setNewTaskWf] = useState(workfronts[0]?.id || '');
  const [newTaskCritical, setNewTaskCritical] = useState(false);

  // Filter tasks based on week selection
  const filteredTasks = tasks.filter((t) => {
    if (selectedWeek === 'all') return true;
    if (selectedWeek === 1) return t.week === 1;
    if (selectedWeek === 2) return t.week === 2 || t.week === 3;
    if (selectedWeek === 4) return t.week === 4 || t.week === 5;
    if (selectedWeek === 6) return t.week === 6;
    return true;
  });

  const handleToggleStatus = (taskId: string) => {
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        let newStatus: 'pending' | 'in_progress' | 'completed' = 'in_progress';
        let newProgress = t.progress;

        if (t.status === 'pending') {
          newStatus = 'in_progress';
          newProgress = 25;
        } else if (t.status === 'in_progress') {
          newStatus = 'completed';
          newProgress = 100;
        } else {
          newStatus = 'pending';
          newProgress = 0;
        }
        return { ...t, status: newStatus, progress: newProgress };
      }
      return t;
    });
    onUpdateTasks(updated);
  };

  const handleProgressChange = (taskId: string, progressValue: number) => {
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        let status: 'pending' | 'in_progress' | 'completed' = 'in_progress';
        if (progressValue === 0) status = 'pending';
        else if (progressValue === 100) status = 'completed';
        return { ...t, progress: progressValue, status };
      }
      return t;
    });
    onUpdateTasks(updated);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskName.trim()) return;

    const newTask: Task = {
      id: `task_${Date.now()}`,
      name: newTaskName,
      description: newTaskDesc,
      week: newTaskWeek,
      durationDays: newTaskDuration,
      workfrontId: newTaskWf,
      progress: 0,
      status: 'pending',
      isCritical: newTaskCritical
    };

    onUpdateTasks([...tasks, newTask]);

    // reset state
    setNewTaskName('');
    setNewTaskDesc('');
    setNewTaskCritical(false);
    setShowAddTask(false);
  };

  const getWeekName = (w: number) => {
    if (w === 1) return 'Semana 1 (Días 1-7)';
    if (w === 2 || w === 3) return `Semana ${w} (Días 8-21)`;
    if (w === 4 || w === 5) return `Semana ${w} (Días 22-35)`;
    if (w === 6) return 'Semana 6 (Días 36-45)';
    return `Semana ${w}`;
  };

  return (
    <div className="space-y-6" id="timeline-tab">
      {/* Selector de Día del Proyecto */}
      <div className="bg-slate-900 text-white rounded-none p-6 shadow-xl border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <span className="bg-orange-500/10 text-orange-400 font-mono text-xs px-3 py-1 rounded-none border border-orange-500/20 uppercase tracking-widest font-black">
              Plazo de Obra Inamovible
            </span>
            <h3 className="font-display font-black text-2xl mt-1.5 uppercase tracking-tight">
              Día Actual del Proyecto: <span className="text-orange-500">Día {currentDay}</span> de 45
            </h3>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500 uppercase font-mono font-bold tracking-wider">Días Restantes</p>
            <p className="font-display font-black text-3xl text-orange-500">
              {Math.max(0, 45 - currentDay)} Días
            </p>
          </div>
        </div>

        {/* Slider de control de día */}
        <div className="space-y-2">
          <input
            type="range"
            min="1"
            max="45"
            value={currentDay}
            onChange={(e) => onSetCurrentDay(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-850 rounded-none appearance-none cursor-pointer accent-orange-500"
          />
          <div className="flex justify-between text-[11px] font-mono text-slate-500 uppercase font-bold tracking-wider">
            <span>Día 1: Inicio</span>
            <span>Día 15: Pozo / Drywall</span>
            <span>Día 30: A/C / Plafón</span>
            <span>Día 45: Entrega</span>
          </div>
        </div>

        {/* Resumen dinámico según el día */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-500" />
            <span className="font-mono text-xs uppercase tracking-tight">
              Fase actual:{' '}
              <strong className="text-white">
                {currentDay <= 7
                  ? 'Planificación y Demoliciones (Semana 1)'
                  : currentDay <= 21
                  ? 'Perforación de Pozo y Estructuras (Semanas 2-3)'
                  : currentDay <= 35
                  ? 'Climatización y Carpintería Fina (Semanas 4-5)'
                  : 'Acabados, Pruebas y Entrega (Semana 6)'}
              </strong>
            </span>
          </div>
          <button
            onClick={() => {
              // auto-adjust day to specific milestones
              if (currentDay <= 7) onSetCurrentDay(8);
              else if (currentDay <= 21) onSetCurrentDay(22);
              else if (currentDay <= 35) onSetCurrentDay(36);
              else onSetCurrentDay(1);
            }}
            className="text-orange-500 hover:text-orange-400 font-mono font-black uppercase tracking-wider flex items-center gap-1 transition-colors"
          >
            Siguiente Hito de Obra <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filtros por Fase y Botón de Añadir */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedWeek('all')}
            className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider rounded-none border transition-all ${
              selectedWeek === 'all'
                ? 'bg-orange-600 border-orange-600 text-white shadow-sm'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Todas las Fases
          </button>
          <button
            onClick={() => setSelectedWeek(1)}
            className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider rounded-none border transition-all ${
              selectedWeek === 1
                ? 'bg-orange-600 border-orange-600 text-white shadow-sm'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Fase I: Semana 1
          </button>
          <button
            onClick={() => setSelectedWeek(2)}
            className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider rounded-none border transition-all ${
              selectedWeek === 2
                ? 'bg-orange-600 border-orange-600 text-white shadow-sm'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Fase II: Semanas 2-3
          </button>
          <button
            onClick={() => setSelectedWeek(4)}
            className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider rounded-none border transition-all ${
              selectedWeek === 4
                ? 'bg-orange-600 border-orange-600 text-white shadow-sm'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Fase III: Semanas 4-5
          </button>
          <button
            onClick={() => setSelectedWeek(6)}
            className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider rounded-none border transition-all ${
              selectedWeek === 6
                ? 'bg-orange-600 border-orange-600 text-white shadow-sm'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Fase IV: Semana 6
          </button>
        </div>

        <button
          onClick={() => setShowAddTask(true)}
          className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-none text-xs font-mono font-black uppercase tracking-wider flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Registrar Partida de Obra
        </button>
      </div>

      {/* Lista de Partidas Técnicas */}
      <div className="space-y-4">
        {filteredTasks.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-none p-12 text-center">
            <p className="text-slate-400 text-sm font-mono uppercase tracking-wider">No hay partidas técnicas registradas en este período.</p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const wf = workfronts.find((w) => w.id === task.workfrontId);
            const isTaskActiveForCurrentDay =
              (task.week === 1 && currentDay <= 7) ||
              ((task.week === 2 || task.week === 3) && currentDay > 7 && currentDay <= 21) ||
              ((task.week === 4 || task.week === 5) && currentDay > 21 && currentDay <= 35) ||
              (task.week === 6 && currentDay > 35);

            let taskBorderClass = 'border-l-4 border-l-slate-600';
            if (task.isCritical) {
              taskBorderClass = 'border-l-4 border-l-red-500';
            } else if (isTaskActiveForCurrentDay) {
              taskBorderClass = 'border-l-4 border-l-orange-500';
            }

            return (
              <div
                key={task.id}
                className={`bg-slate-900/60 border border-slate-800 rounded-none p-5 hover:bg-slate-900 transition-all duration-300 flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden ${taskBorderClass} ${isTaskActiveForCurrentDay ? 'ring-1 ring-orange-500/30' : ''}`}
              >
                {/* Indicador de activo */}
                {isTaskActiveForCurrentDay && (
                  <div className="absolute top-0 right-0 bg-orange-600 text-white font-mono text-[9px] font-bold px-2.5 py-1 rounded-bl-none uppercase tracking-widest flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                    Ejecución Activa
                  </div>
                )}

                {/* Info de la tarea */}
                <div className="space-y-2 max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-slate-950 text-slate-300 font-mono text-[10px] px-2 py-0.5 rounded-none border border-slate-800 uppercase font-bold tracking-wider">
                      {getWeekName(task.week)}
                    </span>
                    {task.isCritical && (
                      <span className="bg-red-950/40 text-red-400 border border-red-900/60 font-mono text-[10px] px-2 py-0.5 rounded-none flex items-center gap-1 font-black uppercase tracking-wider">
                        <AlertTriangle className="w-3 h-3" /> Ruta Crítica
                      </span>
                    )}
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-950/40 border border-slate-800 px-2 py-0.5 rounded-none">
                      Est. {task.durationDays} días
                    </span>
                  </div>

                  <h4 className="font-display font-black text-white text-base flex items-center gap-2 uppercase tracking-tight">
                    {task.name}
                  </h4>
                  <p className="text-slate-400 text-xs leading-relaxed">{task.description}</p>

                  {/* Responsable Frente */}
                  {wf && (
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-300 bg-slate-950/60 w-fit px-2.5 py-1 rounded-none border border-slate-800">
                      <HardHat className="w-3.5 h-3.5 text-orange-500" />
                      <span>Responsable: <strong className="text-orange-400 font-bold">{wf.name}</strong> ({wf.leader})</span>
                    </div>
                  )}
                </div>

                {/* Controles de Progreso y Estado */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 lg:w-80 shrink-0">
                  {/* Slider de Progreso */}
                  <div className="flex-1 space-y-1 bg-slate-950 p-3 rounded-none border border-slate-800">
                    <div className="flex justify-between text-[11px] font-mono text-slate-400 uppercase font-bold">
                      <span>Avance</span>
                      <strong className="text-orange-500">{task.progress}%</strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={task.progress}
                      onChange={(e) => handleProgressChange(task.id, parseInt(e.target.value))}
                      className="w-full h-1 bg-slate-800 rounded-none appearance-none cursor-pointer accent-orange-500"
                    />
                  </div>

                  {/* Estado de Botón */}
                  <button
                    onClick={() => handleToggleStatus(task.id)}
                    className={`px-4 py-3 rounded-none text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      task.status === 'completed'
                        ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800 hover:bg-emerald-900/20'
                        : task.status === 'in_progress'
                        ? 'bg-orange-950/40 text-orange-400 border border-orange-800 hover:bg-orange-900/20'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    {task.status === 'completed' ? (
                      <>
                        <CheckCircle className="w-4 h-4 text-emerald-450" />
                        <span>Terminado</span>
                      </>
                    ) : task.status === 'in_progress' ? (
                      <>
                        <Clock className="w-4 h-4 text-orange-500 animate-pulse" />
                        <span>En Curso</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-4 h-4 text-slate-500" />
                        <span>Pendiente</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal para agregar partida */}
      {showAddTask && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-900 rounded-none max-w-lg w-full shadow-2xl overflow-hidden border border-slate-800 animate-scale-up">
            <div className="bg-slate-850 text-white p-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-orange-500" />
                <h3 className="font-display font-black text-lg uppercase tracking-tight">Registrar Nueva Partida Técnica</h3>
              </div>
              <button
                onClick={() => setShowAddTask(false)}
                className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 transition-colors text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddTask} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-mono font-semibold text-slate-400 uppercase mb-1">
                  Nombre de la Partida / Actividad
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Colocación de pews en nave central"
                  className="w-full p-3 bg-slate-950 border border-slate-700 text-slate-200 rounded-none text-sm focus:ring-1 focus:ring-orange-500 focus:border-orange-500 focus:outline-none"
                  value={newTaskName}
                  onChange={(e) => setNewTaskName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold text-slate-400 uppercase mb-1">
                  Descripción Técnica
                </label>
                <textarea
                  placeholder="Ej: Anclaje de madera de cedro curada a los pernos embebidos en el piso de concreto..."
                  rows={2}
                  className="w-full p-3 bg-slate-950 border border-slate-700 text-slate-200 rounded-none text-sm focus:ring-1 focus:ring-orange-500 focus:border-orange-500 focus:outline-none"
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-semibold text-slate-400 uppercase mb-1">
                    Fase / Semana Estimada
                  </label>
                  <select
                    className="w-full p-3 bg-slate-950 border border-slate-700 text-slate-200 rounded-none text-sm focus:ring-1 focus:ring-orange-500 focus:outline-none"
                    value={newTaskWeek}
                    onChange={(e) => setNewTaskWeek(parseInt(e.target.value))}
                  >
                    <option value={1}>Semana 1 (Días 1-7)</option>
                    <option value={2}>Semana 2 (Días 8-14)</option>
                    <option value={3}>Semana 3 (Días 15-21)</option>
                    <option value={4}>Semana 4 (Días 22-28)</option>
                    <option value={5}>Semana 5 (Días 29-35)</option>
                    <option value={6}>Semana 6 (Días 36-45)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-semibold text-slate-400 uppercase mb-1">
                    Duración Estimada (Días)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="45"
                    className="w-full p-3 bg-slate-950 border border-slate-700 text-slate-200 rounded-none text-sm focus:ring-1 focus:ring-orange-500 focus:outline-none"
                    value={newTaskDuration}
                    onChange={(e) => setNewTaskDuration(parseInt(e.target.value) || 1)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold text-slate-400 uppercase mb-1">
                  Frente Autónomo Encargado
                </label>
                <select
                  className="w-full p-3 bg-slate-950 border border-slate-700 text-slate-200 rounded-none text-sm focus:ring-1 focus:ring-orange-500 focus:outline-none"
                  value={newTaskWf}
                  onChange={(e) => setNewTaskWf(e.target.value)}
                >
                  {workfronts.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.leader})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 py-2">
                <input
                  type="checkbox"
                  id="newTaskCritical"
                  checked={newTaskCritical}
                  onChange={(e) => setNewTaskCritical(e.target.checked)}
                  className="w-4 h-4 bg-slate-950 border-slate-700 text-orange-600 focus:ring-orange-500 rounded-none"
                />
                <label htmlFor="newTaskCritical" className="text-xs font-mono font-bold uppercase text-red-400 flex items-center gap-1 cursor-pointer">
                  <AlertTriangle className="w-3.5 h-3.5" /> ¿Es parte de la Ruta Crítica de la obra?
                </label>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddTask(false)}
                  className="px-4 py-2 border border-slate-700 rounded-none text-xs font-mono uppercase font-bold text-slate-400 hover:bg-slate-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-none text-xs font-mono font-black uppercase tracking-wider transition-colors"
                >
                  Guardar Partida
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
