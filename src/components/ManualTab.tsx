import React, { useState } from 'react';
import {
  BookOpen,
  Target,
  Calendar,
  CloudRain,
  AlertTriangle,
  Package,
  FileSpreadsheet,
  HelpCircle,
  CheckCircle,
  ArrowRight,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Award,
  Users
} from 'lucide-react';

export default function ManualTab() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const sections = [
    {
      id: 'canvas',
      title: '[01] Módulo Canvas (Lienzo del Proyecto)',
      icon: <Target className="w-5 h-5 text-orange-500" />,
      desc: 'El núcleo de planificación geométrica de la obra.',
      details: [
        'Presenta los 9 bloques estratégicos definidos para la rehabilitación de la Capilla de Villa de Cura.',
        'Permite hacer clic sobre cualquier bloque para abrir el editor en caliente, permitiendo ajustar descripciones, montos o parámetros de acuerdo a las realidades de campo.',
        'Conserva la consistencia metodológica del proyecto de principio a fin, ideal para inducciones rápidas de subcontratistas.'
      ]
    },
    {
      id: 'cronograma',
      title: '[02] Cronograma de Partidas e Hitos',
      icon: <Calendar className="w-5 h-5 text-orange-500" />,
      desc: 'Seguimiento riguroso de la curva de avance físico.',
      details: [
        'Muestra las partidas clave del proyecto (Muros, Electricidad, Madera, Techado, Pintura, etc.) con sus fechas planificadas.',
        'Permite actualizar el porcentaje de avance individual y cambiar el estatus operativo ("No Iniciado", "En Progreso", "Completado").',
        'El sistema recalcula instantáneamente el avance físico global (%) reflejado en la barra de KPIs principal.'
      ]
    },
    {
      id: 'clima',
      title: '[03] Clima y Frentes de Trabajo',
      icon: <CloudRain className="w-5 h-5 text-orange-500" />,
      desc: 'Simulación ambiental de afectación de rendimientos.',
      details: [
        'Define el estado del tiempo ("Soleado", "Nublado", "Lluvia") y el turno ("Mañana" o "Tarde").',
        'Si el clima se establece en "Lluvia", se activa un protocolo de emergencia que detiene de forma automatizada todos los trabajos de campo exteriores para resguardar al personal y la estructura patrimonial expuesta.',
        'Permite controlar el número de operarios activos en cada uno de los 3 frentes de obra principales.'
      ]
    },
    {
      id: 'riesgos',
      title: '[04] Gestión de Riesgos y Calidad OyM',
      icon: <AlertTriangle className="w-5 h-5 text-orange-500" />,
      desc: 'Control de contingencias y cumplimiento de normas patrimoniales.',
      details: [
        'Matriz de Riesgos: Registro dinámico de amenazas (lluvias atípicas, retraso de procura, colapso de andamios) con asignación de severidad y estrategias técnicas de control/mitigación.',
        'Lista de Verificación de Calidad: Requisito estricto del Dpto. de Operaciones y Mantenimiento (OyM). Contiene validaciones de marcas autorizadas (Sherwin Williams, Pavco, Exceline, Cisa, Sovica) y procedimientos de restauración patrimonial.',
        'Cada criterio verificado incrementa el KPI de calidad, vital para la recepción conforme de la obra.'
      ]
    },
    {
      id: 'materiales',
      title: '[05] Control de Procura e Inventario',
      icon: <Package className="w-5 h-5 text-orange-500" />,
      desc: 'Seguimiento de insumos y ruta crítica de suministros.',
      details: [
        'Divide la procura en dos responsables: "Contratista" y "Procura Exclusiva de OyM".',
        'Los materiales a cargo del cliente (OyM) que se marquen como "Retrasado" o "Pendiente" disparan de inmediato una alerta de retraso de ruta crítica en toda la aplicación.',
        'Sirve como evidencia documentada ante el inspector de que el atraso físico es imputable a la falta de entrega oportuna de insumos exclusivos por parte del ente contratante.'
      ]
    },
    {
      id: 'bitacora',
      title: '[06] Bitácora Diaria (Resident Diary)',
      icon: <BookOpen className="w-5 h-5 text-orange-500" />,
      desc: 'Registro legal cronológico de sucesos técnicos.',
      details: [
        'Herramienta del Ingeniero Residente para asentar el reporte técnico diario.',
        'Vincula de forma directa el estado del clima, el turno de trabajo, notas descriptivas detalladas de campo y las partidas/tareas específicas que avanzaron en esa jornada.',
        'Al registrar un reporte, el sistema puede actualizar automáticamente al 100% de progreso las tareas seleccionadas si se reportan como culminadas.'
      ]
    },
    {
      id: 'ficha',
      title: '[07] Ficha Técnica Profesional OyM',
      icon: <FileSpreadsheet className="w-5 h-5 text-orange-500" />,
      desc: 'Exportación de informes ejecutivos en tiempo de inspección.',
      details: [
        'Genera un reporte técnico de alta densidad, formateado como ficha oficial de inspección de ingeniería civil.',
        'Recopila automáticamente el avance físico general, criterios de calidad validados, estatus de la bitácora activa, matriz de riesgos de campo y alertas de procura de materiales pendientes.',
        'Ofrece botones rápidos para copiar el reporte al portapapeles, descargarlo como archivo de texto plano (.txt) o imprimirlo/guardarlo en formato PDF optimizado y sin elementos de interfaz.'
      ]
    }
  ];

  const faqs = [
    {
      q: '¿Cómo simular el paso de los días en la obra?',
      a: 'Diríjase a la pestaña [02] CRONOGRAMA. En la parte superior derecha, encontrará el controlador del "Día de Obra". Utilice los botones de avance o retroceso para simular las jornadas de trabajo transcurridas de los 45 días inamovibles autorizados.'
    },
    {
      q: '¿Por qué aparece una alerta de lluvia roja parpadeante y qué debo hacer?',
      a: 'Esto ocurre si el clima dominante se establece en "Lluvia" en la pestaña [03] CLIMA Y CUADRILLAS o en el registro de bitácora. Es una instrucción automática de seguridad que obliga a suspender faenas exteriores (como restauración de fachada). Debe reubicar las cuadrillas en labores interiores protegidas y documentarlo en la Bitácora Diaria.'
    },
    {
      q: '¿Cómo influye la Procura de OyM en las alarmas de la obra?',
      a: 'La rehabilitación tiene un cronograma muy tenso de 45 días. Si el estatus de materiales provistos por "OyM" (como andamios certificados o pintura aprobada) se marca como "pendiente" o "retrasado", el sistema activa alertas visuales en la Ficha Técnica para notificar formalmente al Inspector Andrid Martínez sobre el impacto en la ruta crítica.'
    },
    {
      q: '¿Cómo imprimir la Ficha Técnica para la inspección física?',
      a: 'Haga clic en el botón "Ficha Técnica OyM" ubicado en la barra superior derecha. Se abrirá la visualización oficial. Haga clic en "Imprimir / PDF". El sistema aplicará estilos CSS especiales que remueven menús, botones y fondos oscuros, formateando el informe como un documento técnico físico de alta pulcritud.'
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in" id="manual-tab">
      
      {/* Encabezado */}
      <div className="border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <HelpCircle className="w-6 h-6 text-orange-500" />
          <div>
            <h3 className="font-display font-black text-xl text-white uppercase tracking-tight">
              Manual de Instrucciones y Guía de Operaciones de Campo
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Guía técnica para maximizar la eficiencia y control de calidad bajo la supervisión de OyM.
            </p>
          </div>
        </div>
      </div>

      {/* Sección 1: Tarjetas de Módulos (Bento Grid) */}
      <div className="space-y-4">
        <h4 className="text-xs font-mono font-black uppercase text-orange-500 tracking-widest flex items-center gap-2">
          <ShieldCheck className="w-4 h-4" /> Desglose de Funciones y Módulos de la Aplicación
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sections.map((section) => (
            <div
              key={section.id}
              className="bg-slate-900 border border-slate-800 p-5 hover:border-orange-500/50 hover:bg-slate-900/80 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2.5 mb-2.5">
                  {section.icon}
                  <h5 className="font-display font-bold text-xs text-white uppercase tracking-wider">
                    {section.title}
                  </h5>
                </div>
                <p className="text-xs text-slate-400 font-mono mb-4">
                  {section.desc}
                </p>
                <ul className="space-y-1.5">
                  {section.details.map((detail, idx) => (
                    <li key={idx} className="text-[11px] text-slate-300 flex items-start gap-1.5 leading-relaxed">
                      <span className="text-orange-500 font-mono font-bold mt-0.5">·</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sección 2: Protocolos Operativos Críticos */}
      <div className="bg-slate-900 border-l-4 border-orange-500 p-6 space-y-4">
        <h4 className="font-display font-black text-sm text-white uppercase tracking-wider flex items-center gap-2">
          <Award className="w-5 h-5 text-orange-500" />
          Protocolos Críticos para Aprobación de la Inspección OyM
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          
          <div className="space-y-2">
            <h5 className="font-mono font-bold text-orange-400 uppercase text-[11px]">
              1. Control de Materiales e Insumos Autorizados
            </h5>
            <p className="text-slate-300 leading-relaxed font-sans">
              Antes de aplicar revestimientos o realizar instalaciones, el Ingeniero Residente debe verificar que las marcas coincidan estrictamente con la lista de verificación (<strong>Sherwin Williams, Pavco, Exceline, Cisa, Sovica</strong>). Cualquier sustitución de marca sin autorización previa del Ing. Andrid Martínez invalidará la recepción del hito.
            </p>
          </div>

          <div className="space-y-2">
            <h5 className="font-mono font-bold text-orange-400 uppercase text-[11px]">
              2. Consistencia en la Bitácora de Campo
            </h5>
            <p className="text-slate-300 leading-relaxed font-sans">
              Cada reporte diario debe coincidir con el estado climático registrado y el número de operarios en frentes. Al final de la jornada de inspección, use la <strong>"Ficha Técnica OyM"</strong> para exportar el reporte consolidado y guardarlo en formato PDF como respaldo legal de los avances y contingencias climáticas.
            </p>
          </div>

        </div>
      </div>

      {/* Sección 3: Preguntas Frecuentes / FAQs */}
      <div className="space-y-4">
        <h4 className="text-xs font-mono font-black uppercase text-orange-500 tracking-widest flex items-center gap-2">
          <HelpCircle className="w-4 h-4" /> Preguntas Frecuentes y Soporte Operativo
        </h4>

        <div className="space-y-2 max-w-4xl">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full text-left p-4 flex justify-between items-center text-xs font-mono font-bold text-white uppercase tracking-wide focus:outline-none"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-orange-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </button>
                {isOpen && (
                  <div className="p-4 pt-0 border-t border-slate-800 text-xs text-slate-300 leading-relaxed font-sans bg-slate-950/40">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
