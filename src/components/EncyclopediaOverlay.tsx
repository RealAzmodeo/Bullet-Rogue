import React, { useState } from 'react';
import { BookOpen, HelpCircle, Flame, Shield, CloudLightning, RotateCw, Sparkles, Skull, Lock, Compass, Hourglass, Activity, Award, Footprints, ShieldAlert, ArrowLeft } from 'lucide-react';

interface EncyclopediaOverlayProps {
  highScores: {
    kills: number;
    level: number;
    time: number;
  };
  onClose: () => void;
}

export default function EncyclopediaOverlay({ highScores, onClose }: EncyclopediaOverlayProps) {
  const [activeTab, setActiveTab] = useState<'glossary' | 'cards' | 'reactions' | 'bestiary'>('glossary');
  const [subTab, setSubTab] = useState<'weapons' | 'classes' | 'tactical' | 'stats' | 'relics'>('weapons');

  // Definitions for elemental reactions
  const elementalReactions = [
    {
      name: "Mitigación Térmica 🌋",
      elements: "Fuego 🔥 + Hielo ❄️",
      desc: "Lanzar fuego a un enemigo afectado por frío (o viceversa) detona un choque térmico extremo instantáneo. Elimina ambas cargas de estado, inflige un masivo x3.0 de daño directo y produce una potente onda expansiva que empuja fuertemente a las hordas adyacentes.",
      color: "border-red-500/30 bg-gradient-to-br from-orange-950/20 to-blue-950/20"
    },
    {
      name: "Combustión Química 💥",
      elements: "Veneno 🧪 + Fuego 🔥",
      desc: "Al aplicar fuego a un oponente envenenado, se desata una formidable deflagración del biocubículo. Elimina el estado de envenenamiento y causa un violentísimo estallido de x2.5 de penetración. Esta explosión propaga quemaduras e infecciones a todos los enemigos cercanos.",
      color: "border-emerald-500/30 bg-gradient-to-br from-lime-950/20 to-orange-950/20"
    },
    {
      name: "Tormenta Singular ⚡",
      elements: "Rayo 🌩️ + Vacío 🌌",
      desc: "Atacar con un voltio a un enemigo afectado por inestabilidad del vacío activa una micro-singularidad de atracción cuántica. Atrae a los enemigos colindantes e incrementa el daño del rayo por cada objetivo capturado (+15% de bonus por criatura), disparando rayos encadenados.",
      color: "border-yellow-500/30 bg-gradient-to-br from-yellow-950/20 to-indigo-950/20"
    },
    {
      name: "Fragmentación Glacial ❄️",
      elements: "Hielo ❄️ + Espectral 🗡️",
      desc: "Golpear con un arma holográfica espiritual (como Hojas Danzantes) a un objetivo totalmente congelado (5 acumulaciones de frío) rompe su blindaje gélido de inmediato. Causa un x2.0 de golpe destructivo y fragmenta el hielo en 8 filosas esquirlas que vuelan devorando a los enemigos.",
      color: "border-purple-500/30 bg-gradient-to-br from-blue-955/20 to-purple-955/20"
    }
  ];

  // Definitions for terms (Glosario)
  const glossaryTerms = [
    {
      title: "Cola de Descarte (Discard Pile)",
      emoji: "🔋",
      desc: "Cuando ejecutas una carta de habilidad o gastas todos sus disparos, se envía a la pila de descarte. Una vez que tu mazo de robo queda vacío, la pila se recircula mediante un proceso de autorecarga."
    },
    {
      title: "Recarga de Mazo (Deck Reloading)",
      emoji: "🔄",
      desc: "El proceso mediante el cual las cartas descartadas se mezclan y vuelven a formar tu pila de robo. Tu armamento queda inactivo brevemente durante este ritual tecnológico. Al mejorar tu Canalizador Veloz, reduces fuertemente este retardo."
    },
    {
      title: "Consumisión de Acción (Casting Time)",
      emoji: "⏳",
      desc: "El lapso que le toma al robot canalizar su poder para lanzar cada ráfaga o proyectil. La animación de casteo se representa por el anillo estelar que rodea al robot."
    },
    {
      title: "Santuarios de Poder (Power Shrines)",
      emoji: "🏛️",
      desc: "Estructuras sagradas distribuidas por el mapa de combate. Permanecer dentro de sus límites los cargará al 100%, desatando ráfagas destructivas, gemas magnéticas o el acceso temporal directo al Altar de Habilidades."
    },
    {
      title: "Altar de Habilidades (God Altar)",
      emoji: "💎",
      desc: "La asombrosa interfaz cuántica accesible en los santuarios o al colectar XP. Gasta tus reservas acumuladas para expandir tus cartas activas y desbloquear mutaciones que desafían el espacio-tiempo en verdaderos árboles de destreza."
    }
  ];

  // Card items and unlock conditions (All 43 items from game pools)
  const cardCollection = [
    // Weapons Subtab (Armas Base / Comunes)
    {
      id: 'fuego_rapido',
      category: 'weapons',
      name: 'Ráfaga de Plasma',
      emoji: '⚡',
      color: 'border-cyan-500 text-cyan-400 bg-cyan-950/20',
      description: 'Dispara veloces proyectiles neutros de plasma de alta intensidad al enemigo más cercano de forma automatizada.',
      req: 'Disponible de serie.'
    },
    {
      id: 'fuego_abrasador',
      category: 'weapons',
      name: 'Ráfaga Ígnea',
      emoji: '🔥',
      color: 'border-orange-500 text-orange-405 bg-orange-950/20',
      description: 'Lanza continuas oleadas de fuego destructivas que calcinan a los enemigos e infunden calor progresivo.',
      req: 'Sobrevivir 90 segundos acumulados.',
      check: () => highScores.time >= 90
    },
    {
      id: 'garlic_shield',
      category: 'weapons',
      name: 'Campo de Fuerza',
      emoji: '🛡️',
      color: 'border-emerald-500 text-emerald-400 bg-emerald-950/20',
      description: 'Genera un aura brillante de distorsión electromagnética que daña continuamente en área a los atacantes cercanos.',
      req: 'Disponible de serie.'
    },
    {
      id: 'relampago',
      category: 'weapons',
      name: 'Relámpago Orbital',
      emoji: '🌩️',
      color: 'border-yellow-500 text-yellow-400 bg-yellow-950/20',
      description: 'Sintoniza rayos cósmicos del firmamento sobre coordenadas enemigas aleatorias, desintegrando blindajes.',
      req: 'Disponible de serie.'
    },
    {
      id: 'boomerang',
      category: 'weapons',
      name: 'Espiral de Bumeranes',
      emoji: '🌀',
      color: 'border-teal-500 text-teal-400 bg-teal-950/20',
      description: 'Proyectiles pesados con rotación retrógrada que se expanden hacia afuera perforando y regresan al robot.',
      req: 'Disponible de serie.'
    },
    {
      id: 'espadas_voladoras',
      category: 'weapons',
      name: 'Hojas Danzantes',
      emoji: '🗡️',
      color: 'border-indigo-500 text-indigo-400 bg-indigo-950/20',
      description: 'Sables holo-físicos que orbitan velozmente alrededor tuyo, desgarrando a cualquier enemigo que ose franquear el límite.',
      req: 'Alcanzar el nivel 4 en una partida.',
      check: () => highScores.level >= 4
    },
    {
      id: 'proyectiles_hielo',
      category: 'weapons',
      name: 'Escarcha Glacial',
      emoji: '❄️',
      color: 'border-blue-500 text-blue-400 bg-blue-950/20',
      description: 'Dispara agujas heladas micro-cristalinas que dañan y ralentizan significativamente el avance de la horda.',
      req: 'Sobrevivir un tiempo de 120 segundos.',
      check: () => highScores.time >= 120
    },
    {
      id: 'veneno_toxico',
      category: 'weapons',
      name: 'Néctar Corrosivo',
      emoji: '🧪',
      color: 'border-lime-500 text-lime-400 bg-lime-950/20',
      description: 'Instancia ampollas de veneno ácido que derraman corrosivos charcos continuos en el suelo de batalla.',
      req: 'Eliminar 80 o más enemigos.',
      check: () => highScores.kills >= 80
    },
    {
      id: 'granada_area',
      category: 'weapons',
      name: 'Bomba Volcánica',
      emoji: '💣',
      color: 'border-red-500 text-red-505 bg-red-950/20',
      description: 'Granada autopropulsada de demolición que detona en un impacto de área masiva e inflige daño crítico.',
      req: 'Alcanzar el nivel 8 en una partida.',
      check: () => highScores.level >= 8
    },

    // Classes Subtab (Cartas de Clase / Personajes exclusivos)
    {
      id: 'chispa_inicial',
      category: 'classes',
      name: 'Chispa Inicial (Ignis)',
      emoji: '💥',
      color: 'border-amber-600 text-amber-500 bg-amber-950/20',
      description: 'Dispara chispas térmicas erráticas y rápidas en todas direcciones de forma aleatoria.',
      req: 'Alcanzar el nivel 10 o jugar con Ignis.',
      check: () => highScores.level >= 10
    },
    {
      id: 'nova_incineradora',
      category: 'classes',
      name: 'Nova Incineradora (Ignis)',
      emoji: '🌋',
      color: 'border-red-600 text-red-500 bg-red-950/20',
      description: 'Detona explosiones térmicas radiales de gran impacto atadas al núcleo del héroe.',
      req: 'Sobrevivir 180 segundos en una partida.',
      check: () => highScores.time >= 180
    },
    {
      id: 'muro_llamas',
      category: 'classes',
      name: 'Muro de Llamas (Ignis)',
      emoji: '🧱🔥',
      color: 'border-orange-600 text-orange-500 bg-orange-950/20',
      description: 'Despliega charcos circulares ardientes fijos sobre el suelo de forma persistente.',
      req: 'Eliminar 200 o más enemigos.',
      check: () => highScores.kills >= 200
    },
    {
      id: 'filo_basico',
      category: 'classes',
      name: 'Filo Rúnico (Kaelen)',
      emoji: '⚔️',
      color: 'border-slate-400 text-slate-350 bg-slate-900/40',
      description: 'Lanza filos rectos de acero puro y alta perforación al enemigo más cercano.',
      req: 'Alcanzar el nivel 6 o jugar con Kaelen.',
      check: () => highScores.level >= 6
    },
    {
      id: 'escudo_repulsivo',
      category: 'classes',
      name: 'Campo Repulsivo (Kaelen)',
      emoji: '🛡️💬',
      color: 'border-cyan-600 text-cyan-400 bg-cyan-950/20',
      description: 'Genera un área de empuje continuo alrededor del héroe, repeliendo a todos los invasores.',
      req: 'Sobrevivir 150 segundos en una partida.',
      check: () => highScores.time >= 150
    },
    {
      id: 'chispazo_encadenado',
      category: 'classes',
      name: 'Chispazo Eléctrico (Kaelen)',
      emoji: '⚡🧬',
      color: 'border-yellow-400 text-yellow-300 bg-yellow-950/20',
      description: 'Lanza velocísimas chispas eléctricas encadenadas que saltan de objetivo en objetivo.',
      req: 'Eliminar 150 o más enemigos.',
      check: () => highScores.kills >= 150
    },
    {
      id: 'dardo_toxico',
      category: 'classes',
      name: 'Dardo Tóxico (Vipera)',
      emoji: '🎯☣️',
      color: 'border-lime-705 text-lime-400 bg-lime-950/20',
      description: 'Dispara aguijones envenenados de alta velocidad y penetración con daño progresivo.',
      req: 'Alcanzar el nivel 12 o jugar con Vipera.',
      check: () => highScores.level >= 12
    },
    {
      id: 'gas_miasmatico',
      category: 'classes',
      name: 'Gas Miasmático (Vipera)',
      emoji: '💨☣️',
      color: 'border-emerald-600 text-emerald-400 bg-emerald-950/20',
      description: 'Despliega nubes tóxicas verdes estáticas que provocan daño y asfixia constante en área.',
      req: 'Sobrevivir 210 segundos en una partida.',
      check: () => highScores.time >= 210
    },
    {
      id: 'adrenalina',
      category: 'classes',
      name: 'Inyección Adrenalina (Vipera)',
      emoji: '💉',
      color: 'border-rose-450 text-rose-350 bg-rose-950/20',
      description: 'Aplica un bufo de adrenalina que aumenta masivamente tu velocidad de movimiento temporalmente.',
      req: 'Eliminar 300 o más enemigos.',
      check: () => highScores.kills >= 300
    },
    {
      id: 'micro_singularidad',
      category: 'classes',
      name: 'Micro-Singularidad (Umbra)',
      emoji: '🕳️',
      color: 'border-violet-600 text-violet-400 bg-violet-950/20',
      description: 'Arroja esferas gravitatorias de compresión que succionan enemigos.',
      req: 'Alcanzar el nivel 15 o jugar con Umbra.',
      check: () => highScores.level >= 15
    },
    {
      id: 'agujero_negro',
      category: 'classes',
      name: 'Agujero Negro (Umbra)',
      emoji: '🌀🕳️',
      color: 'border-indigo-600 text-indigo-400 bg-indigo-950/20',
      description: 'Cierra el espaciotiempo creando un centro gravitacional masivo que atrae a la horda y explota.',
      req: 'Sobrevivir 240 segundos en una partida.',
      check: () => highScores.time >= 240
    },
    {
      id: 'saeta_almica',
      category: 'classes',
      name: 'Saeta Álmica (Umbra)',
      emoji: '👻',
      color: 'border-purple-600 text-purple-400 bg-purple-950/20',
      description: 'Lanza proyectiles espirituales penetrantes que minan defensas y armaduras.',
      req: 'Eliminar 400 o más enemigos.',
      check: () => highScores.kills >= 400
    },

    // Tactical Subtab (Habilidades/Efectos Avanzados de Selección en Partida)
    {
      id: 'vendaje',
      category: 'tactical',
      name: 'Vendaje de Emergencia',
      emoji: '🩹',
      color: 'border-pink-500 text-pink-400 bg-pink-950/10',
      description: 'Curación rápida instantánea para restaurar tu salud en situaciones de riesgo (+20 HP).',
      req: 'Disponible de serie.'
    },
    {
      id: 'daga_contrabando',
      category: 'tactical',
      name: 'Dagas de Contrabando',
      emoji: '🗡️',
      color: 'border-amber-500 text-amber-400 bg-amber-950/20',
      description: 'Dispara ráfagas veloces de dagas afiladas orientadas a la dirección del visor táctico.',
      req: 'Eliminar 100 o más enemigos en total.',
      check: () => highScores.kills >= 100
    },
    {
      id: 'pergamino_reciclaje',
      category: 'tactical',
      name: 'Pergamino de Reciclaje',
      emoji: '📜',
      color: 'border-yellow-700 text-yellow-500 bg-yellow-950/10',
      description: 'Descarta la cola actual de inmediato y agiliza radicalmente el tiempo de rebarajado del mazo.',
      req: 'Sobrevivir un tiempo mínimo de 150 segundos.',
      check: () => highScores.time >= 150
    },
    {
      id: 'esquirla_gelida',
      category: 'tactical',
      name: 'Esquirla Gélida',
      emoji: '🧊',
      color: 'border-sky-400 text-sky-350 bg-sky-950/20',
      description: 'Proyectiles de hielo lineales rápidos diseñados para asolar y ralentizar enemigos de frente.',
      req: 'Eliminar 180 o más enemigos en tus récords.',
      check: () => highScores.kills >= 180
    },
    {
      id: 'tormenta_granizo',
      category: 'tactical',
      name: 'Tormenta de Granizo',
      emoji: '🌨️',
      color: 'border-cyan-400 text-cyan-300 bg-cyan-950/10',
      description: 'Genera una ventisca concéntrica de fragmentos gélidos que ralentizan continuamente en área.',
      req: 'Alcanzar el nivel 14 de robot.',
      check: () => highScores.level >= 14
    },
    {
      id: 'crio_escudo',
      category: 'tactical',
      name: 'Crio-Escudo',
      emoji: '❄️🛡️',
      color: 'border-teal-400 text-teal-300 bg-teal-950/20',
      description: 'Parapeto térmico que absorbe un impacto completo al 100%. Al romperse, congela perimetralmente.',
      req: 'Sobrevivir un tiempo mínimo de 160 segundos.',
      check: () => highScores.time >= 160
    },
    {
      id: 'aura_induccion',
      category: 'tactical',
      name: 'Aura de Inducción',
      emoji: '🌀⚡',
      color: 'border-yellow-500 text-yellow-400 bg-yellow-950/15',
      description: 'Establece un campo electromagnético que provoca constantes descargas eléctricas erráticas.',
      req: 'Eliminar 220 o más enemigos en total.',
      check: () => highScores.kills >= 220
    },
    {
      id: 'sobrecarga_bateria',
      category: 'tactical',
      name: 'Sobrecargador de Batería',
      emoji: '🔋',
      color: 'border-green-500 text-green-400 bg-green-950/10',
      description: 'Sobrecarga el nexo energético acelerando el tiempo de ejecución de cola un 50% de forma temporal.',
      req: 'Sobrevivir un tiempo de 200 segundos.',
      check: () => highScores.time >= 200
    },
    {
      id: 'catalizador_toxinas',
      category: 'tactical',
      name: 'Catalizador de Toxinas',
      emoji: '⚗️',
      color: 'border-emerald-500 text-emerald-400 bg-emerald-950/20',
      description: 'Proceso alquímico sutil que te cura puntos de vida por cada enemigo abatido que muera intoxicado.',
      req: 'Eliminar 250 o más enemigos en total.',
      check: () => highScores.kills >= 250
    },
    {
      id: 'fisura_inestable',
      category: 'tactical',
      name: 'Fisura Inestable',
      emoji: '☄️',
      color: 'border-purple-500 text-purple-400 bg-purple-950/25',
      description: 'Abre grietas interdimensionales letales de vacío cuántico que consumen un 25% de la salud de swarmers.',
      req: 'Alcanzar el nivel 18 de robot.',
      check: () => highScores.level >= 18
    },
    {
      id: 'segador_almas',
      category: 'tactical',
      name: 'Segador de Almas',
      emoji: '⚔️👻',
      color: 'border-indigo-700 text-indigo-450 bg-indigo-950/20',
      description: 'Invoca guadañas flotantes orbitantes de gran velocidad inspiradas en residuos computacionales oscuros.',
      req: 'Eliminar 350 o más enemigos en total.',
      check: () => highScores.kills >= 350
    },
    {
      id: 'festin_alla',
      category: 'tactical',
      name: 'Festín del Más Allá',
      emoji: '🕯️',
      color: 'border-rose-600 text-rose-450 bg-rose-950/15',
      description: 'Cosecha fragmentos de almas espectrales para restaurar tu salud y fortalecer propulsores regenerativos.',
      req: 'Sobrevivir un tiempo mínimo de 240 segundos.',
      check: () => highScores.time >= 240
    },

    // Stats Subtab (Mejoras de Estadísticas Pasivas / Host Core UPGRADES)
    {
      id: 'iman',
      category: 'stats',
      name: 'Módulo Imán',
      emoji: '🧲',
      color: 'border-red-500/50 text-red-400 bg-red-950/5',
      description: 'Aumenta el radio de atracción magnética de gemas de experiencia un +15% adicional por nivel.',
      req: 'Disponible de serie.'
    },
    {
      id: 'regen',
      category: 'stats',
      name: 'Nano-Regeneración',
      emoji: '🩸',
      color: 'border-rose-500/50 text-rose-400 bg-rose-950/5',
      description: 'Regenera la salud del chasis de forma pasiva y constante en el mapa (+0.5 HP/s por nivel).',
      req: 'Alcanzar el nivel 2 de chasis.',
      check: () => highScores.level >= 2
    },
    {
      id: 'speed_up',
      category: 'stats',
      name: 'Sobrecarga de Servos',
      emoji: '🦵',
      color: 'border-amber-500/50 text-amber-400 bg-amber-950/5',
      description: 'Aumenta la velocidad táctica de movimiento terrestre del player un +10% por nivel.',
      req: 'Disponible de serie.'
    },
    {
      id: 'high_damage',
      category: 'stats',
      name: 'Potenciador de Daño',
      emoji: '✊',
      color: 'border-orange-500/50 text-orange-400 bg-orange-950/5',
      description: 'Incrementa la potencia destructiva global de todo tu mazo activo un +10% por nivel.',
      req: 'Eliminar 50 o más enemigos.',
      check: () => highScores.kills >= 50
    },
    {
      id: 'max_hp',
      category: 'stats',
      name: 'Blindaje de Titanio',
      emoji: '🧱',
      color: 'border-slate-500/50 text-slate-450 bg-slate-900/10',
      description: 'Aumenta la salud máxima estructural para absorber más castigo en +20 HP permanentes por nivel.',
      req: 'Disponible de serie.'
    },

    // Relics Subtab (Reliquias Cuánticas / Santuarios)
    {
      id: 'gema_magnetica',
      category: 'relics',
      name: 'Gema Radiante',
      emoji: '🧭',
      color: 'border-violet-500 text-violet-400 bg-violet-950/20',
      description: 'Arqueotipo legendario de gran poder de atracción magnética. Incrementa el radio de tus gemas un +50% total.',
      req: 'Eliminar 120 o más enemigos.',
      check: () => highScores.kills >= 120
    },
    {
      id: 'ritual_rapido',
      category: 'relics',
      name: 'Canalizador Veloz',
      emoji: '⏳',
      color: 'border-emerald-500 text-emerald-400 bg-emerald-950/20',
      description: 'Sincronizador electromagnético que eleva la velocidad de carga de áreas y santuarios específicos un +35%.',
      req: 'Alcanzar el nivel 9 de robot.',
      check: () => highScores.level >= 9
    },
    {
      id: 'corazon_dorado',
      category: 'relics',
      name: 'Cáliz Dorado',
      emoji: '💖',
      color: 'border-yellow-500 text-yellow-400 bg-yellow-950/20',
      description: 'Otorga una increíble resiliencia pasiva sumando +2 HP de regeneracón/s y aumentando tu chasis en +25 HP máx.',
      req: 'Sobrevivir 150 segundos acumulados.',
      check: () => highScores.time >= 150
    },
    {
      id: 'guantelete_fuerza',
      category: 'relics',
      name: 'Guantelete de Poder',
      emoji: '🧤',
      color: 'border-rose-500 text-rose-450 bg-rose-950/20',
      description: 'Incrementa un +15% el daño total de tu arsenal perimetral y asesta un empuje severo a los rivales.',
      req: 'Eliminar 300 o más enemigos.',
      check: () => highScores.kills >= 300
    },
    {
      id: 'botas_mercurio',
      category: 'relics',
      name: 'Botas de Mercurio',
      emoji: '🥾',
      color: 'border-cyan-400 text-cyan-350 bg-cyan-950/20',
      description: 'Propulsor cinético que acelera la velocidad de movimiento táctica del robot un +15% directo.',
      req: 'Alcanzar el nivel 14 de robot.',
      check: () => highScores.level >= 14
    }
  ];

  // Enemies / bestiary data (Bestiario)
  const bestiaryList = [
    {
      name: "Slime Cibernético",
      emoji: "🟢",
      color: "#22c55e",
      hp: "12",
      speed: "1.3",
      behavior: "Perseguidor Standard",
      lore: "Un polímero fluido biosintético que brota de conductos averiados. Su movimiento es estable y rectilíneo, ignorando la fricción del mapa."
    },
    {
      name: "Sonda Sónica",
      emoji: "🦇",
      color: "#64748b",
      hp: "10",
      speed: "2.0",
      behavior: "Evasivo Zig-Zag",
      lore: "Drones biomecánicos alados. Oscilan en coordenadas laterales siguiendo una onda senoidal sónica, haciéndolos increíblemente difíciles de abatir con disparos frontales rectos."
    },
    {
      name: "Espectro del Servidor",
      emoji: "👻",
      color: "#cbd5e1",
      hp: "24",
      speed: "1.5",
      behavior: "Fantasma Ondulatorio",
      lore: "Flujo errático de datos obsoletos acumulados. Se deslizan por el espacio de combate flotando con aceleraciones periódicas muy evasivas."
    },
    {
      name: "Zombi Corruptor",
      emoji: "🧟",
      color: "#84cc16",
      hp: "32",
      speed: "1.1",
      behavior: "Invasor Blindado",
      lore: "Placas robóticas poseídas por troyanos salvajes. Se mueven lentamente pero tienen una asombrosa reserva de resistencia vital y golpes devastadores al núcleo."
    },
    {
      name: "Robot de Asalto",
      emoji: "🤖",
      color: "#ec4899",
      hp: "65",
      speed: "2.1",
      behavior: "Vehículo de Carga",
      lore: "Androide mecanizado de alta cilindrada. Reemplazó los antiguos vampiros por servomotores superreforzados enfocados unicamente en cruzar la guardia del bot."
    },
    {
      name: "Lanzador alienígena",
      emoji: "👽",
      color: "#ef4444",
      hp: "55",
      speed: "1.8",
      behavior: "Artillero a Distancia",
      lore: "Entidad alienígena cibernetizada equipada con un blaster de protones. Se detiene a corta distancia del player y dispara esferas dañinas cada pocos segundos."
    },
    {
      name: "Virus Coloidal",
      emoji: "🦠",
      color: "#c084fc",
      hp: "75",
      speed: "1.4",
      behavior: "División al Colapsar",
      lore: "Una colonia de microbios pesada. Al recibir daño letal, su cápsula explota desovando 3 pequeños microorganismos extremadamente rápidos y hambrientos."
    },
    {
      name: "Araña de Enlace",
      emoji: "🕷️",
      color: "#38bdf8",
      hp: "45",
      speed: "2.6",
      behavior: "Velocista Letal",
      lore: "Unidad ligera de persecución táctica de 8 patillas. Corren a velocidad extrema directamente hacia el robot, obligando a priorizar tus barreras."
    },
    {
      name: "Dragón de Datos",
      emoji: "🐲",
      color: "#0284c7",
      hp: "210",
      speed: "2.4",
      behavior: "Jefe de Asalto",
      lore: "Monstruosa entidad binaria holográfica que lidera cuadrillas enteras. Vuela con rapidez machacando cualquier resistencia a su paso."
    },
    {
      name: "Cráneo Ancestral",
      emoji: "💀",
      color: "#f8fafc",
      hp: "130",
      speed: "1.6",
      behavior: "Tirano de Proyectiles",
      lore: "Nave de asalto flotante remanente revestida de espectro óseo. Convocará oleadas de micro balas pesadas y resiste el empuje físico."
    }
  ];

  return (
    <div id="encyclopedia-root" className="absolute inset-0 bg-[#030712]/98 backdrop-blur-md z-50 flex flex-col p-6 overflow-hidden">
      
      {/* HEADER BAR */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-5 shrink-0">
        <button
          id="btn-close-encyclopedia"
          onClick={onClose}
          className="px-4 py-2 bg-slate-900 border-2 border-slate-800 hover:border-cyan-500 hover:bg-slate-800 text-slate-300 hover:text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-md"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-400" />
          Volver al Menú
        </button>

        <div className="text-right">
          <h2 className="text-2xl font-black tracking-tight text-white uppercase flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-cyan-400" />
            ENCICLOPEDIA <span className="text-cyan-400 font-normal">DE SUPERVIVENCIA</span>
          </h2>
        </div>
      </div>

      {/* TAB NAVIGATION SELECTOR */}
      <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 border border-slate-850 mb-6 shrink-0 rounded-none">
        <button
          onClick={() => setActiveTab('glossary')}
          className={`py-3 text-[11px] font-mono font-black uppercase tracking-widest text-center cursor-pointer transition-all ${
            activeTab === 'glossary'
              ? 'bg-cyan-500 text-slate-950 shadow-md font-bold'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          📕 Glosario Técnico
        </button>
        <button
          onClick={() => setActiveTab('cards')}
          className={`py-3 text-[11px] font-mono font-black uppercase tracking-widest text-center cursor-pointer transition-all ${
            activeTab === 'cards'
              ? 'bg-cyan-500 text-slate-950 shadow-md font-bold'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          🃏 Cartas y Logros
        </button>
        <button
          onClick={() => setActiveTab('reactions')}
          className={`py-3 text-[11px] font-mono font-black uppercase tracking-widest text-center cursor-pointer transition-all ${
            activeTab === 'reactions'
              ? 'bg-cyan-500 text-slate-950 shadow-md font-bold'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          🧪 Reacciones
        </button>
        <button
          onClick={() => setActiveTab('bestiary')}
          className={`py-3 text-[11px] font-mono font-black uppercase tracking-widest text-center cursor-pointer transition-all ${
            activeTab === 'bestiary'
              ? 'bg-cyan-500 text-slate-950 shadow-md font-bold'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          👾 El Bestiario
        </button>
      </div>

      {/* TAB CONTENTS (SCROLLABLE AREA) */}
      <div className="flex-1 overflow-y-auto pr-1 pb-8 scrollbar-none">
        
        {/* GLOSSARY TAB */}
        {activeTab === 'glossary' && (
          <div className="space-y-4 max-w-4xl mx-auto animate-float">
            <p className="text-slate-400 text-xs text-center border-b border-slate-900 pb-4 mb-4">
              Familiarízate con los sistemas mecánicos cruciales del simulador para dominar tus partidas.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {glossaryTerms.map((term, i) => (
                <div key={i} className="bg-slate-900/40 border border-slate-800 p-5 rounded-none flex items-start gap-4">
                  <span className="text-3xl bg-slate-950 p-3 border border-slate-805 rounded-none shrink-0">{term.emoji}</span>
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider mb-1.5">{term.title}</h3>
                    <p className="text-[11px] text-slate-400 leading-normal font-medium">{term.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CARDS COLLECTION TAB */}
        {activeTab === 'cards' && (
          <div className="space-y-6 max-w-5xl mx-auto animate-float">
            <div className="bg-slate-950 border border-slate-850 p-4 rounded-none flex flex-col sm:flex-row justify-between items-center gap-3">
              <div className="text-center sm:text-left">
                <h4 className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">Base de Registros del Host</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Máx Nivel: <strong className="text-cyan-400 font-mono">LV.{highScores.level}</strong> • Kills: <strong className="text-cyan-400 font-mono">{highScores.kills}</strong> • Tiempo: <strong className="text-cyan-400 font-mono">{Math.floor(highScores.time)}s</strong>
                </p>
              </div>
              <span className="text-[10px] bg-cyan-950/40 border border-cyan-500/20 px-3 py-1 text-cyan-400 font-mono uppercase font-black shrink-0">
                Leyes de Armamento Cuántico
              </span>
            </div>

            {/* SUBTAB FILTERS FOR CARDS */}
            <div className="flex flex-wrap gap-2 justify-center bg-slate-900/40 p-2 border border-slate-800 rounded-none">
              <button
                onClick={() => setSubTab('weapons')}
                className={`px-3.5 py-2 text-[10px] font-mono font-bold uppercase tracking-wider cursor-pointer transition-all border ${
                  subTab === 'weapons'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.3)] font-black'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-950/60 border-slate-850'
                }`}
              >
                🔫 Armamento Base
              </button>
              <button
                onClick={() => setSubTab('classes')}
                className={`px-3.5 py-2 text-[10px] font-mono font-bold uppercase tracking-wider cursor-pointer transition-all border ${
                  subTab === 'classes'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.3)] font-black'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-950/60 border-slate-850'
                }`}
              >
                🔥 Clases Especiales
              </button>
              <button
                onClick={() => setSubTab('tactical')}
                className={`px-3.5 py-2 text-[10px] font-mono font-bold uppercase tracking-wider cursor-pointer transition-all border ${
                  subTab === 'tactical'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.3)] font-black'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-950/60 border-slate-850'
                }`}
              >
                ⚙️ Acciones Tácticas
              </button>
              <button
                onClick={() => setSubTab('stats')}
                className={`px-3.5 py-2 text-[10px] font-mono font-bold uppercase tracking-wider cursor-pointer transition-all border ${
                  subTab === 'stats'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.3)] font-black'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-950/60 border-slate-850'
                }`}
              >
                📊 Chasis y Atributos
              </button>
              <button
                onClick={() => setSubTab('relics')}
                className={`px-3.5 py-2 text-[10px] font-mono font-bold uppercase tracking-wider cursor-pointer transition-all border ${
                  subTab === 'relics'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.3)] font-black'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-950/60 border-slate-850'
                }`}
              >
                🌀 Reliquias Cuánticas
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {cardCollection
                .filter((card) => card.category === subTab)
                .map((card) => {
                  const isUnlocked = !card.check || card.check();

                  return (
                    <div
                      key={card.id}
                      className={`border p-4 flex flex-col justify-between transition-all relative overflow-hidden h-52 ${
                        isUnlocked
                          ? `${card.color} hover:shadow-[0_0_15px_rgba(34,211,238,0.05)]`
                          : 'border-slate-850 bg-slate-950/40 opacity-40 select-none'
                      }`}
                    >
                      {/* Locked watermark overlay */}
                      {!isUnlocked && (
                        <div className="absolute top-3 right-3 bg-red-950/50 border border-rose-500/30 text-rose-500 p-1 rounded-none z-10">
                          <Lock className="w-3.5 h-3.5" />
                        </div>
                      )}

                      <div>
                        {/* Name segment */}
                        <div className="flex items-center gap-3.5 pb-2.5 mb-2 border-b border-white/5">
                          <span className="text-3xl shrink-0">{isUnlocked ? card.emoji : '🔒'}</span>
                          <div>
                            <strong className="text-xs font-black text-white uppercase block leading-tight">{card.name}</strong>
                            <span className="text-[9px] font-mono text-cyan-400 block uppercase mt-0.5">
                              {card.category === 'stats'
                                ? 'Componente del Chasis'
                                : card.category === 'relics'
                                ? 'Reliquia Legendaria'
                                : 'Habilidad para el Mazo'}
                            </span>
                          </div>
                        </div>

                        {/* Description */}
                        <p className="text-[11px] leading-relaxed text-slate-400 font-medium">
                          {isUnlocked ? card.description : "Detalle codificado. Cumple el requisito de desbloqueo para revelar sus especificaciones."}
                        </p>
                      </div>

                      {/* Unlock Condition badge */}
                      <div className="border-t border-white/5 pt-2.5 mt-2.5 text-left bg-black/10 px-2 py-1.5 font-mono">
                        <span className="text-[9px] text-slate-500 font-bold block uppercase tracking-wider">REQUISITO:</span>
                        <span className={`text-[9.5px] block font-bold uppercase ${isUnlocked ? 'text-emerald-400' : 'text-rose-500'}`}>
                          {card.req}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* REACTIONS TAB */}
        {activeTab === 'reactions' && (
          <div className="space-y-6 max-w-5xl mx-auto animate-float">
            <p className="text-slate-400 text-xs text-center border-b border-slate-900 pb-3 mb-4">
              Combina elementos activos en combate sobre los enemigos para provocar devastadoras Reacciones Elementales en cadena.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-float">
              {elementalReactions.map((reaction, index) => (
                <div 
                  key={index} 
                  className={`border p-6 flex flex-col justify-between transition-all relative overflow-hidden rounded-none shadow-md ${reaction.color}`}
                >
                  <div>
                    <div className="flex justify-between items-center pb-3 mb-3 border-b border-white/10">
                      <h4 className="text-base font-black text-white uppercase tracking-wider">{reaction.name}</h4>
                      <span className="text-[10px] font-mono text-cyan-400 font-bold bg-slate-950/80 px-2.5 py-1 uppercase border border-slate-800">
                        {reaction.elements}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-300 font-medium">
                      {reaction.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-slate-950 border border-slate-900 p-5 text-center max-w-2xl mx-auto">
              <span className="text-[10px] font-mono font-bold text-amber-500 uppercase tracking-widest block mb-1">💡 CONSEJO TÁCTICO</span>
              <p className="text-[10.5px] text-slate-400 leading-relaxed">
                Utiliza armas con diferentes elementos (por ejemplo, <strong className="text-orange-400">Ráfaga Ígnea [Fuego]</strong> y <strong className="text-sky-400">Escarcha Glacial [Hielo]</strong>) para sintonizar y maximizar la efectividad en combate de tus reacciones.
              </p>
            </div>
          </div>
        )}

        {/* BESTIARY TAB */}
        {activeTab === 'bestiary' && (
          <div className="space-y-4 max-w-5xl mx-auto animate-float">
            <p className="text-slate-400 text-xs text-center border-b border-slate-900 pb-3 mb-4">
              Cada emoji de la horda alienígena posee comportamientos distintivos e historias codificadas.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bestiaryList.map((enemy, idx) => (
                <div key={idx} className="bg-slate-900/50 border-2 border-slate-800 hover:border-slate-700 p-4 rounded-none flex gap-4 transition-all">
                  
                  {/* Emoji Frame */}
                  <div className="w-20 h-20 bg-slate-950 border-2 border-slate-850 flex items-center justify-center text-4xl shrink-0 shadow-inner block select-none">
                    <span style={{ filter: `drop-shadow(0 0 8px ${enemy.color})` }}>{enemy.emoji}</span>
                  </div>

                  {/* Lore Detail */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex sm:flex-row flex-col justify-between items-start sm:items-center border-b border-slate-850 pb-1.5 mb-2">
                        <h4 className="text-sm font-black text-white uppercase tracking-wider">{enemy.name}</h4>
                        <span className="text-[9px] font-mono text-cyan-400 uppercase font-black tracking-widest">{enemy.behavior}</span>
                      </div>
                      <p className="text-[10.5px] text-slate-400 leading-normal font-medium">{enemy.lore}</p>
                    </div>

                    {/* Attributes Panel */}
                    <div className="grid grid-cols-2 gap-2 mt-4 pt-2 border-t border-slate-850/60 text-[9.5px] font-mono text-slate-500">
                      <div>Blindeje vital: <strong className="text-slate-300 font-sans font-bold">{enemy.hp}</strong></div>
                      <div>Velocidad: <strong className="text-slate-305 font-sans font-bold">{enemy.speed} m/s</strong></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
