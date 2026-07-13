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
        <div className="lg:col-span-2 relative overflow-hidden bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/10 flex flex-col justify-between">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <h3 className="font-display font-black text-lg text-white uppercase tracking-tight">
                Coordinador de Trabajo Clima-Consciente
              </h3>
              <p className="text-xs text-white/60 font-mono">
                Ajusta las variables climáticas de Villa de Cura para ver las recomendaciones del plan operativo.
              </p>
            </div>

            {/* Variables de control */}
            <div className="flex flex-wrap items-center gap-4">
              {/* Horario */}
              <div className="flex bg-black/30 p-1 rounded-xl border border-white/10">
                <button
                  onClick={() => onSetTimeOfDay('Morning')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                    timeOfDay === 'Morning'
                      ? 'bg-white/10 text-white border-l-2 border-orange-500'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 text-orange-500" />
                  Mañana (7:00 AM)
                </button>
                <button
                  onClick={() => onSetTimeOfDay('Afternoon')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                    timeOfDay === 'Afternoon'
                      ? 'bg-white/10 text-white border-l-2 border-orange-500'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 text-orange-500" />
                  Tarde (12:30 PM)
                </button>
              </div>

              {/* Clima */}
              <div className="flex bg-black/30 p-1 rounded-xl border border-white/10">
                <button
                  onClick={() => onSetWeather('Sunny')}
                  className={`p-1.5 px-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1 transition-all ${
                    weather === 'Sunny' ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30' : 'text-white/60 hover:text-white'
                  }`}
                >
                  Soleado
                </button>
                <button
                  onClick={() => onSetWeather('Overcast')}
                  className={`p-1.5 px-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1 transition-all ${
                    weather === 'Overcast' ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white'
                  }`}
                >
                  Nublado
                </button>
                <button
                  onClick={() => onSetWeather('Rainy')}
                  className={`p-1.5 px-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1 transition-all ${
                    weather === 'Rainy' ? 'bg-blue-600/80 text-white' : 'text-white/60 hover:text-white'
                  }`}
                >
                  Lluvia
                </button>
              </div>
            </div>
          </div>

          {/* Recomendación Dinámica del Algoritmo */}
          <div className={`p-5 rounded-xl border flex items-start gap-4 transition-all duration-300 bg-black/30 ${
            weather === 'Rainy'
              ? 'border-red-500/30 text-red-200'
              : weather === 'Overcast'
              ? 'border-amber-500/30 text-amber-200'
              : 'border-white/10 text-white/80'
          }`}>
            <div className="p-3 bg-white/5 border border-white/10 rounded-xl shrink-0">{advisory.icon}</div>
            <div className="space-y-1.5">
              <h4 className="font-display font-black text-sm tracking-wide uppercase text-orange-500">
                {advisory.title}
              </h4>
              <p className="text-xs leading-relaxed text-white/80">{advisory.text}</p>
            </div>
          </div>
        </div>

        {/* Ubicación en Tiempo Real (Google Maps) */}
        <div className="relative overflow-hidden bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/10 flex flex-col justify-between space-y-4">
          <div className="border-b border-white/10 pb-3 flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-xs text-white uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-orange-500" />
                Ubicación de la Obra
              </h3>
              <p className="text-[10px] text-white/60 font-mono">
                Iglesia San Luis Rey, Villa de Cura
              </p>
            </div>
            <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-xl text-[9px] font-mono font-bold uppercase tracking-wider animate-pulse">
              ● EN VIVO
            </span>
          </div>

          {/* Iframe del Mapa */}
          <div className="relative w-full h-44 bg-black/30 border border-white/10 rounded-xl overflow-hidden">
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
                className="px-2 py-1 bg-white/5 hover:bg-white/10 border border-white/10 text-[9px] font-mono font-bold uppercase text-white rounded-xl cursor-pointer"
              >
                {isSatellite ? 'Plano' : 'Satelital'}
              </button>
            </div>
          </div>

          {/* Datos Técnicos */}
          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-white/60 bg-black/30 p-3 border border-white/10 rounded-xl">
            <div>
              <span className="text-white/40 block">COORDENADAS:</span>
              <strong className="text-white/80 font-bold">10.0236° N, 67.4854° W</strong>
            </div>
            <div>
              <span className="text-white/40 block">ALTITUD:</span>
              <strong className="text-white/80 font-bold">522 m s. n. m.</strong>
            </div>
            <div className="col-span-2 border-t border-white/10 pt-1.5 mt-1.5">
              <span className="text-white/40 block">ESTADO:</span>
              <strong className="text-orange-500 font-black">REHABILITACIÓN PATRIMONIAL</strong>
            </div>
          </div>

          {/* Botones de acción */}
          <a
            href="https://maps.app.goo.gl/7Qs3pvP9g586VSKm7"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 active:scale-95 text-white text-center py-2 px-3 font-mono text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all border border-orange-500 cursor-pointer rounded-xl"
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
            <p className="text-xs text-white/60 font-mono">
              Monitoreo diario de personal, localización operativa y cumplimiento de políticas de seguridad.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs bg-black/30 text-white/80 border border-white/10 px-3 py-1.5 rounded-xl font-mono">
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
                className={`relative overflow-hidden bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:border-orange-500/30 hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-300 flex flex-col justify-between ${
                  hasViolation ? 'ring-1 ring-red-500/30' : ''
                }`}
              >
                {/* Cabecera del Frente */}
                <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-3">
                  <div className="space-y-1">
                    <h4 className="font-display font-black text-white text-base uppercase tracking-tight">{wf.name}</h4>
                    <p className="text-xs text-white/60 flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5 text-orange-500" />
                      Líder de Frente: <strong className="text-white/80">{wf.leader}</strong>
                    </p>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-xl text-[10px] font-mono font-bold uppercase mt-1 ${
                      wf.location === 'exterior'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : wf.location === 'interior'
                        ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                        : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                    }`}>
                      <MapPin className="w-3 h-3" /> Zona: {wf.location.toUpperCase()}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className={`px-2.5 py-1 rounded-xl text-[10px] font-mono font-bold uppercase ${
                      wf.status === 'active'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : wf.status === 'on_standby'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                        : wf.status === 'paused'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : 'bg-white/5 text-white/60 border border-white/10'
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
                      <label className="text-[10px] font-mono text-white/40">Trabajadores:</label>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        className="w-12 text-center p-1 bg-black/30 border border-white/10 text-white rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-orange-500/50"
                        value={wf.workersCount}
                        onChange={(e) => handleUpdateWorkers(wf.id, parseInt(e.target.value) || 1)}
                      />
                    </div>
                  </div>
                </div>

                {/* Checklist de Seguridad de Campo */}
                <div className="py-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono uppercase font-bold text-white/60 flex items-center gap-1">
                      <Shield className="w-4 h-4 text-orange-500" />
                      Seguridad de Campo
                    </span>
                    <span className={`font-mono font-bold px-1.5 py-0.5 rounded-xl text-[10px] border ${
                      safetyPct === 100
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                        : safetyPct >= 50
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                        : 'bg-red-500/20 text-red-400 border-red-500/30'
                    }`}>
                      {safetyPct}% Seguro
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {/* EPP Basico - para todos */}
                    <button
                      onClick={() => handleToggleSafety(wf.id, 'eppBasico')}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold uppercase border flex items-center gap-1 transition-all ${
                        safety.eppBasico
                          ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white border-orange-500 shadow-lg shadow-orange-500/30'
                          : 'bg-black/30 text-white/60 border border-white/10 hover:bg-white/5'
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
                          className={`px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold uppercase border flex items-center gap-1 transition-all ${
                            safety.arnes
                              ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white border-orange-500 shadow-lg shadow-orange-500/30'
                              : 'bg-black/30 text-white/60 border border-white/10 hover:bg-white/5'
                          }`}
                        >
                          {safety.arnes && <Check className="w-3 h-3 text-emerald-400 font-bold" />}
                          Arnés de Seguridad
                        </button>
                        <button
                          onClick={() => handleToggleSafety(wf.id, 'lineaDeVida')}
                          className={`px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold uppercase border flex items-center gap-1 transition-all ${
                            safety.lineaDeVida
                              ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white border-orange-500 shadow-lg shadow-orange-500/30'
                              : 'bg-black/30 text-white/60 border border-white/10 hover:bg-white/5'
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
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold uppercase border flex items-center gap-1 transition-all ${
                          safety.loto
                            ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white border-orange-500 shadow-lg shadow-orange-500/30'
                            : 'bg-black/30 text-white/60 border border-white/10 hover:bg-white/5'
                        }`}
                      >
                        {safety.loto && <Check className="w-3 h-3 text-emerald-400 font-bold" />}
                        Bloqueo LOTO
                      </button>
                    )}
                  </div>
                </div>

                {/* Alertas Críticas de Seguridad y Acciones de Estado */}
                <div className="pt-3 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Alerta de violación */}
                  <div className="flex-1">
                    {hasViolation && (
                      <div className="flex items-center gap-1.5 text-[10px] text-red-400 font-bold font-mono bg-red-500/20 border border-red-500/30 p-2 rounded-xl animate-pulse">
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                        <span>
                          {heightsViolation
                            ? '¡ALERTA! Riesgo de caída. Arnés/Línea de vida obligatorio.'
                            : '¡ALERTA! Riesgo eléctrico. Bloquear tableros (LOTO) obligatorio.'}
                        </span>
                      </div>
                    )}
                    {!hasViolation && safetyPct === 100 && wf.status === 'active' && (
                      <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold font-mono bg-emerald-500/20 border border-emerald-500/30 p-2 rounded-xl">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        <span>Frente 100% Seguro. Cumple normativa.</span>
                      </div>
                    )}
                  </div>

                  {/* Acciones de Estado */}
                  <div className="flex items-center gap-1.5 self-end">
                    <button
                      onClick={() => handleUpdateStatus(wf.id, 'active')}
                      className={`p-1 px-2.5 text-[10px] font-mono font-bold uppercase rounded-xl transition-all ${
                        wf.status === 'active'
                          ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30'
                          : 'bg-black/30 text-white/60 border border-white/10 hover:bg-white/5'
                      }`}
                    >
                      Operar
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(wf.id, 'on_standby')}
                      className={`p-1 px-2.5 text-[10px] font-mono font-bold uppercase rounded-xl transition-all ${
                        wf.status === 'on_standby'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-black/30 text-white/60 border border-white/10 hover:bg-white/5'
                      }`}
                    >
                      Pausar
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(wf.id, 'completed')}
                      className={`p-1 px-2.5 text-[10px] font-mono font-bold uppercase rounded-xl transition-all ${
                        wf.status === 'completed'
                          ? 'bg-white/5 text-white/60 border border-white/10'
                          : 'bg-black/30 text-white/60 border border-white/10 hover:bg-white/5'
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
