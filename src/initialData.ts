import { CanvasItem, Workfront, Task, Risk, Material, DailyReport } from './types';

export const initialCanvasItems: CanvasItem[] = [
  {
    id: 'propósito',
    title: '1. PROPÓSITO (¿Por qué?)',
    category: 'propósito',
    icon: 'Target',
    content: [
      'Rehabilitar de manera integral las instalaciones de la Capilla Villa de Cura.',
      'Garantizar seguridad estructural, confort climático, autonomía hídrica y adecuación estética.',
      'Aplicar mejores prácticas de ingeniería civil y estándares institucionales.'
    ]
  },
  {
    id: 'objetivos',
    title: '2. OBJETIVOS (¿Qué?)',
    category: 'objetivos',
    icon: 'Award',
    content: [
      'Ejecutar 90 partidas técnicas conforme a las especificaciones.',
      'Entregar la obra en un plazo inamovible de 45 días calendario.',
      'Garantizar cero accidentes de trabajo aplicando rigurosas normas de seguridad.',
      'Aprobar el 100% de las mediciones ante la inspección de OyM para viabilidad financiera de los subcontratos.'
    ]
  },
  {
    id: 'equipo',
    title: '3. EQUIPO Y SOCIOS (¿Quiénes?)',
    category: 'equipo',
    icon: 'Users',
    content: [
      'Ente Supervisor: Dpto. de Operaciones y Mantenimiento (OyM) – Ing. Andrid Martínez.',
      'Ingeniero de Proyecto/Consultor: Ing. Héctor Maldonado.',
      'Supervisor General de Obra: Ing. Residente de Obra (Tú).',
      '7 Frentes de Trabajo Especializados (Techado, Albañilería, Electricidad/Sistemas, Pintura/Herrería, Pozo, Carpintería y Plomería).'
    ]
  },
  {
    id: 'alcance',
    title: '4. ALCANCE Y ENTREGABLES',
    category: 'alcance',
    icon: 'Package',
    content: [
      'Techo y Aleros: Cubierta impermeabilizada, pintada con epóxico y sofito de PVC con su red eléctrica.',
      'Revestimiento Exterior: Fachadas con tablillas de arcilla nuevas, demoliciones de acabados e instalación de logos de mármol.',
      'Cielos Rasos: Drywall liso en salón sacramental y cielo modular en el resto del edificio.',
      'Pozo Profundo: Perforación a 50m, bomba de pozo, tablero, aducción y manifold de control.',
      'Servicios e Instalaciones: Climatización (3 casetes de 5 TON), drenajes, pintura general, carpintería fina en altar, pews, puertas y piezas sanitarias.'
    ]
  },
  {
    id: 'cronograma',
    title: '5. CRONOGRAMA E HITOS (¿Cuándo?)',
    category: 'cronograma',
    icon: 'Calendar',
    content: [
      'Semana 1: Planificación, procura inicial con OyM, demoliciones e inicio del estudio geofísico de pozo.',
      'Semanas 2-3: Perforación e instalación de pozo. Drywall, soportes de A/C, mortero base y vaciado de canales.',
      'Semanas 4-5: Equipos de A/C, plafones, luminarias, tablilla, plomería, pintura base y carpintería fina.',
      'Semana 6: Acabados, paisajismo, rotulación, pruebas integrales de sistemas, limpieza y entrega formal.'
    ]
  },
  {
    id: 'restricciones',
    title: '6. RESTRICCIONES Y CLIMA (Límites)',
    category: 'restricciones',
    icon: 'CloudRain',
    content: [
      'Clima (Julio/Agosto): Temporada de lluvias en Villa de Cura (tardes de lluvia habituales). Trabajo doble: exterior en la mañana, interior en la tarde.',
      'Materiales OyM: Equipos y materiales clave (A/C, tableros, etc.) son de suministro exclusivo del cliente. Retrasos detienen el avance.',
      'Presupuesto Cerrado: Mediciones estrictas de subcontratos (m², kgf, piezas, Suma Global) para evitar reclamos.'
    ]
  },
  {
    id: 'riesgos',
    title: '7. RIESGOS CRÍTICOS Y MITIGACIÓN',
    category: 'riesgos',
    icon: 'AlertTriangle',
    content: [
      'Riesgo: Lluvias de la tarde lavan morteros frescos. Mitigación: Trabajos exteriores de 7:00 a.m. a 12:30 p.m. y uso de lonas plásticas.',
      'Riesgo: Retraso en suministros OyM. Mitigación: Consolidar y solicitar formalmente toda la procura del cliente en la Semana 1.',
      'Riesgo: Accidentes por trabajo en altura. Mitigación: Uso diario obligatorio de arneses, líneas de vida y protocolo LOTO eléctrico.'
    ]
  },
  {
    id: 'recursos',
    title: '8. RECURSOS Y LOGÍSTICA',
    category: 'recursos',
    icon: 'HardHat',
    content: [
      'Maquinaria Pesada: Perforadora, compresores industriales de aire, hidrojet industrial, andamios tubulares con ruedas.',
      'Materiales Base: Cemento, arena, pego gris, madera para encofrados, tablilla de arcilla, cables THW, esmaltes y masilla poliuretánica.',
      'Personal Técnico: Coordinación simultánea de frentes autónomos sin interferencia física.'
    ]
  },
  {
    id: 'criterios',
    title: '9. CRITERIOS DE ACEPTACIÓN',
    category: 'criterios',
    icon: 'CheckSquare',
    content: [
      'Calidad de Suministros: Uso estricto de marcas especificadas (Sherwin Williams, Montana, Exceline, Pavco, Cisa, Sovica).',
      'Pruebas Técnicas: Estanqueidad de cubierta, presión hidráulica en pozo, balanceo de fases en tableros y pruebas de lazo de incendio.',
      'Acabados Visuales: Drywall liso nivel 4/5, laca semimate respetando vetas de madera, y pintura sin marcas de brocha ni chorreaduras.'
    ]
  }
];

export const initialWorkfronts: Workfront[] = [
  {
    id: 'wf_techado',
    name: 'Frente 1: Techado',
    leader: 'Maestro Carlos Rivas',
    workersCount: 6,
    status: 'active',
    safetyCheck: { arnes: true, lineaDeVida: true, loto: false, eppBasico: true },
    location: 'exterior'
  },
  {
    id: 'wf_albañileria',
    name: 'Frente 2: Albañilería y Fachada',
    leader: 'Maestro Pedro Gómez',
    workersCount: 8,
    status: 'active',
    safetyCheck: { arnes: true, lineaDeVida: true, loto: false, eppBasico: true },
    location: 'both'
  },
  {
    id: 'wf_electricidad',
    name: 'Frente 3: Electricidad y Sistemas',
    leader: 'Téc. Luis Méndez',
    workersCount: 4,
    status: 'active',
    safetyCheck: { arnes: false, lineaDeVida: false, loto: true, eppBasico: true },
    location: 'interior'
  },
  {
    id: 'wf_pintura',
    name: 'Frente 4: Pintura y Herrería',
    leader: 'Maestro José Delgado',
    workersCount: 5,
    status: 'on_standby',
    safetyCheck: { arnes: true, lineaDeVida: true, loto: false, eppBasico: true },
    location: 'both'
  },
  {
    id: 'wf_pozo',
    name: 'Frente 5: Perforación de Pozo',
    leader: 'Ing. Geólogo Ramón Ortiz',
    workersCount: 6,
    status: 'active',
    safetyCheck: { arnes: false, lineaDeVida: false, loto: true, eppBasico: true },
    location: 'exterior'
  },
  {
    id: 'wf_carpinteria',
    name: 'Frente 6: Carpintería Fina',
    leader: 'Ebanista Marcos Sanoja',
    workersCount: 3,
    status: 'on_standby',
    safetyCheck: { arnes: false, lineaDeVida: false, loto: false, eppBasico: true },
    location: 'interior'
  },
  {
    id: 'wf_plomeria',
    name: 'Frente 7: Plomería e Hidráulica',
    leader: 'Plomero Miguel Rondón',
    workersCount: 4,
    status: 'active',
    safetyCheck: { arnes: false, lineaDeVida: false, loto: false, eppBasico: true },
    location: 'both'
  }
];

export const initialTasks: Task[] = [
  // Semana 1 (Días 1-7)
  {
    id: 't1_1',
    week: 1,
    name: 'Planificación y Procura Inicial',
    description: 'Establecer coordinaciones de suministros de OyM y firmas de actas de inicio.',
    workfrontId: 'wf_albañileria',
    durationDays: 3,
    progress: 100,
    status: 'completed',
    isCritical: true
  },
  {
    id: 't1_2',
    week: 1,
    name: 'Demoliciones y Desmantelamientos',
    description: 'Remoción de acabados exteriores viejos, cielos rasos colapsados y tejas dañadas.',
    workfrontId: 'wf_albañileria',
    durationDays: 5,
    progress: 100,
    status: 'completed',
    isCritical: true
  },
  {
    id: 't1_3',
    week: 1,
    name: 'Estudio Geofísico de Pozo Profundo',
    description: 'Determinación de la resistividad y definición exacta del punto de perforación.',
    workfrontId: 'wf_pozo',
    durationDays: 4,
    progress: 100,
    status: 'completed',
    isCritical: false
  },
  
  // Semana 2-3 (Días 8-21)
  {
    id: 't2_1',
    week: 2,
    name: 'Perforación de Pozo a 50m',
    description: 'Perforación, entubado, engravillado y desarrollo del pozo profundo.',
    workfrontId: 'wf_pozo',
    durationDays: 10,
    progress: 45,
    status: 'in_progress',
    isCritical: true
  },
  {
    id: 't2_2',
    week: 2,
    name: 'Estructura de Soporte Drywall',
    description: 'Fijación de perfiles de acero galvanizado para cielos rasos en nave central.',
    workfrontId: 'wf_albañileria',
    durationDays: 8,
    progress: 60,
    status: 'in_progress',
    isCritical: false
  },
  {
    id: 't2_3',
    week: 2,
    name: 'Canales de Drenaje Exterior',
    description: 'Excavación, encofrado y vaciado de concreto para canales pluviales con tapas.',
    workfrontId: 'wf_plomeria',
    durationDays: 7,
    progress: 20,
    status: 'in_progress',
    isCritical: false
  },
  {
    id: 't2_4',
    week: 3,
    name: 'Impermeabilización de Cubierta de Techo',
    description: 'Colocación de manto asfáltico y sellador elastomérico de alta duración.',
    workfrontId: 'wf_techado',
    durationDays: 6,
    progress: 10,
    status: 'in_progress',
    isCritical: true
  },
  {
    id: 't2_5',
    week: 3,
    name: 'Mortero Base en Fachadas',
    description: 'Nivelación de paredes exteriores para recibir revestimiento de tablillas.',
    workfrontId: 'wf_albañileria',
    durationDays: 5,
    progress: 0,
    status: 'pending',
    isCritical: false
  },

  // Semana 4-5 (Días 22-35)
  {
    id: 't3_1',
    week: 4,
    name: 'Instalación de Climatización A/C',
    description: 'Montaje de 3 consolas tipo casete de 5 TON y tuberías de refrigerante.',
    workfrontId: 'wf_electricidad',
    durationDays: 7,
    progress: 0,
    status: 'pending',
    isCritical: true
  },
  {
    id: 't3_2',
    week: 4,
    name: 'Revestimiento con Tablillas de Arcilla',
    description: 'Colocación de tablillas nuevas en fachadas principales y laterales.',
    workfrontId: 'wf_albañileria',
    durationDays: 10,
    progress: 0,
    status: 'pending',
    isCritical: false
  },
  {
    id: 't3_3',
    week: 4,
    name: 'Sofito de PVC y Red de Iluminación',
    description: 'Instalación de sofito en aleros e integración de ojos de buey LED.',
    workfrontId: 'wf_techado',
    durationDays: 5,
    progress: 0,
    status: 'pending',
    isCritical: false
  },
  {
    id: 't3_4',
    week: 5,
    name: 'Carpintería Fina en Altar y Bancos',
    description: 'Restauración del retablo de madera, pintura con barniz y ajuste de pews.',
    workfrontId: 'wf_carpinteria',
    durationDays: 8,
    progress: 0,
    status: 'pending',
    isCritical: false
  },
  {
    id: 't3_5',
    week: 5,
    name: 'Instalación del Sistema Hidráulico',
    description: 'Bomba sumergible, tablero de control de nivel, manifold de tuberías.',
    workfrontId: 'wf_pozo',
    durationDays: 5,
    progress: 0,
    status: 'pending',
    isCritical: true
  },

  // Semana 6 (Días 36-45)
  {
    id: 't4_1',
    week: 6,
    name: 'Pintura Final de Acabados',
    description: 'Pintura de caucho clase A Sherwin Williams/Montana en interiores y fachadas.',
    workfrontId: 'wf_pintura',
    durationDays: 5,
    progress: 0,
    status: 'pending',
    isCritical: true
  },
  {
    id: 't4_2',
    week: 6,
    name: 'Instalación de Logos de Mármol y Rotulación',
    description: 'Montaje de logos institucionales grabados en mármol blanco.',
    workfrontId: 'wf_albañileria',
    durationDays: 2,
    progress: 0,
    status: 'pending',
    isCritical: false
  },
  {
    id: 't4_3',
    week: 6,
    name: 'Pruebas Integrales de Sistemas y Limpieza',
    description: 'Prueba de estanqueidad, lazo de incendio, flujo del pozo y protocolo de entrega.',
    workfrontId: 'wf_plomeria',
    durationDays: 3,
    progress: 0,
    status: 'pending',
    isCritical: true
  }
];

export const initialRisks: Risk[] = [
  {
    id: 'r1',
    title: 'Lluvias de la tarde lavan mortero o pintura',
    description: 'Las tardes lluviosas de Julio/Agosto en Villa de Cura amenazan los acabados frescos en fachadas y techos.',
    mitigation: 'Ejecutar trabajos húmedos exteriores estrictamente de 7:00 a.m. a 12:30 p.m. y resguardar fachadas con lonas plásticas.',
    probability: 'Alta',
    impact: 'Media',
    status: 'active_critical'
  },
  {
    id: 'r2',
    title: 'Retraso en procura exclusiva del cliente (OyM)',
    description: 'Los acondicionadores de aire de 5 TON, luminarias, tableros y plafones son suministrados por OyM y sus demoras congelan la obra.',
    mitigation: 'Consolidar especificaciones y solicitar formalmente la procura del cliente durante la primera semana. Monitoreo diario.',
    probability: 'Media',
    impact: 'Alta',
    status: 'mitigated'
  },
  {
    id: 'r3',
    title: 'Riesgo de caídas en trabajos de altura (Techo y cielo raso)',
    description: 'Trabajos a más de 3.5 metros sobre andamios o pendientes de techado representan alto riesgo de caídas.',
    mitigation: 'Exigencia obligatoria de arnés, líneas de vida fijadas a vigas estructurales, y supervisión continua del prevencionista.',
    probability: 'Baja',
    impact: 'Alta',
    status: 'mitigated'
  }
];

export const initialMaterials: Material[] = [
  { id: 'm1', name: 'Manto Asfáltico y Epóxico de Techo', quantity: '180 m²', provider: 'Procesos Propios', status: 'entregado', criticality: 'Alta' },
  { id: 'm2', name: 'Tablillas de Arcilla Decorativa', quantity: '320 m²', provider: 'Procesos Propios', status: 'pendiente', criticality: 'Media' },
  { id: 'm3', name: 'Equipos A/C Casete 5 TON', quantity: '3 Unidades', provider: 'OyM', status: 'pendiente', criticality: 'Alta' },
  { id: 'm4', name: 'Bomba Sumergible de Pozo 3HP', quantity: '1 Unidad', provider: 'OyM', status: 'pendiente', criticality: 'Alta' },
  { id: 'm5', name: 'Luminarias Ojos de Buey LED', quantity: '45 Unidades', provider: 'OyM', status: 'pendiente', criticality: 'Media' },
  { id: 'm6', name: 'Cemento Gris y Arena Lavada', quantity: '150 sacos / 12 m³', provider: 'Procesos Propios', status: 'entregado', criticality: 'Alta' },
  { id: 'm7', name: 'Pintura de Caucho Sherwin Williams', quantity: '12 Cuñetes', provider: 'Procesos Propios', status: 'pendiente', criticality: 'Alta' }
];

export const initialDailyLogs: DailyReport[] = [
  {
    id: 'log1',
    date: '2026-07-01',
    dayNumber: 1,
    weather: 'Sunny',
    timeOfDay: 'Morning',
    notes: 'Acta de inicio firmada con el Ing. Andrid Martínez (OyM). Movilización del personal e instalación de la oficina temporal y andamios.',
    completedTasks: ['t1_1']
  },
  {
    id: 'log2',
    date: '2026-07-05',
    dayNumber: 5,
    weather: 'Overcast',
    timeOfDay: 'Afternoon',
    notes: 'Culminada la demolición de frisos viejos y cielos rasos colapsados. Se recolectó el escombro y se dispuso en botadero autorizado. Se recibió el informe del estudio geofísico para el pozo.',
    completedTasks: ['t1_2', 't1_3']
  }
];
