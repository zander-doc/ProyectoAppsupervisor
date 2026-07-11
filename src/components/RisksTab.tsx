import React, { useState } from 'react';
import { Risk } from '../types';
import {
  AlertTriangle,
  CheckSquare,
  Shield,
  Plus,
  Flame,
  CheckCircle,
  HelpCircle,
  Sparkles,
  Award
} from 'lucide-react';

interface RisksTabProps {
  risks: Risk[];
  onUpdateRisks: (updated: Risk[]) => void;
  // Let's add simple local acceptance criteria checklist
  qualityCriteria: { id: string; category: string; text: string; verified: boolean }[];
  onUpdateCriteria: (updated: { id: string; category: string; text: string; verified: boolean }[]) => void;
}

export default function RisksTab({
  risks,
  onUpdateRisks,
  qualityCriteria,
  onUpdateCriteria
}: RisksTabProps) {
  const [showAddRisk, setShowAddRisk] = useState(false);
  const [newRiskTitle, setNewRiskTitle] = useState('');
  const [newRiskDesc, setNewRiskDesc] = useState('');
  const [newRiskMitigation, setNewRiskMitigation] = useState('');
  const [newRiskProb, setNewRiskProb] = useState<'Baja' | 'Media' | 'Alta'>('Media');
  const [newRiskImpact, setNewRiskImpact] = useState<'Baja' | 'Media' | 'Alta'>('Alta');

  const handleToggleMitigate = (riskId: string) => {
    const updated = risks.map((r) => {
      if (r.id === riskId) {
        const newStatus: 'inactive' | 'mitigated' | 'active_critical' = r.status === 'mitigated' ? 'active_critical' : 'mitigated';
        return { ...r, status: newStatus };
      }
      return r;
    });
    onUpdateRisks(updated);
  };

  const handleAddRisk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRiskTitle.trim()) return;

    const newRisk: Risk = {
      id: `risk_${Date.now()}`,
      title: newRiskTitle,
      description: newRiskDesc,
      mitigation: newRiskMitigation,
      probability: newRiskProb,
      impact: newRiskImpact,
      status: 'active_critical' as const
    };

    onUpdateRisks([...risks, newRisk]);
    setNewRiskTitle('');
    setNewRiskDesc('');
    setNewRiskMitigation('');
    setShowAddRisk(false);
  };

  const handleToggleCriterion = (criterionId: string) => {
    const updated = qualityCriteria.map((c) =>
      c.id === criterionId ? { ...c, verified: !c.verified } : c
    );
    onUpdateCriteria(updated);
  };

  // Group quality criteria
  const categories = {
    marcas: 'Calidad de Suministros (Marcas Exigidas)',
    pruebas: 'Pruebas Técnicas de Funcionamiento',
    acabados: 'Acabados Visuales y Estética'
  };

  return (
    <div className="space-y-6" id="risks-tab">
      {/* 1. Matriz y Registro de Riesgos */}
      <div className="bg-slate-900 border border-slate-800 rounded-none p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-black text-lg text-white uppercase tracking-tight">
              Registro de Riesgos Críticos y Mitigación Activa
            </h3>
            <p className="text-xs text-slate-500 font-mono">
              Gestión preventiva de incidentes en obra para asegurar el plazo de 45 días.
            </p>
          </div>
          <button
            onClick={() => setShowAddRisk(true)}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-none text-xs font-mono font-black uppercase tracking-wider flex items-center gap-2 transition-colors self-start"
          >
            <Plus className="w-4 h-4" />
            Declarar Nuevo Riesgo
          </button>
        </div>

        {/* Listado de riesgos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {risks.map((risk) => {
            const isMitigated = risk.status === 'mitigated';

            return (
              <div
                key={risk.id}
                className={`border rounded-none p-5 flex flex-col justify-between transition-all duration-300 relative ${
                  isMitigated
                    ? 'border-emerald-900 bg-emerald-950/10 hover:border-emerald-850'
                    : 'border-red-900 bg-red-950/15 shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`px-2 py-0.5 rounded-none text-[9px] font-mono font-bold uppercase border ${
                      risk.probability === 'Alta'
                        ? 'bg-red-950 text-red-400 border-red-900'
                        : risk.probability === 'Media'
                        ? 'bg-amber-950 text-amber-400 border-amber-900'
                        : 'bg-slate-950 text-slate-450 border-slate-800'
                    }`}>
                      Prob: {risk.probability}
                    </span>
                    <span className={`px-2 py-0.5 rounded-none text-[9px] font-mono font-bold uppercase border ${
                      risk.impact === 'Alta'
                        ? 'bg-red-950 text-red-400 border-red-900'
                        : risk.impact === 'Media'
                        ? 'bg-amber-950 text-amber-400 border-amber-900'
                        : 'bg-slate-950 text-slate-450 border-slate-800'
                    }`}>
                      Imp: {risk.impact}
                    </span>
                  </div>

                  <h4 className="font-display font-black text-sm text-white mb-2 flex items-start gap-1.5 leading-snug uppercase tracking-tight">
                    <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${isMitigated ? 'text-emerald-400' : 'text-red-500 animate-pulse'}`} />
                    {risk.title}
                  </h4>
                  <p className="text-slate-400 text-xs leading-relaxed mb-4">{risk.description}</p>

                  <div className="bg-slate-950/80 border border-slate-850 rounded-none p-3 space-y-1">
                    <span className="text-[9px] font-mono text-orange-500 uppercase tracking-wider font-bold">
                      Estrategia de Mitigación:
                    </span>
                    <p className="text-[11px] text-slate-300 leading-normal italic">
                      "{risk.mitigation}"
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className={`font-mono font-bold uppercase tracking-tight text-[11px] flex items-center gap-1 ${
                    isMitigated ? 'text-emerald-400' : 'text-red-400'
                  }`}>
                    {isMitigated ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5" /> Mitigado Activo
                      </>
                    ) : (
                      <>
                        <Flame className="w-3.5 h-3.5 text-red-500 animate-pulse" /> Crítico sin Mitigar
                      </>
                    )}
                  </span>

                  <button
                    onClick={() => handleToggleMitigate(risk.id)}
                    className={`px-3 py-1.5 rounded-none text-[10px] font-mono font-black uppercase tracking-wider transition-colors ${
                      isMitigated
                        ? 'bg-slate-950 text-slate-400 border border-slate-850 hover:bg-slate-800'
                        : 'bg-orange-600 text-white hover:bg-orange-700'
                    }`}
                  >
                    {isMitigated ? 'Desactivar Control' : 'Activar Mitigación'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Criterios de Aceptación y Marcas */}
      <div className="bg-slate-900 border border-slate-800 rounded-none p-6">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-4">
          <Award className="w-5 h-5 text-orange-500" />
          <div>
            <h3 className="font-display font-black text-lg text-white uppercase tracking-tight">
              Protocolo de Inspección y Criterios de Aceptación
            </h3>
            <p className="text-xs text-slate-500 font-mono">
              Requisitos mínimos e innegociables exigidos por la inspección de OyM para la aprobación de partidas y pagos.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(categories).map(([key, categoryTitle]) => {
            const itemsInCategory = qualityCriteria.filter((c) => c.category === key);
            const verifiedCount = itemsInCategory.filter((c) => c.verified).length;
            const progressPct = itemsInCategory.length ? Math.round((verifiedCount / itemsInCategory.length) * 100) : 0;

            return (
              <div key={key} className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h4 className="font-display font-bold text-xs text-slate-400 tracking-wider uppercase">
                    {categoryTitle}
                  </h4>
                  <span className="text-[10px] font-mono font-bold bg-slate-950 text-orange-400 border border-slate-800 px-1.5 py-0.5 rounded-none">
                    {verifiedCount}/{itemsInCategory.length}
                  </span>
                </div>

                {/* Progress bar inside categories */}
                <div className="h-1.5 w-full bg-slate-950 rounded-none overflow-hidden border border-slate-850">
                  <div
                    className="h-full bg-orange-500 transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="space-y-2.5">
                  {itemsInCategory.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleToggleCriterion(item.id)}
                      className={`w-full text-left p-3 rounded-none border flex items-start gap-3 transition-all cursor-pointer ${
                        item.verified
                          ? 'border-emerald-900 bg-emerald-950/20 text-slate-200 hover:bg-emerald-950/30'
                          : 'border-slate-800 bg-slate-950/40 text-slate-450 hover:border-slate-700'
                      }`}
                    >
                      <div className={`mt-0.5 p-1 rounded-none shrink-0 border ${
                        item.verified
                          ? 'bg-emerald-950 text-emerald-450 border-emerald-900'
                          : 'bg-slate-900 text-slate-550 border-slate-800'
                      }`}>
                        {item.verified ? (
                          <CheckSquare className="w-3.5 h-3.5" />
                        ) : (
                          <div className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <span className="text-xs leading-relaxed">{item.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal para declarar nuevo riesgo */}
      {showAddRisk && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-900 rounded-none max-w-lg w-full shadow-2xl overflow-hidden border border-slate-800 animate-scale-up">
            <div className="bg-slate-850 text-white p-5 flex items-center justify-between border-b border-slate-800">
              <h3 className="font-display font-black text-lg uppercase tracking-tight">Declarar Nuevo Riesgo Preventivo</h3>
              <button
                onClick={() => setShowAddRisk(false)}
                className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 transition-colors text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddRisk} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-mono font-semibold text-slate-400 uppercase mb-1">
                  Título del Riesgo
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Deslizamiento o saturación de suelo en excavación de drenaje"
                  className="w-full p-3 bg-slate-950 border border-slate-700 text-slate-200 rounded-none text-sm focus:ring-1 focus:ring-orange-500 focus:outline-none"
                  value={newRiskTitle}
                  onChange={(e) => setNewRiskTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold text-slate-400 uppercase mb-1">
                  Descripción del Evento y Consecuencias
                </label>
                <textarea
                  required
                  placeholder="Ej: Socavación de bases adyacentes a la tapia exterior por exceso de agua de lluvia acumulada."
                  rows={2}
                  className="w-full p-3 bg-slate-950 border border-slate-700 text-slate-200 rounded-none text-sm focus:ring-1 focus:ring-orange-500 focus:outline-none"
                  value={newRiskDesc}
                  onChange={(e) => setNewRiskDesc(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold text-slate-400 uppercase mb-1">
                  Plan o Estrategia de Mitigación Inmediata
                </label>
                <textarea
                  required
                  placeholder="Ej: Colocar camisas de encofrado perdidas y bombear agua acumulada con achique portátil."
                  rows={2}
                  className="w-full p-3 bg-slate-950 border border-slate-700 text-slate-200 rounded-none text-sm focus:ring-1 focus:ring-orange-500 focus:outline-none"
                  value={newRiskMitigation}
                  onChange={(e) => setNewRiskMitigation(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-semibold text-slate-400 uppercase mb-1">
                    Probabilidad de Ocurrencia
                  </label>
                  <select
                    className="w-full p-3 bg-slate-950 border border-slate-700 text-slate-200 rounded-none text-sm focus:ring-1 focus:ring-orange-500 focus:outline-none"
                    value={newRiskProb}
                    onChange={(e) => setNewRiskProb(e.target.value as 'Baja' | 'Media' | 'Alta')}
                  >
                    <option value="Baja">Baja</option>
                    <option value="Media">Media</option>
                    <option value="Alta">Alta</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-semibold text-slate-400 uppercase mb-1">
                    Impacto en el Plazo/Presupuesto
                  </label>
                  <select
                    className="w-full p-3 bg-slate-950 border border-slate-700 text-slate-200 rounded-none text-sm focus:ring-1 focus:ring-orange-500 focus:outline-none"
                    value={newRiskImpact}
                    onChange={(e) => setNewRiskImpact(e.target.value as 'Baja' | 'Media' | 'Alta')}
                  >
                    <option value="Baja">Baja</option>
                    <option value="Media">Media</option>
                    <option value="Alta">Alta</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddRisk(false)}
                  className="px-4 py-2 border border-slate-700 rounded-none text-xs font-mono uppercase font-bold text-slate-400 hover:bg-slate-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-none text-xs font-mono font-black uppercase tracking-wider transition-colors"
                >
                  Registrar Riesgo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
