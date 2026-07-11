import React, { useState } from 'react';
import { DailyReport, Task } from '../types';
import { FileText, Plus, Calendar, CloudRain, Sun, Cloud, Clock, Check, Sparkles, BookOpen } from 'lucide-react';

interface DailyLogTabProps {
  logs: DailyReport[];
  onAddLog: (newLog: DailyReport) => void;
  tasks: Task[];
  currentDay: number;
}

export default function DailyLogTab({ logs, onAddLog, tasks, currentDay }: DailyLogTabProps) {
  const [showForm, setShowForm] = useState(false);
  const [notes, setNotes] = useState('');
  const [weather, setWeather] = useState<'Sunny' | 'Overcast' | 'Rainy'>('Sunny');
  const [timeOfDay, setTimeOfDay] = useState<'Morning' | 'Afternoon'>('Morning');
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) return;

    const newLog: DailyReport = {
      id: `log_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      dayNumber: currentDay,
      weather,
      timeOfDay,
      notes,
      completedTasks: selectedTasks
    };

    onAddLog(newLog);
    setNotes('');
    setSelectedTasks([]);
    setShowForm(false);
  };

  const handleToggleTaskSelection = (taskId: string) => {
    if (selectedTasks.includes(taskId)) {
      setSelectedTasks(selectedTasks.filter((id) => id !== taskId));
    } else {
      setSelectedTasks([...selectedTasks, taskId]);
    }
  };

  const getWeatherIcon = (w: 'Sunny' | 'Overcast' | 'Rainy') => {
    if (w === 'Sunny') return <Sun className="w-4 h-4 text-amber-500 animate-spin-slow" />;
    if (w === 'Overcast') return <Cloud className="w-4 h-4 text-slate-400" />;
    return <CloudRain className="w-4 h-4 text-blue-500" />;
  };

  const getWeatherName = (w: 'Sunny' | 'Overcast' | 'Rainy') => {
    if (w === 'Sunny') return 'Soleado';
    if (w === 'Overcast') return 'Nublado';
    return 'Lluvioso';
  };

  return (
    <div className="space-y-6" id="daily-log-tab">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-black text-lg text-white uppercase tracking-tight">
            Bitácora Diaria de Obra (Resident Diary)
          </h3>
          <p className="text-xs text-slate-500 font-mono">
            Registro cronológico de novedades, avances de campo y control climático.
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-none text-xs font-mono font-black uppercase tracking-wider flex items-center gap-2 shadow-sm transition-colors self-start"
        >
          {showForm ? (
            'Cerrar Formulario'
          ) : (
            <>
              <Plus className="w-4 h-4" /> Escribir Reporte Diario
            </>
          )}
        </button>
      </div>

      {/* Formulario de Registro */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-none p-6 shadow-md space-y-4 animate-scale-up">
          <div className="flex items-center gap-2 text-orange-500 font-display font-black text-sm mb-2 pb-2 border-b border-slate-800 uppercase tracking-wider">
            <Sparkles className="w-5 h-5 text-orange-500" />
            <span>Formulario del Reporte: Día {currentDay} del Proyecto</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Clima de la jornada */}
            <div className="space-y-1.5">
              <label className="block text-xs font-mono font-bold text-slate-400 uppercase">
                Estado Climático Dominante
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Sunny', 'Overcast', 'Rainy'] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWeather(w)}
                    className={`p-3 rounded-none border text-xs font-mono font-bold uppercase flex flex-col items-center gap-1.5 transition-all ${
                      weather === w
                        ? 'border-orange-500 bg-slate-800 text-white'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-750'
                    }`}
                  >
                    {getWeatherIcon(w)}
                    {getWeatherName(w)}
                  </button>
                ))}
              </div>
            </div>

            {/* Turno */}
            <div className="space-y-1.5">
              <label className="block text-xs font-mono font-bold text-slate-400 uppercase">
                Turno Registrado
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['Morning', 'Afternoon'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTimeOfDay(t)}
                    className={`p-3 rounded-none border text-xs font-mono font-bold uppercase flex flex-col items-center gap-1.5 transition-all ${
                      timeOfDay === t
                        ? 'border-orange-500 bg-slate-800 text-white'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-750'
                    }`}
                  >
                    <Clock className="w-4 h-4 text-orange-500" />
                    {t === 'Morning' ? 'Mañana (7 - 12)' : 'Tarde (12 - 5)'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Notas */}
          <div>
            <label className="block text-xs font-mono font-bold text-slate-400 uppercase mb-1">
              Notas de Campo, Novedades e Incidentes
            </label>
            <textarea
              required
              rows={4}
              placeholder="Ej: El Frente 2 de albañilería avanzó con la preparación de la pared exterior de la capilla. En la tarde hubo nubosidad pesada pero no llovió, por lo que pudimos continuar..."
              className="w-full p-3.5 bg-slate-950 border border-slate-700 text-slate-200 rounded-none text-sm focus:ring-1 focus:ring-orange-500 focus:outline-none placeholder-slate-600"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {/* Tareas que avanzaron */}
          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-400 uppercase">
              Seleccionar Partidas que Avanzaron / Culminaron Hoy
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-40 overflow-y-auto p-2 bg-slate-950 rounded-none border border-slate-800">
              {tasks.map((t) => {
                const isSelected = selectedTasks.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleToggleTaskSelection(t.id)}
                    className={`p-2 px-3 rounded-none border text-left text-xs transition-all flex items-center justify-between ${
                      isSelected
                        ? 'border-orange-500 bg-slate-800 text-white font-bold'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span className="truncate">{t.name}</span>
                    <div className={`p-0.5 rounded-none border ${
                      isSelected ? 'bg-orange-600 text-white border-orange-600' : 'bg-slate-900 border-slate-850'
                    }`}>
                      {isSelected ? <Check className="w-3 h-3" /> : <div className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-slate-700 rounded-none text-xs font-mono uppercase font-bold text-slate-400 hover:bg-slate-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-none text-xs font-mono font-black uppercase tracking-wider transition-colors"
            >
              Registrar en Bitácora
            </button>
          </div>
        </form>
      )}

      {/* Listado Cronológico de Bitácoras Pasadas */}
      <div className="space-y-4">
        {logs.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-none p-12 text-center text-slate-500">
            <BookOpen className="w-12 h-12 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 text-sm font-mono">La bitácora de obra está vacía. Registra la primera novedad de campo.</p>
          </div>
        ) : (
          [...logs].reverse().map((log) => {
            return (
              <div key={log.id} className="bg-slate-900 border border-slate-800 rounded-none p-5 hover:bg-slate-900/90 transition-all flex flex-col md:flex-row items-start gap-5">
                {/* Badge de fecha y día */}
                <div className="md:w-32 shrink-0 bg-slate-950 border border-slate-800 p-3 rounded-none text-center space-y-1">
                  <span className="block font-mono font-black text-orange-500 text-sm">DÍA {log.dayNumber}</span>
                  <span className="block text-[10px] font-mono text-slate-500">{log.date}</span>
                  <div className="pt-2 border-t border-slate-850 flex items-center justify-center gap-1.5 text-[10px] font-mono font-semibold text-slate-300">
                    {getWeatherIcon(log.weather)}
                    <span>{getWeatherName(log.weather).toUpperCase()}</span>
                  </div>
                  <div className="text-[9px] font-mono text-slate-400 mt-1 uppercase">
                    {log.timeOfDay === 'Morning' ? 'Turno Mañana' : 'Turno Tarde'}
                  </div>
                </div>

                {/* Contenido */}
                <div className="flex-1 space-y-3 w-full">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-orange-500" />
                    <h4 className="font-display font-black text-sm text-white uppercase tracking-tight">
                      Reporte Técnico de Obra
                    </h4>
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed font-sans whitespace-pre-line bg-slate-950 p-3 rounded-none border border-slate-850/60">
                    {log.notes}
                  </p>

                  {/* Log de tareas asociadas */}
                  {log.completedTasks && log.completedTasks.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-bold">
                        Hitos / Partidas cubiertas en esta jornada:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {log.completedTasks.map((tId) => {
                          const matchingTask = tasks.find((t) => t.id === tId);
                          return (
                            <span key={tId} className="bg-slate-950 text-orange-400 text-[10px] font-mono font-bold px-2 py-0.5 rounded-none border border-slate-850 flex items-center gap-1">
                              <Check className="w-3 h-3 text-orange-500" />
                              {matchingTask ? matchingTask.name : 'Actividad General'}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
