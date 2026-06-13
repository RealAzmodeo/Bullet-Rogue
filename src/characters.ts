import { Character } from './types';

export const CHARACTERS: Character[] = [
  {
    id: 'ignis',
    name: 'Ignis, Mago Ígneo',
    emoji: '🧙',
    color: '#ef4444',
    description: 'Especialista en piromancia. Quema oleadas de enemigos con chispas erráticas, plasma y detonaciones cíclicas de puro calor.',
    startingDeckList: ['fuego_rapido', 'fuego_rapido', 'chispa_inicial', 'chispa_inicial', 'nova_incineradora'],
    startingStats: {
      maxHp: 100,
      speed: 2.6,
      damageMultiplier: 1.20
    }
  },
  {
    id: 'kaelen',
    name: 'Kaelen, Caballero Rúnico',
    emoji: '🛡️',
    color: '#3b82f6',
    description: 'Guerrero rúnico blindado. Lucha con filos de acero puro, truenos encadenados y un campo protector repulsivo.',
    startingDeckList: ['filo_basico', 'filo_basico', 'filo_basico', 'escudo_repulsivo', 'chispazo_encadenado'],
    startingStats: {
      maxHp: 150,
      speed: 2.2,
      damageMultiplier: 1.00
    }
  },
  {
    id: 'vipera',
    name: 'Vipera, Alquimista Tóxico',
    emoji: '🧪',
    color: '#a3e635',
    description: 'Científica maldita. Propaga infecciones letales persistentes y nubes miasmáticas que se alimentan de la salud del enemigo.',
    startingDeckList: ['dardo_toxico', 'dardo_toxico', 'gas_miasmatico', 'gas_miasmatico', 'adrenalina'],
    startingStats: {
      maxHp: 90,
      speed: 3.0,
      damageMultiplier: 0.90
    }
  },
  {
    id: 'umbra',
    name: 'Umbra, Segador del Vacío',
    emoji: '💀',
    color: '#a855f7',
    description: 'Manipulador de la gravedad y las almas del más allá. Invoca micro-singularidades que atraen materia y saetas espectrales.',
    startingDeckList: ['micro_singularidad', 'micro_singularidad', 'saeta_almica', 'saeta_almica', 'agujero_negro'],
    startingStats: {
      maxHp: 110,
      speed: 2.5,
      damageMultiplier: 1.10
    }
  },
  // LOCKED CHARACTERS BELOW
  {
    id: 'zeraf',
    name: 'Zeraf, Nómada del Vacío',
    emoji: '🛸',
    color: '#10b981',
    description: 'Navegante interdimensional fugitivo del tiempo. Posee portales gravitatorios mejorados, ráfagas letales de velocidad táctica y manipulación del vacío.',
    startingDeckList: ['micro_singularidad', 'agujero_negro', 'adrenalina', 'pergamino_reciclaje', 'agujero_negro'],
    startingStats: {
      maxHp: 120,
      speed: 2.7,
      damageMultiplier: 1.15
    },
    unlockRequirement: 'ACH_KILLS_1000'
  },
  {
    id: 'rhea',
    name: 'Rhea, Sacerdotisa Glacial',
    emoji: '❄️',
    color: '#38bdf8',
    description: 'Sacerdotisa del frío absoluto. Invoca ventiscas gélidas ralentizadoras y genera criobarreiras que la blindan de cualquier daño.',
    startingDeckList: ['esquirla_gelida', 'tormenta_granizo', 'crio_escudo', 'esquirla_gelida', 'tormenta_granizo'],
    startingStats: {
      maxHp: 100,
      speed: 2.4,
      damageMultiplier: 1.05
    },
    unlockRequirement: 'ACH_TIME_5M'
  },
  {
    id: 'krom',
    name: 'Krom, Berserker Mecánico',
    emoji: '🤖',
    color: '#f59e0b',
    description: 'Guerrero cibernético ensamblado en el lodo de las refinerías. Desencadena explosiones calientes continuas y amplifica su batería de combate.',
    startingDeckList: ['filo_basico', 'nova_incineradora', 'sobrecarga_bateria', 'filo_basico', 'sobrecarga_bateria'],
    startingStats: {
      maxHp: 180,
      speed: 2.0,
      damageMultiplier: 1.30
    },
    unlockRequirement: 'ACH_MAX_HP'
  },
  {
    id: 'vekt',
    name: 'Vekt, Tecnomante',
    emoji: '👾',
    color: '#ec4899',
    description: 'Pirata de datos de alta frecuencia. Capaz de desatar corrientes eléctricas continuas inducidas y barajar tarjetas rítmicamente sin fin.',
    startingDeckList: ['chispazo_encadenado', 'aura_induccion', 'pergamino_reciclaje', 'chispazo_encadenado', 'aura_induccion'],
    startingStats: {
      maxHp: 95,
      speed: 2.8,
      damageMultiplier: 1.00
    },
    unlockRequirement: 'ACH_META_GOLD_5000'
  }
];
