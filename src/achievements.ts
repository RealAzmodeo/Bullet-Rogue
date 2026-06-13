export interface Achievement {
  id: string;
  name: string;
  description: string;
  reward: number;
  emoji: string;
  category: 'Combate' | 'Supervivencia' | 'Pasivas' | 'Cartas' | 'Especial';
  unlocksCharacterId?: string; // id of character unlocked
  unlocksCardId?: string;       // name/id of exclusive card/upgrade unlocked
}

export const ACHIEVEMENTS: Achievement[] = [
  // EXISTING RETRO-COMPATIBILITY
  {
    id: 'ACH_FIRST_BLOOD',
    name: 'Primera Sangre 🩸',
    description: 'Derrota el primer invasor emoji de la partida.',
    reward: 50,
    emoji: '🩸',
    category: 'Combate'
  },
  {
    id: 'ACH_ELEMENTAL_MASTER',
    name: 'Maestro Elemental 🧪',
    description: 'Provoca 10 reacciones elementales encadenadas.',
    reward: 150,
    emoji: '🌀',
    category: 'Especial'
  },
  {
    id: 'ACH_TURRET_MODE',
    name: 'Modo Torreta 🏛️',
    description: 'Permanece 30s cargando Altares en combate.',
    reward: 200,
    emoji: '🏛️',
    category: 'Supervivencia'
  },

  // NEW COMBAT AWARDS (15 Achievements)
  {
    id: 'ACH_KILLS_10',
    name: 'Iniciación del Cazador 🎯',
    description: 'Derrota a un total de 10 enemigos en una partida.',
    reward: 40,
    emoji: '🎯',
    category: 'Combate'
  },
  {
    id: 'ACH_KILLS_100',
    name: 'Masacre del Chat 🤖',
    description: 'Derrota a 100 enemigos en una sola sesión.',
    reward: 100,
    emoji: '🤖',
    category: 'Combate'
  },
  {
    id: 'ACH_KILLS_500',
    name: 'Exterminador de Emojis 🧹',
    description: 'Purga 500 enemigos de la pantalla en una partida.',
    reward: 150,
    emoji: '🧹',
    category: 'Combate'
  },
  {
    id: 'ACH_KILLS_1000',
    name: 'Cazador del Vacío 👾',
    description: 'Derrota a 1,000 enemigos. Desbloquea a Zeraf, Nómada del Vacío.',
    reward: 250,
    emoji: '👾',
    category: 'Combate',
    unlocksCharacterId: 'zeraf'
  },
  {
    id: 'ACH_KILLS_2000',
    name: 'Parca de la Horda 💀',
    description: 'Consigue derrotar 2,000 emojis en una frenética partida.',
    reward: 400,
    emoji: '💀',
    category: 'Combate'
  },
  {
    id: 'ACH_KILLS_5000',
    name: 'Aniquilador Absoluto 🔥',
    description: 'Limpia 5,000 invasores digitales de tu camino histórico.',
    reward: 800,
    emoji: '🔥',
    category: 'Combate'
  },
  {
    id: 'ACH_ELITE_SLAYER_1',
    name: 'Primer Gigante Caído 👹',
    description: 'Derrota a tu primer enemigo Élite gigante.',
    reward: 80,
    emoji: '👹',
    category: 'Combate'
  },
  {
    id: 'ACH_ELITE_SLAYER_10',
    name: 'Fustigador de Colosos 🔨',
    description: 'Consigue derrotar 10 enemigos Élite.',
    reward: 200,
    emoji: '🔨',
    category: 'Combate'
  },
  {
    id: 'ACH_POOP_DESTROYER',
    name: 'Limpieza de Cloacas 💩',
    description: 'Derrota por completo al Jefe de Caca Gigante de final del tiempo.',
    reward: 350,
    emoji: '💩',
    category: 'Combate'
  },
  {
    id: 'ACH_DEATH_FIRST',
    name: 'Primer Reinicio de Chasis 🛠️',
    description: 'Experimenta la destrucción de tu núcleo por primera vez.',
    reward: 30,
    emoji: '🛠️',
    category: 'Especial'
  },
  {
    id: 'ACH_GOD_MODE',
    name: 'Modo Deidad Veloz ⚡',
    description: 'Derrota a 50 enemigos en menos de 10 segundos continuos.',
    reward: 250,
    emoji: '⚡',
    category: 'Combate'
  },
  {
    id: 'ACH_FISSION_MASTER',
    name: 'Fisión Masiva ⚛️',
    description: 'Elimina 15 enemigos con detonaciones de bombas de fisión inestable.',
    reward: 180,
    emoji: '⚛️',
    category: 'Combate'
  },
  {
    id: 'ACH_VORTEX_VICTIM',
    name: 'Gravedad Cero 🌌',
    description: 'Succiona a 30 enemigos en una sola Micro-Singularidad o Agujero Negro.',
    reward: 200,
    emoji: '🌌',
    category: 'Combate'
  },
  {
    id: 'ACH_POISON_MELT',
    name: 'Diluvio Tóxico 🧫',
    description: 'Provoca que 20 enemigos mueran derretidos dentro de nubes ácidas.',
    reward: 150,
    emoji: '🧫',
    category: 'Combate'
  },
  {
    id: 'ACH_CRIT_MARVEL',
    name: 'Golpe de Fortuna 🪙',
    description: 'Asesta un golpe crítico que inflija más de 150 de daño puro.',
    reward: 100,
    emoji: '🪙',
    category: 'Combate'
  },

  // SURVIVAL STAMINA (10 Achievements)
  {
    id: 'ACH_TIME_1M',
    name: 'Minuto de Iniciación ⏱️',
    description: 'Logra sobrevivir el primer minuto en la horda.',
    reward: 50,
    emoji: '⏱️',
    category: 'Supervivencia'
  },
  {
    id: 'ACH_TIME_3M',
    name: 'Resistencia Probada 🕯️',
    description: 'Sobrevive por más de 3 minutos consecutivos en una partida.',
    reward: 120,
    emoji: '🕯️',
    category: 'Supervivencia'
  },
  {
    id: 'ACH_TIME_5M',
    name: 'Señor del Algoritmo 🧬',
    description: 'Sobrevive 5 minutos completos en una sola partida para desbloquear a Rhea, Sacerdotisa Glacial.',
    reward: 250,
    emoji: '🧬',
    category: 'Supervivencia',
    unlocksCharacterId: 'rhea'
  },
  {
    id: 'ACH_TIME_10M',
    name: 'Superviviente Definitivo 👑',
    description: 'Alcanza la increíble marca de 10 minutos sobreviviendo en combate.',
    reward: 600,
    emoji: '👑',
    category: 'Supervivencia'
  },
  {
    id: 'ACH_FULL_HP',
    name: 'Chasis Impecable 🩺',
    description: 'Termina una nivelación con tu vida al 100%.',
    reward: 100,
    emoji: '🩺',
    category: 'Supervivencia'
  },
  {
    id: 'ACH_REVELATION',
    name: 'Milagro místico ⛩️',
    description: 'Consigue y activa tu primer Altar de Curación en el mapa.',
    reward: 60,
    emoji: '⛩️',
    category: 'Supervivencia'
  },
  {
    id: 'ACH_HEAL_SHRINE_5',
    name: 'Sanatorio Andante 🏥',
    description: 'Recupérate usando 5 Santuarios de Curación a lo largo de tu historial.',
    reward: 200,
    emoji: '🏥',
    category: 'Supervivencia'
  },
  {
    id: 'ACH_HEAL_100',
    name: 'Nanomáquinas Activas 💉',
    description: 'Restaura un acumulado de 100 HP en una única partida.',
    reward: 100,
    emoji: '💉',
    category: 'Supervivencia'
  },
  {
    id: 'ACH_NO_DAMAGE_30S',
    name: 'Reflejos Espectrales 🥷',
    description: 'Muévete sin recibir un solo golpe de la horda durante 30 segundos.',
    reward: 150,
    emoji: '🥷',
    category: 'Supervivencia'
  },
  {
    id: 'ACH_LOW_HP_ESCAPE',
    name: 'Al Filo del Abismo 🩸',
    description: 'Mantente con menos del 10% de HP durante 15s y sal con vida.',
    reward: 180,
    emoji: '🩸',
    category: 'Supervivencia'
  },

  // LEVEL & UPGRADES (10 Achievements)
  {
    id: 'ACH_LEVEL_5',
    name: 'Aprendiz Adaptativo 📈',
    description: 'Alcanza el nivel 5 de experiencia con tu superviviente.',
    reward: 50,
    emoji: '📈',
    category: 'Pasivas'
  },
  {
    id: 'ACH_LEVEL_10',
    name: 'Cadete del Espacio 🌠',
    description: 'Incrementa tu nivel de combate hasta 10 en una partida.',
    reward: 100,
    emoji: '🌠',
    category: 'Pasivas'
  },
  {
    id: 'ACH_LEVEL_20',
    name: 'Evolución Acelerada 🧬',
    description: 'Alcanza el nivel 20 de experiencia académica militar.',
    reward: 180,
    emoji: '🧬',
    category: 'Pasivas'
  },
  {
    id: 'ACH_LEVEL_30',
    name: 'Maestría Cibernética 🎖️',
    description: 'Empuja la evolución táctica y alcanza el nivel 30 en combate.',
    reward: 300,
    emoji: '🎖️',
    category: 'Pasivas'
  },
  {
    id: 'ACH_LEVEL_40',
    name: 'Alquimia Computacional 🎚️',
    description: 'Alcanza la increíble cota del nivel 40 del chasis.',
    reward: 500,
    emoji: '🎚️',
    category: 'Pasivas'
  },
  {
    id: 'ACH_LEVEL_50',
    name: 'Singularidad Evolutiva 🔮',
    description: 'Empuja el procesador al extremo y alcanza el nivel 50 en la horda.',
    reward: 1000,
    emoji: '🔮',
    category: 'Pasivas'
  },
  {
    id: 'ACH_MAX_IMAN',
    name: 'Atracción Magnética Extrema 🧲',
    description: 'Sube el nivel del chip Módulo Imán a su máximo nivel (5).',
    reward: 120,
    emoji: '🧲',
    category: 'Pasivas'
  },
  {
    id: 'ACH_MAX_REGEN',
    name: 'Corteza Celular Inmortal 🧪',
    description: 'Sube el nivel del chip de Nano-Regeneración al nivel 5.',
    reward: 150,
    emoji: '🧪',
    category: 'Pasivas'
  },
  {
    id: 'ACH_MAX_SPEED',
    name: 'Celeridad de Quasar 🏎️',
    description: 'Mejora tu velocidad táctica al máximo (Sobrecarga de Servos lvl 5).',
    reward: 120,
    emoji: '🏎️',
    category: 'Pasivas'
  },
  {
    id: 'ACH_MAX_HP',
    name: 'Blindaje de Titanio Estructural 🌋',
    description: 'Sube Blindaje de Titanio al máximo (5). Desbloquea a Krom, Berserker Mecánico.',
    reward: 200,
    emoji: '🌋',
    category: 'Pasivas',
    unlocksCharacterId: 'krom'
  },

  // CARD SPECIFIC WEAPONS (10 Achievements)
  {
    id: 'ACH_UP_FUEGO_RAPIDO',
    name: 'Ráfaga de Fuego Veloz ☄️',
    description: 'Eleva el nivel de Ráfaga de Plasma al máximo nivel (5).',
    reward: 100,
    emoji: '☄️',
    category: 'Cartas'
  },
  {
    id: 'ACH_UP_GARLIC',
    name: 'Baluarte de Campo 🛡️',
    description: 'Maximiza el Campo de Fuerza defensivo a su máximo potencial.',
    reward: 100,
    emoji: '🛡️',
    category: 'Cartas'
  },
  {
    id: 'ACH_UP_RELAMPAGO',
    name: 'Electrón Caótico ⛈️',
    description: 'Sube la habilidad Relámpago Orbital a nivel 5.',
    reward: 100,
    emoji: '⛈️',
    category: 'Cartas'
  },
  {
    id: 'ACH_UP_BOOMERANG',
    name: 'Bucle Infinito 💫',
    description: 'Mejora Espiral de Bumeranes al nivel máximo en combate.',
    reward: 100,
    emoji: '💫',
    category: 'Cartas'
  },
  {
    id: 'ACH_UP_PROYECTILES_HIELO',
    name: 'Fauces Árticas ❄️',
    description: 'Sube la carta de Escarcha Glacial al nivel 5.',
    reward: 100,
    emoji: '❄️',
    category: 'Cartas'
  },
  {
    id: 'ACH_UP_VENENO',
    name: 'Letalidad Alquímica 🍾',
    description: 'Alcanza el grado maestro de Néctar Corrosivo al nivel 5.',
    reward: 100,
    emoji: '🍾',
    category: 'Cartas'
  },
  {
    id: 'ACH_UP_GRANADA',
    name: 'Megatón Ígneo 🧨',
    description: 'Mejora Bomba Volcánica al nivel 5.',
    reward: 100,
    emoji: '🧨',
    category: 'Cartas'
  },
  {
    id: 'ACH_DASH_10',
    name: 'Maestro de la Evasión 🏃‍♀️',
    description: 'Utiliza el sprint o inyecciones de adrenalina un total de 10 veces.',
    reward: 90,
    emoji: '🏃‍♀️',
    category: 'Cartas'
  },
  {
    id: 'ACH_SHUFFLE_5',
    name: 'Estrategia Fluida 🎴',
    description: 'Realiza 5 rebarajados manuales o tácticos de tu mazo en una partida.',
    reward: 80,
    emoji: '🎴',
    category: 'Cartas'
  },
  {
    id: 'ACH_SHUFFLE_20',
    name: 'Adicto al Mazo Rápido 🃏',
    description: 'Limpia, descarta y rebaraja tu mazo de cartas 20 veces.',
    reward: 200,
    emoji: '🃏',
    category: 'Cartas'
  },

  // METAGAME & SPECIAL EXCLUSIVES (5 Achievements)
  {
    id: 'ACH_RECOLECTOR_100',
    name: 'Minero de la Grieta 💵',
    description: 'Consigue recolectar 100 monedas de oro en una única partida activa.',
    reward: 60,
    emoji: '💵',
    category: 'Especial'
  },
  {
    id: 'ACH_RECOLECTOR_500',
    name: 'Caja Recaudadora Llena 💎',
    description: 'Recolecta 500 monedas de oro en una sola run espacial.',
    reward: 200,
    emoji: '💎',
    category: 'Especial'
  },
  {
    id: 'ACH_RECOLECTOR_1000',
    name: 'Plaga de la Codicia 💸',
    description: 'Obtén 1000 suntuosas monedas en una sola run.',
    reward: 500,
    emoji: '💸',
    category: 'Especial'
  },
  {
    id: 'ACH_META_GOLD_5000',
    name: 'Millonario Metajuego 🏦',
    description: 'Acumula un total de 5,000 monedas en tu perfil bancario histórico. Desbloquea a Vekt, Tecnomante.',
    reward: 1000,
    emoji: '🏦',
    category: 'Especial',
    unlocksCharacterId: 'vekt'
  },
  {
    id: 'ACH_CHAMPION_10',
    name: 'Leyenda Consagrada 🌌',
    description: 'Desbloquea 10 logros diferentes del juego.',
    reward: 500,
    emoji: '🌌',
    category: 'Especial'
  }
];
