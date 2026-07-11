import React, { useState } from 'react';
import { Workfront, Task } from '../types';
import {
  Sun,
  Cloud,
  CloudRain,
  Clock,
  AlertTriangle,
  Check,
  Shield,
  ShieldCheck,
  Users,
  Briefcase,
  ExternalLink,
  MapPin,
  RefreshCw
} from 'lucide-react';

interface WeatherTabProps {
  weather: 'Sunny' | 'Overcast' | 'Rainy';
  onSetWeather: (w: 'Sunny' | 'Overcast' | 'Rainy') => void;
  timeOfDay: 'Morning' | 'Afternoon';
  onSetTimeOfDay: (t: 'Morning' | 'Afternoon') => void;
  workfronts: Workfront[];
  onUpdateWorkfronts: (updated: Workfront[]) => void;
  tasks: Task[];
}

export default function WeatherTab({
  weather,
  onSetWeather,
  timeOfDay,
  onSetTimeOfDay,
  workfronts,
  onUpdateWorkfronts,
  tasks
}: WeatherTabProps) {
  const [isSatellite, setIsSatellite] = useState(true);

  const handleToggleSafety = (wfId: string, item: 'arnes' | 'lineaDeVida' | 'loto' | 'eppBasico') => {
    const updated = (workfronts || []).map((w) => {
      if (w.id === wfId) {
        const currentSafety = w.safetyCheck || { eppBasico: false, arnes: false, lineaDeVida: false, loto: false };
        const nextSafety = { ...currentSafety, [item]: !currentSafety[item] };
        return { ...w, safetyCheck: nextSafety };
      }
      return w;
    });
    onUpdateWorkfronts(updated);
  };

  const handleUpdateStatus = (wfId: string, status: 'active' | 'paused' | 'completed' | 'on_standby') => {
    const updated = (workfronts || []).map((w) => (w.id === wfId ? { ...w, status } : w));
    onUpdateWorkfronts(updated);
  };

  const handleUpdateWorkers = (wfId: string, count: number) => {
    const updated = (workfronts || []).map((w) => (w.id === wfId ? { ...w, workersCount: Math.max(1, count) } : w));
    onUpdateWorkfronts(updated);
  };

  // Compute smart scheduling suggestions
  const getSmartAdvisory = () => {
    if (weather === 'Rainy') {
      return {
        title: '🔴 ALERTA DE LLUVIA ACTIVA: PROTOCOLO DE REPLIEGUE',
        class: 'bg-rose-50 border-rose-200 text-rose-800',
        icon: <CloudRain className="w-6 h-6 text-rose-600 animate-bounce" />,
        text: 'La lluvia en Villa de Cura detiene trabajos húmedos exteriores. Detener pintura y vaciado de concreto en fachadas/drenajes de inmediato. Ordenar al Frente de Techado y Fachada suspender labores externas y trasladar personal al interior de la capilla para apoyar en lijado, colocación de perfiles de drywall, y limpieza de áreas interiores. Asegurar que las lonas protectoras estén ancladas en la fachada.'
      };
    }

    if (timeOfDay === 'Afternoon') {
      if (weather === 'Overcast') {
        return {
          title: '🟡 ADVERTENCIA CLIMÁTICA POR TARDE NUBLADA',
          class: 'bg-amber-50 border-amber-200 text-amber-800',
          icon: <Cloud className="w-6 h-6 text-amber-600" />,
          text: 'Riesgo inminente de chaparrón vespertino. Mantener los frentes de altura (Techado) listos para resguardo. No iniciar vaciados de mortero o colocación de tablillas de arcilla que requieran más de 2 horas de secado. Priorizar la preparación de materiales en áreas techadas.'
        };
      }
      return {
        title: '🔵 PROTOCOLO DE TARDE SOLERADA / SECA',
        class: 'bg-indigo-50 border-indigo-200 text-indigo-900',
        icon: <Clock className="w-6 h-6 text-indigo-600" />,
        text: 'Por régimen de planificación de clima de Villa de Cura, la tarde se dedica idealmente a acabados interiores y drywall. Sin embargo, dado que está soleado, se autoriza extender la jornada exterior de albañilería un 50% para acelerar el revestimiento de tablillas. Monitorear hidratación de las cuadrillas.'
      };
    }

    // Morning and Sunny or Overcast
    return {
      title: '🟢 CONDICIONES ÓPTIMAS DE TRABAJO EXTERIOR (MAÑANA)',
      class: 'bg-emerald-50 border-emerald-200 text-emerald-800',
      icon: <Sun className="w-6 h-6 text-emerald-600 animate-spin-slow" />,
      text: 'Ventana climática de oro (7:00 AM - 12:30 PM). Exigir máximo rendimiento en la perforadora del pozo profundo, impermeabilización de la cubierta, y vaciado de concreto para canales de drenaje. Toda la mano de obra exterior disponible debe estar activa antes de las lluvias vespertinas.'
    };
  };

  const advisory = getSmartAdvisory();

  // Calculate safety score of each workfront
  const getSafetyScore = (wf: Workfront) => {
    let checked = 0;
    let total = 2; // EPP and either LOTO or heights
    
    const safety = wf.safetyCheck || { eppBasico: false, arnes: false, lineaDeVida: false, loto: false };
    if (safety.eppBasico) checked++;
    
    const needsHeights = wf.id === 'wf_techado' || wf.id === 'wf_albañileria' || wf.id === 'wf_pintura';
    const needsLoto = wf.id === 'wf_electricidad' || wf.id === 'wf_pozo';

    if (needsHeights) {
      total = 3;
      if (safety.arnes) checked++;
      if (safety.lineaDeVida) checked++;
    } else if (needsLoto) {
      total = 2;
      if (safety.loto) checked++;
    } else {
      total = 1;
    }

    return Math.round((checked / total) * 100);
  };

  return (
    <div className="space-y-6" id="weather-tab">
      {/* Grid Superior: Control Climático y Ubicación de la Obra */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel de Control de Simulación Climática */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-none p-6 shadow-sm space-y-6 flex flex-col justify-between">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div>
              <h3 className="font-display font-black text-lg text-white uppercase tracking-tight">
                Coordinador de Trabajo Clima-Consciente
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                Ajusta las variables climáticas de Villa de Cura para ver las recomendaciones del plan operativo.
              </p>
            </div>

            {/* Variables de control */}
            <div className="flex flex-wrap items-center gap-4">
              {/* Horario */}
              <div className="flex bg-slate-950 p-1 rounded-none border border-slate-800">
                <button
                  onClick={() => onSetTimeOfDay('Morning')}
                  className={`px-3 py-1.5 rounded-none text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                    timeOfDay === 'Morning'
                      ? 'bg-slate-800 text-white border-l-2 border-orange-500'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 text-orange-500" />
                  Mañana (7:00 AM)
                </button>
                <button
                  onClick={() => onSetTimeOfDay('Afternoon')}
                  className={`px-3 py-1.5 rounded-none text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                    timeOfDay === 'Afternoon'
                      ? 'bg-slate-800 text-white border-l-2 border-orange-500'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 text-orange-400" />
                  Tarde (12:30 PM)
                </button>
              </div>

              {/* Clima */}
              <div className="flex bg-slate-950 p-1 rounded-none border border-slate-800">
                <button
                  onClick={() => onSetWeather('Sunny')}
                  className={`p-1.5 px-3 rounded-none text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1 transition-all ${
                    weather === 'Sunny' ? 'bg-orange-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Soleado
                </button>
                <button
                  onClick={() => onSetWeather('Overcast')}
                  className={`p-1.5 px-3 rounded-none text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1 transition-all ${
                    weather === 'Overcast' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Nublado
                </button>
                <button
                  onClick={() => onSetWeather('Rainy')}
                  className={`p-1.5 px-3 rounded-none text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1 transition-all ${
                    weather === 'Rainy' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Lluvia
                </button>
              </div>
            </div>
          </div>

          {/* Recomendación Dinámica del Algoritmo */}
          <div className={`p-5 rounded-none border flex items-start gap-4 transition-all duration-300 bg-slate-950/80 ${
            weather === 'Rainy'
              ? 'border-red-900 text-red-200'
              : weather === 'Overcast'
              ? 'border-amber-900 text-amber-200'
              : 'border-slate-800 text-slate-200'
          }`}>
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-none shrink-0">{advisory.icon}</div>
            <div className="space-y-1.5">
              <h4 className="font-display font-black text-sm tracking-wide uppercase text-orange-500">
                {advisory.title}
              </h4>
              <p className="text-xs leading-relaxed text-slate-300">{advisory.text}</p>
            </div>
          </div>
        </div>

        {/* Ubicación en Tiempo Real (Google Maps) */}
        <div className="bg-slate-900 border border-slate-800 rounded-none p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-xs text-white uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-orange-500" />
                Ubicación de la Obra
              </h3>
              <p className="text-[10px] text-slate-500 font-mono">
                Iglesia San Luis Rey, Villa de Cura
              </p>
            </div>
            <span className="bg-emerald-950/50 text-emerald-400 border border-emerald-900 px-1.5 py-0.5 rounded-none text-[9px] font-mono font-bold uppercase tracking-wider animate-pulse">
              ● EN VIVO
            </span>
          </div>

          {/* Iframe del Mapa */}
          <div className="relative w-full h-44 bg-slate-950 border border-slate-800">
            <iframe
              src={`https://maps.google.com/maps?q=Iglesia%20San%20Luis%20Rey%2C%20Villa%20de%20Cura%2C%20Aragua&t=${isSatellite ? 'k' : ''}&z=17&ie=UTF8&iwloc=&output=embed`}
              className="w-full h-full border-0 grayscale hover:grayscale-0 transition-all duration-500"
              allowFullScreen={false}
              loading="lazy"
              title="Geolocalización de la Obra"
            />
            <div className="absolute top-2 right-2 flex gap-1.5">
              <button
                onClick={() => setIsSatellite(!isSatellite)}
                className="px-2 py-1 bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-[9px] font-mono font-bold uppercase text-white rounded-none cursor-pointer"
              >
                {isSatellite ? 'Plano' : 'Satelital'}
              </button>
            </div>
          </div>

          {/* Datos Técnicos */}
          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-400 bg-slate-950 p-3 border border-slate-850">
            <div>
              <span className="text-slate-500 block">COORDENADAS:</span>
              <strong className="text-slate-300 font-bold">10.0236° N, 67.4854° W</strong>
            </div>
            <div>
              <span className="text-slate-500 block">ALTITUD:</span>
              <strong className="text-slate-300 font-bold">522 m s. n. m.</strong>
            </div>
            <div className="col-span-2 border-t border-slate-900 pt-1.5 mt-1.5">
              <span className="text-slate-500 block">ESTADO:</span>
              <strong className="text-orange-400 font-black">REHABILITACIÓN PATRIMONIAL</strong>
            </div>
          </div>

          {/* Botones de acción */}
          <a
            href="https://maps.app.goo.gl/7Qs3pvP9g586VSKm7"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-orange-600 hover:bg-orange-700 active:scale-95 text-white text-center py-2 px-3 font-mono text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all border border-orange-500 cursor-pointer rounded-none"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Abrir en Google Maps</span>
          </a>
        </div>
      </div>

      {/* Listado de 7 Frentes de Trabajo y su Control de Seguridad */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-black text-lg text-white uppercase tracking-tight">
              Frentes Autónomos de Trabajo ({workfronts.length})
            </h3>
            <p className="text-xs text-slate-500 font-mono">
              Monitoreo diario de personal, localización operativa y cumplimiento de políticas de seguridad.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs bg-slate-950 text-slate-300 border border-slate-800 px-3 py-1.5 rounded-none font-mono">
            <Users className="w-4 h-4 text-orange-500" />
            <span>Total Mano Obra: <strong className="text-white font-bold">{workfronts.reduce((acc, curr) => acc + curr.workersCount, 0)}</strong></span>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {(workfronts || []).map((wf) => {
            const safety = wf.safetyCheck || { eppBasico: false, arnes: false, lineaDeVida: false, loto: false };
            const safetyPct = getSafetyScore(wf);
            const needsHeights = wf.id === 'wf_techado' || wf.id === 'wf_albañileria' || wf.id === 'wf_pintura';
            const needsLoto = wf.id === 'wf_electricidad' || wf.id === 'wf_pozo';

            // Check if there is an active safety violation
            const heightsViolation = needsHeights && (!safety.arnes || !safety.lineaDeVida);
            const lotoViolation = needsLoto && !safety.loto;
            const hasViolation = (heightsViolation || lotoViolation) && wf.status === 'active';

            return (
              <div
                key={wf.id}
                className={`bg-slate-900 border rounded-none p-5 hover:bg-slate-900/90 transition-all duration-300 flex flex-col justify-between ${
                  hasViolation ? 'border-red-600 ring-1 ring-red-500/20' : 'border-slate-850'
                }`}
              >
                {/* Cabecera del Frente */}
                <div className="flex items-start justify-between gap-4 border-b border-slate-850 pb-3">
                  <div className="space-y-1">
                    <h4 className="font-display font-black text-white text-base uppercase tracking-tight">{wf.name}</h4>
                    <p className="text-xs text-slate-400 flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5 text-orange-500" />
                      Líder de Frente: <strong className="text-slate-300">{wf.leader}</strong>
                    </p>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-none text-[10px] font-mono font-bold uppercase mt-1 ${
                      wf.location === 'exterior'
                        ? 'bg-amber-950/50 text-amber-400 border border-amber-900'
                        : wf.location === 'interior'
                        ? 'bg-sky-950/50 text-sky-450 border border-sky-900'
                        : 'bg-indigo-950/50 text-indigo-400 border border-indigo-900'
                    }`}>
                      <MapPin className="w-3 h-3" /> Zona: {wf.location.toUpperCase()}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className={`px-2.5 py-1 rounded-none text-[10px] font-mono font-bold uppercase ${
                      wf.status === 'active'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-900'
                        : wf.status === 'on_standby'
                        ? 'bg-amber-950 text-amber-400 border border-amber-900 animate-pulse'
                        : wf.status === 'paused'
                        ? 'bg-red-950 text-red-450 border border-red-900'
                        : 'bg-slate-950 text-slate-450 border border-slate-850'
                    }`}>
                      {wf.status === 'active'
                        ? 'Operativo'
                        : wf.status === 'on_standby'
                        ? 'Standby Clima'
                        : wf.status === 'paused'
                        ? 'Detenido'
                        : 'Completado'}
                    </span>
                    <div className="mt-2.5 flex items-center gap-1.5 justify-end">
                      <label className="text-[10px] font-mono text-slate-500">Trabajadores:</label>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        className="w-12 text-center p-1 bg-slate-950 border border-slate-800 text-slate-200 rounded-none text-xs font-mono font-bold focus:ring-1 focus:ring-orange-500"
                        value={wf.workersCount}
                        onChange={(e) => handleUpdateWorkers(wf.id, parseInt(e.target.value) || 1)}
                      />
                    </div>
                  </div>
                </div>

                {/* Checklist de Seguridad de Campo */}
                <div className="py-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono uppercase font-bold text-slate-400 flex items-center gap-1">
                      <Shield className="w-4 h-4 text-orange-500" />
                      Seguridad de Campo
                    </span>
                    <span className={`font-mono font-bold px-1.5 py-0.5 rounded-none text-[10px] border ${
                      safetyPct === 100
                        ? 'bg-emerald-950/60 text-emerald-400 border-emerald-900'
                        : safetyPct >= 50
                        ? 'bg-amber-950/60 text-amber-400 border-amber-900'
                        : 'bg-red-950/60 text-red-450 border-red-900'
                    }`}>
                      {safetyPct}% Seguro
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {/* EPP Basico - para todos */}
                    <button
                      onClick={() => handleToggleSafety(wf.id, 'eppBasico')}
                      className={`px-3 py-1.5 rounded-none text-[10px] font-mono font-bold uppercase border flex items-center gap-1 transition-all ${
                        safety.eppBasico
                          ? 'bg-orange-600 text-white border-orange-600'
                          : 'bg-slate-950 text-slate-500 border-slate-850 hover:border-slate-800'
                      }`}
                    >
                      {safety.eppBasico && <Check className="w-3 h-3 text-emerald-400 font-bold" />}
                      EPP Básico (Casco/Botas)
                    </button>

                    {/* Alturas - solo para frentes de altura */}
                    {needsHeights && (
                      <>
                        <button
                          onClick={() => handleToggleSafety(wf.id, 'arnes')}
                          className={`px-3 py-1.5 rounded-none text-[10px] font-mono font-bold uppercase border flex items-center gap-1 transition-all ${
                            safety.arnes
                              ? 'bg-orange-600 text-white border-orange-600'
                              : 'bg-slate-950 text-slate-500 border-slate-850 hover:border-slate-800'
                          }`}
                        >
                          {safety.arnes && <Check className="w-3 h-3 text-emerald-400 font-bold" />}
                          Arnés de Seguridad
                        </button>
                        <button
                          onClick={() => handleToggleSafety(wf.id, 'lineaDeVida')}
                          className={`px-3 py-1.5 rounded-none text-[10px] font-mono font-bold uppercase border flex items-center gap-1 transition-all ${
                            safety.lineaDeVida
                              ? 'bg-orange-600 text-white border-orange-600'
                              : 'bg-slate-950 text-slate-500 border-slate-850 hover:border-slate-800'
                          }`}
                        >
                          {safety.lineaDeVida && <Check className="w-3 h-3 text-emerald-400 font-bold" />}
                          Línea de Vida
                        </button>
                      </>
                    )}

                    {/* LOTO - solo para electricidad / pozo maquinaria */}
                    {needsLoto && (
                      <button
                        onClick={() => handleToggleSafety(wf.id, 'loto')}
                        className={`px-3 py-1.5 rounded-none text-[10px] font-mono font-bold uppercase border flex items-center gap-1 transition-all ${
                          safety.loto
                            ? 'bg-orange-600 text-white border-orange-600'
                            : 'bg-slate-950 text-slate-500 border-slate-850 hover:border-slate-800'
                        }`}
                      >
                        {safety.loto && <Check className="w-3 h-3 text-emerald-400 font-bold" />}
                        Bloqueo LOTO
                      </button>
                    )}
                  </div>
                </div>

                {/* Alertas Críticas de Seguridad y Acciones de Estado */}
                <div className="pt-3 border-t border-slate-850 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Alerta de violación */}
                  <div className="flex-1">
                    {hasViolation && (
                      <div className="flex items-center gap-1.5 text-[10px] text-red-400 font-bold font-mono bg-red-950/40 border border-red-900 p-2 rounded-none animate-pulse">
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                        <span>
                          {heightsViolation
                            ? '¡ALERTA! Riesgo de caída. Arnés/Línea de vida obligatorio.'
                            : '¡ALERTA! Riesgo eléctrico. Bloquear tableros (LOTO) obligatorio.'}
                        </span>
                      </div>
                    )}
                    {!hasViolation && safetyPct === 100 && wf.status === 'active' && (
                      <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold font-mono bg-emerald-950/40 border border-emerald-900 p-2 rounded-none">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        <span>Frente 100% Seguro. Cumple normativa.</span>
                      </div>
                    )}
                  </div>

                  {/* Acciones de Estado */}
                  <div className="flex items-center gap-1.5 self-end">
                    <button
                      onClick={() => handleUpdateStatus(wf.id, 'active')}
                      className={`p-1 px-2.5 text-[10px] font-mono font-bold uppercase rounded-none transition-colors ${
                        wf.status === 'active'
                          ? 'bg-orange-600 text-white'
                          : 'bg-slate-950 text-slate-400 border border-slate-850 hover:bg-slate-800'
                      }`}
                    >
                      Operar
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(wf.id, 'on_standby')}
                      className={`p-1 px-2.5 text-[10px] font-mono font-bold uppercase rounded-none transition-colors ${
                        wf.status === 'on_standby'
                          ? 'bg-amber-600 text-slate-950'
                          : 'bg-slate-950 text-slate-400 border border-slate-850 hover:bg-slate-800'
                      }`}
                    >
                      Pausar
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(wf.id, 'completed')}
                      className={`p-1 px-2.5 text-[10px] font-mono font-bold uppercase rounded-none transition-colors ${
                        wf.status === 'completed'
                          ? 'bg-slate-700 text-slate-300'
                          : 'bg-slate-950 text-slate-400 border border-slate-850 hover:bg-slate-800'
                      }`}
                    >
                      Culminar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
