import React, { useState } from 'react';
import { Material } from '../types';
import { Package, Plus, AlertCircle, CheckCircle, Clock, Truck, ShieldAlert } from 'lucide-react';

interface MaterialsTabProps {
  materials: Material[];
  onUpdateMaterials: (updated: Material[]) => void;
}

export default function MaterialsTab({ materials, onUpdateMaterials }: MaterialsTabProps) {
  const [showAddMaterial, setShowAddMaterial] = useState(false);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [provider, setProvider] = useState<'OyM' | 'Procesos Propios'>('Procesos Propios');
  const [criticality, setCriticality] = useState<'Alta' | 'Media' | 'Baja'>('Media');

  const handleToggleStatus = (e: React.MouseEvent, matId: string, currentStatus?: 'pendiente' | 'entregado' | 'retrasado') => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const updated = (materials || []).filter(Boolean).map((m) => {
        if (m && m.id === matId) {
          const actualStatus = m.status || currentStatus || 'pendiente';
          let newStatus: 'pendiente' | 'entregado' | 'retrasado' = 'entregado';
          if (actualStatus === 'pendiente') {
            newStatus = 'entregado';
          } else if (actualStatus === 'entregado') {
            newStatus = 'retrasado';
          } else {
            newStatus = 'pendiente';
          }
          return { ...m, status: newStatus };
        }
        return m;
      });
      onUpdateMaterials(updated);
    } catch (err) {
      console.error("Error toggling status:", err);
    }
  };

  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newMaterial: Material = {
      id: `mat_${Date.now()}`,
      name,
      quantity,
      provider,
      status: 'pendiente',
      criticality
    };

    onUpdateMaterials([...(materials || []).filter(Boolean), newMaterial]);
    setName('');
    setQuantity('');
    setShowAddMaterial(false);
  };

  // Find critical materials that are pending/delayed from OyM
  const pendingOyMMaterials = (materials || []).filter(
    (m) => m && m.provider === 'OyM' && (m.status === 'pendiente' || m.status === 'retrasado')
  );

  return (
    <div className="space-y-6" id="materials-tab">
      {/* Alerta de Procura Exclusiva de Cliente */}
      {pendingOyMMaterials.length > 0 && (
        <div className="bg-red-950/40 border border-red-900 rounded-none p-5 flex items-start gap-4">
          <div className="p-2 bg-slate-950 border border-slate-850 text-red-400 rounded-none shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 className="font-display font-black text-sm text-white uppercase tracking-tight">
              ⚠️ Control de Suministro Crítico: Procura Pendiente de OyM
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Existen <strong className="font-black text-orange-500">{pendingOyMMaterials.length} suministros exclusivos</strong> a cargo de Dpto. de Operaciones y Mantenimiento (OyM - Ing. Andrid Martínez) que aún no están en obra. 
              Dado el <strong className="text-white">plazo inamovible de 45 días</strong>, cualquier retraso en estos equipos detendrá la ruta crítica. Se recomienda formalizar minuta de reclamo semanal.
            </p>
          </div>
        </div>
      )}

      {/* Cabecera y botón de añadir */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-black text-lg text-white uppercase tracking-tight">
            Gestión y Procura de Materiales de Obra
          </h3>
          <p className="text-xs text-slate-500 font-mono">
            Control de insumos del contratista y equipos suministrados por el cliente.
          </p>
        </div>
        <button
          onClick={() => setShowAddMaterial(true)}
          className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-none text-xs font-mono font-black uppercase tracking-wider flex items-center gap-2 transition-colors self-start"
        >
          <Plus className="w-4 h-4" />
          Registrar Insumo / Equipo
        </button>
      </div>

      {/* Lista de Suministros */}
      <div className="bg-slate-900 border border-slate-800 rounded-none overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-850 text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                <th className="py-4 px-6 font-semibold">Material / Equipo</th>
                <th className="py-4 px-4 font-semibold">Cantidad</th>
                <th className="py-4 px-4 font-semibold">Proveedor Responsable</th>
                <th className="py-4 px-4 font-semibold">Criticidad</th>
                <th className="py-4 px-4 font-semibold text-center">Estado de Despacho</th>
                <th className="py-4 px-6 font-semibold text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 text-xs">
              {(materials || []).map((mat) => {
                if (!mat) return null;
                return (
                  <tr key={mat.id} className="hover:bg-slate-850/40 transition-colors">
                    <td className="py-4 px-6 font-semibold text-white">
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 bg-slate-950 border border-slate-850 text-slate-400 rounded-none">
                          <Package className="w-4 h-4" />
                        </div>
                        <span>{mat.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono font-medium text-slate-400">{mat.quantity}</td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-none text-[10px] font-mono font-bold border ${
                        mat.provider === 'OyM'
                          ? 'bg-purple-950 text-purple-400 border-purple-900'
                          : 'bg-sky-950 text-sky-450 border-sky-900'
                      }`}>
                        {mat.provider === 'OyM' ? 'Cliente (OyM)' : 'Contratista'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-none text-[10px] font-mono font-bold border ${
                        mat.criticality === 'Alta'
                          ? 'bg-red-950 text-red-400 border-red-900'
                          : mat.criticality === 'Media'
                          ? 'bg-amber-950 text-amber-400 border-amber-900'
                          : 'bg-slate-950 text-slate-450 border-slate-800'
                      }`}>
                        {mat.criticality}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-none text-[10px] font-mono font-bold border uppercase ${
                        mat.status === 'entregado'
                          ? 'bg-emerald-950 text-emerald-400 border-emerald-900'
                          : mat.status === 'retrasado'
                          ? 'bg-red-950 text-red-450 border border-red-900 animate-pulse'
                          : 'bg-amber-950 text-amber-400 border border-amber-900'
                      }`}>
                        {mat.status === 'entregado' ? (
                          <>
                            <CheckCircle className="w-3 h-3 text-emerald-400" /> En Obra
                          </>
                        ) : mat.status === 'retrasado' ? (
                          <>
                            <AlertCircle className="w-3 h-3 text-red-400 animate-pulse" /> Retrasado
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3 text-amber-400" /> Pendiente
                          </>
                        )}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        type="button"
                        onClick={(e) => handleToggleStatus(e, mat.id, mat.status)}
                        className="p-1 px-2.5 bg-slate-950 text-slate-400 border border-slate-850 hover:bg-slate-800 hover:text-white font-mono font-bold rounded-none text-[10px] transition-colors"
                      >
                        Cambiar Estado
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Añadir Insumo */}
      {showAddMaterial && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-900 rounded-none max-w-lg w-full shadow-2xl overflow-hidden border border-slate-800 animate-scale-up">
            <div className="bg-slate-850 text-white p-5 flex items-center justify-between border-b border-slate-800">
              <h3 className="font-display font-black text-lg uppercase tracking-tight">Registrar Nuevo Insumo / Equipo</h3>
              <button
                onClick={() => setShowAddMaterial(false)}
                className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 transition-colors text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddMaterial} className="p-6 space-y-4">
              <div>
                <label htmlFor="material-name-input" className="block text-xs font-mono font-semibold text-slate-400 uppercase mb-1">
                  Nombre del Insumo / Equipo
                </label>
                <input
                  id="material-name-input"
                  name="materialName"
                  type="text"
                  required
                  placeholder="Ej: Sofito de PVC color blanco"
                  className="w-full p-3 bg-slate-950 border border-slate-700 text-slate-200 rounded-none text-sm focus:ring-1 focus:ring-orange-500 focus:outline-none"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="material-quantity-input" className="block text-xs font-mono font-semibold text-slate-400 uppercase mb-1">
                  Cantidad / Volumen
                </label>
                <input
                  id="material-quantity-input"
                  name="materialQuantity"
                  type="text"
                  required
                  placeholder="Ej: 45 láminas"
                  className="w-full p-3 bg-slate-950 border border-slate-700 text-slate-200 rounded-none text-sm focus:ring-1 focus:ring-orange-500 focus:outline-none"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="material-provider-select" className="block text-xs font-mono font-semibold text-slate-400 uppercase mb-1">
                    Proveedor Responsable
                  </label>
                  <select
                    id="material-provider-select"
                    name="materialProvider"
                    className="w-full p-3 bg-slate-950 border border-slate-700 text-slate-200 rounded-none text-sm focus:ring-1 focus:ring-orange-500 focus:outline-none"
                    value={provider}
                    onChange={(e) => setProvider(e.target.value as 'OyM' | 'Procesos Propios')}
                  >
                    <option value="Procesos Propios">Contratista (Propios)</option>
                    <option value="OyM">Cliente (OyM Exclusive)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="material-criticality-select" className="block text-xs font-mono font-semibold text-slate-400 uppercase mb-1">
                    Criticidad en Ruta
                  </label>
                  <select
                    id="material-criticality-select"
                    name="materialCriticality"
                    className="w-full p-3 bg-slate-950 border border-slate-700 text-slate-200 rounded-none text-sm focus:ring-1 focus:ring-orange-500 focus:outline-none"
                    value={criticality}
                    onChange={(e) => setCriticality(e.target.value as 'Alta' | 'Media' | 'Baja')}
                  >
                    <option value="Alta">Alta</option>
                    <option value="Media">Media</option>
                    <option value="Baja">Baja</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddMaterial(false)}
                  className="px-4 py-2 border border-slate-700 rounded-none text-xs font-mono uppercase font-bold text-slate-400 hover:bg-slate-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-none text-xs font-mono font-black uppercase tracking-wider transition-colors"
                >
                  Guardar Insumo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
