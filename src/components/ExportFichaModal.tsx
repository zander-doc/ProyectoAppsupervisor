import React, { useState } from 'react';
import { DailyReport, Risk, Task, Workfront, Material } from '../types';
import {
  Printer,
  Copy,
  Download,
  X,
  ShieldAlert,
  FileText,
  CheckCircle,
  AlertTriangle,
  Activity,
  Calendar,
  Users,
  Award,
  Sparkles,
  UserCheck,
  Check,
  FileSpreadsheet
} from 'lucide-react';

interface ExportFichaModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: DailyReport[];
  risks: Risk[];
  tasks: Task[];
  workfronts: Workfront[];
  materials: Material[];
  currentDay: number;
  engineerName: string;
  progressPct: number;
  criteriaProgressPct: number;
  verifiedCriteriaCount: number;
  totalCriteriaCount: number;
}

export default function ExportFichaModal({
  isOpen,
  onClose,
  logs,
  risks,
  tasks,
  workfronts,
  materials,
  currentDay,
  engineerName,
  progressPct,
  criteriaProgressPct,
  verifiedCriteriaCount,
  totalCriteriaCount
}: ExportFichaModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Key calculations for report
  const activeCriticalRisks = risks.filter((r) => r.status === 'active_critical');
  const mitigatedRisks = risks.filter((r) => r.status === 'mitigated');
  const pendingOyMMaterials = materials.filter(
    (m) => m.provider === 'OyM' && m.status !== 'entregado'
  );
  const activeWorkersCount = workfronts.reduce(
    (sum, wf) => sum + (wf.status === 'active' ? wf.workersCount : 0),
    0
  );

  // Generate plain-text for export & download
  const generatePlainTextReport = (): string => {
    const divider = '='.repeat(80);
    const subDivider = '-'.repeat(80);
    
    let report = '';
    report += `${divider}\n`;
    report += `          FICHA TÉCNICA OFICIAL DE INSPECCIÓN Y CONTROL DE OBRA\n`;
    report += `          REHABILITACIÓN CAPILLA VILLA DE CURA — DEPARTAMENTO OYM\n`;
    report += `${divider}\n\n`;
    
    report += `[DATOS GENERALES DE LA OBRA]\n`;
    report += `• Ente Supervisor : Dpto. de Operaciones y Mantenimiento (OyM)\n`;
    report += `• Inspector OyM   : Ing. Andrid Martínez\n`;
    report += `• Ing. Residente  : ${engineerName}\n`;
    report += `• Plazo de Obra   : 45 DÍAS INAMOVIBLES\n`;
    report += `• Estado de Avance: Día ${currentDay} de 45 (${Math.max(0, 45 - currentDay)} días restantes)\n`;
    report += `• Avance Físico   : ${progressPct}% de partidas completadas\n`;
    report += `• Control Calidad : ${criteriaProgressPct}% (${verifiedCriteriaCount}/${totalCriteriaCount} criterios validados)\n`;
    report += `• Personal Activo : ${activeWorkersCount} operarios en frentes operativos\n`;
    report += `• Fecha Emisión   : ${new Date().toLocaleDateString('es-VE')} (Hora Local)\n\n`;
    
    report += `${subDivider}\n`;
    report += `1. RESUMEN EJECUTIVO DE BITÁCORA DIARIA (BITÁCORA ACTIVA)\n`;
    report += `${subDivider}\n`;
    if (logs.length === 0) {
      report += `No se registran novedades técnicas en la bitácora de obra hasta el momento.\n`;
    } else {
      logs.forEach((log) => {
        report += `DÍA ${log.dayNumber} | ${log.date} | Turno: ${
          log.timeOfDay === 'Morning' ? 'Mañana' : 'Tarde'
        } | Clima: ${log.weather === 'Sunny' ? 'Soleado' : log.weather === 'Overcast' ? 'Nublado' : 'Lluvia'}\n`;
        report += `Reporte Técnico:\n"${log.notes}"\n`;
        const completedTasksThisDay = log.completedTasks || [];
        if (completedTasksThisDay.length > 0) {
          report += `Avances / Partidas cubiertas:\n`;
          completedTasksThisDay.forEach((taskId) => {
            const t = tasks.find((tk) => tk.id === taskId);
            report += `  - [✓] ${t ? t.name : 'Actividad técnica general'}\n`;
          });
        }
        report += `\n`;
      });
    }
    
    report += `${subDivider}\n`;
    report += `2. ESTATUS DE RIESGOS CRÍTICOS Y ESTRATEGIAS DE CONTROL\n`;
    report += `${subDivider}\n`;
    report += `• Riesgos Críticos Activos: ${activeCriticalRisks.length}\n`;
    report += `• Riesgos Controlados/Mitigados: ${mitigatedRisks.length}\n\n`;
    
    if (risks.length === 0) {
      report += `No se registran riesgos declarados en la matriz del proyecto.\n`;
    } else {
      risks.forEach((risk) => {
        const statusStr =
          risk.status === 'active_critical'
            ? '⚠️ CRÍTICO SIN MITIGAR'
            : risk.status === 'mitigated'
            ? '✓ MITIGADO ACTIVO'
            : 'INACTIVO';
        report += `* [${statusStr}] ${risk.title}\n`;
        report += `  Descripción : ${risk.description}\n`;
        report += `  Probabilidad: ${risk.probability} | Impacto: ${risk.impact}\n`;
        report += `  Mitigación  : "${risk.mitigation}"\n\n`;
      });
    }
    
    report += `${subDivider}\n`;
    report += `3. CONTROL DE PROCURA EXCLUSIVA Y COMPROMISOS OYM\n`;
    report += `${subDivider}\n`;
    report += `• Materiales/Equipos a cargo de OyM: ${
      materials.filter((m) => m.provider === 'OyM').length
    }\n`;
    report += `• Suministros OyM Pendientes/Retrasados: ${pendingOyMMaterials.length}\n\n`;
    
    if (pendingOyMMaterials.length > 0) {
      report += `¡ALERTA DE RUTA CRÍTICA! Los siguientes suministros a cargo de OyM presentan retraso o están pendientes de entrega:\n`;
      pendingOyMMaterials.forEach((mat) => {
        report += `  - [${mat.status.toUpperCase()}] ${mat.name} (Cantidad: ${mat.quantity} | Criticidad: ${mat.criticality})\n`;
      });
      report += `\n* Nota para inspección: Dado el cronograma de 45 días inamovibles, la falta de estos insumos desliza el hito de culminación.\n`;
    } else {
      report += `No existen alertas pendientes por procura a cargo de OyM en la ruta crítica del proyecto.\n`;
    }
    
    report += `\n\n${divider}\n`;
    report += `                    FIRMAS Y APROBACIONES DE INFORME\n`;
    report += `${divider}\n\n\n`;
    report += `   _______________________________            _______________________________\n`;
    report += `   Ing. Residente de Obra                     Inspección Técnica de Campo\n`;
    report += `   Firma: ${engineerName}             Firma: Dpto. de OyM / Andrid Martínez\n`;
    
    return report;
  };

  const handleCopy = () => {
    const text = generatePlainTextReport();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const text = generatePlainTextReport();
    const element = document.createElement('a');
    const file = new Blob([text], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `VC_Ficha_Tecnica_Inspeccion_Dia_${currentDay}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 bg-slate-950/90 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in print:bg-white print:p-0 print:absolute print:inset-0"
      id="export-ficha-modal"
    >
      {/* Contenedor del Modal */}
      <div className="bg-slate-900 border border-slate-800 rounded-none max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-scale-up print:border-none print:shadow-none print:max-h-none print:w-full print:bg-white">
        
        {/* Header - Oculto al imprimir */}
        <div className="bg-slate-850 p-5 flex items-center justify-between border-b border-slate-800 print:hidden shrink-0">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-orange-500" />
            <div>
              <h3 className="font-display font-black text-white text-base uppercase tracking-tight">
                Generador de Ficha Técnica Profesional
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Informe ejecutivo estructurado listo para presentar ante la inspección de OyM.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 transition-colors text-xl font-bold font-mono focus:outline-none"
          >
            &times;
          </button>
        </div>

        {/* Botones de Control Superiores - Oculto al imprimir */}
        <div className="bg-slate-950/80 p-3.5 px-6 border-b border-slate-800 flex flex-wrap gap-3 items-center justify-between print:hidden shrink-0">
          <div className="text-xs text-slate-400 font-mono">
            Estatus actual: <strong className="text-orange-500">Listo para exportar</strong> (Día {currentDay})
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleCopy}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-mono font-bold uppercase flex items-center gap-1.5 transition-colors focus:outline-none"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400 font-black" />
                  Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-orange-500" />
                  Copiar Ficha
                </>
              )}
            </button>
            <button
              onClick={handleDownload}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-mono font-bold uppercase flex items-center gap-1.5 transition-colors focus:outline-none"
            >
              <Download className="w-3.5 h-3.5 text-orange-500" />
              Descargar TXT
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-mono font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors focus:outline-none"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir / PDF
            </button>
          </div>
        </div>

        {/* Cuerpo del Reporte / Ficha Técnica */}
        <div className="p-8 overflow-y-auto flex-1 font-sans text-slate-300 space-y-6 print:p-0 print:overflow-visible print:bg-white print:text-black">
          
          {/* Ficha Visual Impresa / Oficial */}
          <div className="border border-slate-800 p-6 bg-slate-950/40 rounded-none space-y-6 print:border-2 print:border-black print:p-6 print:bg-white print:text-black">
            
            {/* Cabecera Membrete */}
            <div className="border-b-2 border-orange-500 pb-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:border-black">
              <div>
                <span className="text-[10px] font-mono font-bold text-orange-500 uppercase tracking-widest block print:text-black">
                  OyM DOCUMENTO TÉCNICO DE CAMPO
                </span>
                <h1 className="text-xl font-display font-black text-white uppercase tracking-tight mt-0.5 print:text-black">
                  Ficha Técnica de Control de Obra y Gestión de Riesgos
                </h1>
                <p className="text-xs text-slate-400 font-mono mt-0.5 print:text-slate-600">
                  Proyecto: Rehabilitación Capilla de Villa de Cura (Plazo Crítico de 45 Días)
                </p>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-3 rounded-none text-right font-mono text-xs space-y-1 shrink-0 print:border-black print:bg-white">
                <div><span className="text-slate-500 print:text-slate-700 font-bold">DÍA DE REPORTE:</span> <strong className="text-orange-500 print:text-black font-extrabold">DÍA {currentDay}</strong></div>
                <div><span className="text-slate-500 print:text-slate-700">PLAZO TOTAL:</span> <strong className="text-white print:text-black">45 DÍAS INAMOVIBLES</strong></div>
                <div><span className="text-slate-500 print:text-slate-700">FECHA EMISIÓN:</span> <strong className="text-slate-300 print:text-black">{new Date().toLocaleDateString('es-VE')}</strong></div>
              </div>
            </div>

            {/* Fila Metadatos */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-900/60 p-4 border border-slate-850 font-mono text-xs print:border-black print:bg-white print:text-black">
              <div>
                <span className="text-slate-500 block uppercase font-bold text-[10px]">Supervisor Autorizado</span>
                <strong className="text-orange-400 print:text-black block mt-0.5">{engineerName}</strong>
              </div>
              <div>
                <span className="text-slate-500 block uppercase font-bold text-[10px]">Inspección Representante</span>
                <strong className="text-white print:text-black block mt-0.5">Dpto. de OyM / Ing. Andrid Martínez</strong>
              </div>
              <div>
                <span className="text-slate-500 block uppercase font-bold text-[10px]">Avance Físico General</span>
                <strong className="text-emerald-400 print:text-black block mt-0.5 font-bold">{progressPct}% completado</strong>
              </div>
              <div>
                <span className="text-slate-500 block uppercase font-bold text-[10px]">Criterios de Calidad</span>
                <strong className="text-white print:text-black block mt-0.5">{criteriaProgressPct}% ({verifiedCriteriaCount}/{totalCriteriaCount} validados)</strong>
              </div>
            </div>

            {/* Alerta de Procura Exclusiva de Cliente - OyM */}
            {pendingOyMMaterials.length > 0 ? (
              <div className="bg-red-950/40 border border-red-900/80 p-4 text-xs flex gap-3 print:border-black print:bg-white print:text-black">
                <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5 print:text-black" />
                <div className="space-y-1">
                  <h4 className="font-mono font-bold text-red-400 uppercase print:text-black">
                    ⚠️ ALERTA DE RUTA CRÍTICA — SUMINISTROS PENDIENTES DE OYM:
                  </h4>
                  <p className="text-slate-300 print:text-black leading-relaxed">
                    Existen <strong className="text-orange-500 print:text-black font-extrabold">{pendingOyMMaterials.length} materiales/equipos exclusivos</strong> que OyM debe proveer en obra para evitar paralizaciones. El plazo de 45 días es estricto y depende de la entrega inmediata de: 
                  </p>
                  <ul className="list-disc pl-5 mt-1.5 space-y-1 font-mono text-slate-400 print:text-black">
                    {pendingOyMMaterials.map((m) => (
                      <li key={m.id}>
                        {m.name} (Volumen: {m.quantity} | Criticidad: {m.criticality}) — Estatus: <strong className="text-red-400 print:text-black">{m.status.toUpperCase()}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="bg-emerald-950/30 border border-emerald-900 p-3 text-xs flex items-center gap-2 print:border-black print:bg-white">
                <CheckCircle className="w-4 h-4 text-emerald-400 print:text-black" />
                <span className="text-emerald-300 font-mono text-[11px] uppercase tracking-wide print:text-black font-bold">
                  Suministro Crítico al Día: Todo el inventario a cargo de OyM está entregado o planificado sin novedades.
                </span>
              </div>
            )}

            {/* SECCIÓN 1: BITÁCORA DIARIA AVANCES */}
            <div className="space-y-3">
              <h3 className="font-display font-bold text-xs text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-1.5 flex items-center gap-1.5 print:text-black print:border-black">
                <FileText className="w-4 h-4 text-orange-500 print:text-black" />
                I. Resumen de Campo y Bitácoras Diarias Registradas
              </h3>
              
              {logs.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No se han ingresado reportes técnicos en la bitácora todavía.</p>
              ) : (
                <div className="space-y-3 print:space-y-4">
                  {logs.map((log) => (
                    <div key={log.id} className="bg-slate-900/40 p-4 border border-slate-850 space-y-2.5 print:border-black print:p-3 print:bg-white">
                      <div className="flex flex-wrap justify-between items-center text-xs font-mono border-b border-slate-800/80 pb-1.5 print:border-black">
                        <div>
                          <strong className="text-orange-500 print:text-black uppercase">DÍA DE OBRA {log.dayNumber}</strong>
                          <span className="text-slate-500 print:text-slate-700 ml-2">({log.date})</span>
                        </div>
                        <div className="text-slate-400 print:text-black">
                          Turno: <strong className="text-slate-200 print:text-black">{log.timeOfDay === 'Morning' ? 'Mañana' : 'Tarde'}</strong> | Clima: <strong className="text-slate-200 print:text-black">{log.weather.toUpperCase()}</strong>
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed font-sans whitespace-pre-line print:text-black">
                        {log.notes}
                      </p>
                      {log.completedTasks && log.completedTasks.length > 0 && (
                        <div className="pt-1">
                          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold mb-1 print:text-slate-800">
                            Hitos técnicos completados en esta jornada:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {log.completedTasks.map((tId) => {
                              const matchingTask = tasks.find((t) => t.id === tId);
                              return (
                                <span key={tId} className="bg-slate-950 text-orange-400 font-mono text-[9px] font-bold px-2 py-0.5 border border-slate-850 print:border-black print:text-black print:bg-white">
                                  ✓ {matchingTask ? matchingTask.name : 'Actividad técnica general'}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* SECCIÓN 2: CONTROL DE RIESGOS */}
            <div className="space-y-3">
              <h3 className="font-display font-bold text-xs text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-1.5 flex items-center gap-1.5 print:text-black print:border-black">
                <AlertTriangle className="w-4 h-4 text-orange-500 print:text-black" />
                II. Matriz de Riesgos de Campo y Mitigación Activa
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs border-collapse print:text-black">
                  <thead>
                    <tr className="border-b border-slate-850 bg-slate-900/50 print:bg-white print:border-black">
                      <th className="py-2.5 px-3 font-semibold text-slate-400 print:text-black">Riesgo Declarado</th>
                      <th className="py-2.5 px-2 font-semibold text-slate-400 print:text-black text-center">Prob. / Imp.</th>
                      <th className="py-2.5 px-3 font-semibold text-slate-400 print:text-black">Estrategia de Control / Mitigación</th>
                      <th className="py-2.5 px-3 font-semibold text-slate-400 print:text-black text-right">Estatus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850/60 print:divide-black">
                    {risks.map((risk) => {
                      const isMitigated = risk.status === 'mitigated';
                      return (
                        <tr key={risk.id} className="hover:bg-slate-900/20 print:hover:bg-transparent">
                          <td className="py-3 px-3 font-semibold text-white print:text-black max-w-[200px]">
                            {risk.title}
                          </td>
                          <td className="py-3 px-2 text-center text-[10px]">
                            <span className="text-orange-400 print:text-black font-bold">P: {risk.probability}</span>
                            <span className="text-slate-600 print:text-slate-400 px-1">|</span>
                            <span className="text-red-400 print:text-black font-bold">I: {risk.impact}</span>
                          </td>
                          <td className="py-3 px-3 text-slate-300 print:text-black max-w-[320px] italic">
                            "{risk.mitigation}"
                          </td>
                          <td className="py-3 px-3 text-right">
                            <span className={`px-2 py-0.5 text-[9px] font-bold uppercase ${
                              isMitigated
                                ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900 print:bg-white print:text-black print:border-black'
                                : 'bg-red-950/40 text-red-400 border border-red-900 print:bg-white print:text-black print:border-black font-black animate-pulse'
                            }`}>
                              {isMitigated ? 'Mitigado' : 'Crítico'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Firmas Impresión */}
            <div className="pt-12 grid grid-cols-2 gap-12 font-mono text-xs text-center border-t border-slate-800 print:border-black mt-12 print:text-black">
              <div className="space-y-1">
                <div className="w-56 mx-auto border-b border-slate-700/80 pb-1 print:border-black">
                  <span className="text-orange-400 print:text-black font-bold font-display italic text-sm">{engineerName}</span>
                </div>
                <span className="text-slate-500 block text-[10px] uppercase">Ing. Residente Capilla Villa de Cura</span>
                <span className="text-slate-600 block text-[9px]">CIV N°: REGISTRO LOCAL</span>
              </div>
              <div className="space-y-1">
                <div className="w-56 mx-auto border-b border-slate-700/80 pb-1 print:border-black">
                  <span className="text-slate-500 print:text-black italic font-display text-sm">Inspección de OyM</span>
                </div>
                <span className="text-slate-500 block text-[10px] uppercase">Ing. Andrid Martínez / Supervisor</span>
                <span className="text-slate-600 block text-[9px]">Dpto. Operaciones y Mantenimiento</span>
              </div>
            </div>

          </div>
        </div>

        {/* Footer del Modal */}
        <div className="bg-slate-950 p-4 border-t border-slate-800 flex justify-end gap-3 print:hidden shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-bold uppercase transition-all focus:outline-none"
          >
            Cerrar Ficha
          </button>
        </div>

        {/* CSS de Impresión personalizado */}
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            body {
              background-color: white !important;
              color: black !important;
              font-family: monospace !important;
            }
            #export-ficha-modal {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              height: auto !important;
              background: white !important;
              padding: 0 !important;
              margin: 0 !important;
              z-index: 9999 !important;
            }
            header, nav, main, footer, .print\\:hidden, button {
              display: none !important;
            }
          }
        `}} />

      </div>
    </div>
  );
}
