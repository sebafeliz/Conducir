import type { ThematicModule } from '../types/quiz';

export const THEMATIC_MODULES: ThematicModule[] = [
  {
    id: 'mecanica-seguridad',
    code: '01',
    title: 'Mecánica, Neumáticos y Seguridad',
    shortTitle: 'Mecánica y Seguridad',
    description:
      'Sistemas de frenos, presión y desgaste de neumáticos, suspensión, luces de advertencia, cinturón de seguridad y sistemas de retención infantil.',
    topics: ['Frenos y líquidos', 'Neumáticos y suspensión', 'Cinturones y sillas infantiles', 'Tablero e incendio'],
    accentColor: '#0284C7',
  },
  {
    id: 'velocidad-distancias',
    code: '02',
    title: 'Velocidad, Frenado y Distancias',
    shortTitle: 'Velocidad y Distancias',
    description:
      'Tiempo y distancia de reacción, distancia de frenado, energía cinética, límites de velocidad urbanos y rurales, y regla de los 3 segundos.',
    topics: ['Distancia de detención', 'Límites de velocidad', 'Pendientes y curvas', 'Separación entre vehículos'],
    accentColor: '#0EA5E9',
  },
  {
    id: 'conductor-factores',
    code: '03',
    title: 'Factor Humano: Alcohol, Fatiga y Visión',
    shortTitle: 'Factor Humano',
    description:
      'Madurez personal, percepción del riesgo, efectos del alcohol y fármacos, síntomas de cansancio, campo visual y distracciones al volante.',
    topics: ['Alcohol y medicamentos', 'Fatiga y estrés', 'Visión y percepción', 'Distracciones y celular'],
    accentColor: '#D97706',
  },
  {
    id: 'convivencia-usuarios',
    code: '04',
    title: 'Usuarios Vulnerables y Convivencia',
    shortTitle: 'Convivencia Vial',
    description:
      'Interacción segura con peatones, escolares, ciclistas, motociclistas, transporte público detenido en paradas y animales en la vía.',
    topics: ['Pasos peatonales', 'Ciclistas y motos', 'Buses y pasajeros', 'Animales y jinetes'],
    accentColor: '#059669',
  },
  {
    id: 'maniobras-adelantamiento',
    code: '05',
    title: 'Maniobras, Virajes y Adelantamientos',
    shortTitle: 'Maniobras y Virajes',
    description:
      'Posicionamiento en la calzada, señalización luminosa y manual, adelantamiento seguro a vehículos largos y uso de pistas en autopistas.',
    topics: ['Adelantamientos seguros', 'Virajes e intersecciones', 'Señales con el brazo', 'Uso de pistas'],
    accentColor: '#2563EB',
  },
  {
    id: 'cruces-estacionamiento',
    code: '06',
    title: 'Cruces, Prioridades y Estacionamiento',
    shortTitle: 'Cruces y Estacionamiento',
    description:
      'Derecho preferente de paso, cruces ferroviarios, indicaciones de Carabineros, uso correcto de la bocina y prohibiciones de estacionamiento.',
    topics: ['Prioridad en cruces', 'Cruces ferroviarios', 'Reglas de estacionamiento', 'Uso de bocina'],
    accentColor: '#7C3AED',
  },
  {
    id: 'clima-noche-carga',
    code: '07',
    title: 'Conducción Nocturna, Clima y Carga',
    shortTitle: 'Noche, Clima y Carga',
    description:
      'Uso de luces bajas y altas, encandilamiento, conducción bajo lluvia, hielo, nieve y neblina, viento lateral, remolques y carga en parrilla.',
    topics: ['Conducción nocturna', 'Lluvia, hielo y nieve', 'Neblina y viento', 'Remolques y carga'],
    accentColor: '#0F766E',
  },
  {
    id: 'senales-emergencias-ley',
    code: '08',
    title: 'Señalización, Emergencias y Normativa',
    shortTitle: 'Señales y Normativa',
    description:
      'Señales reglamentarias, de advertencia de peligro, demarcaciones viales, semáforos, primeros auxilios en accidentes, SOAP e infracciones.',
    topics: ['Señales de tránsito', 'Semáforos y demarcación', 'Primeros auxilios', 'Documentos e infracciones'],
    accentColor: '#DC2626',
  },
];

export const MODULE_MAP = Object.fromEntries(
  THEMATIC_MODULES.map((m) => [m.id, m])
) as Record<ThematicModule['id'], ThematicModule>;
