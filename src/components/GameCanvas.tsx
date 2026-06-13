import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  playShootSound, 
  playHitSound, 
  playXpSound, 
  playLevelUpSound, 
  playThunderSound, 
  playHurtSound 
} from '../utils/audio';
import { GameState, UpgradeAction, UpgradeOption, Player, Enemy, Projectile, XPItem, DamageText, PowerShrine, LightningWarning, VisualLightning, VisualShockwave, RelicId, Card, DeckState, MetaUpgrades, Character } from '../types';
import { Shield, Sparkles, Zap, Heart, Swords, RotateCw, Compass, Hourglass, Activity, Award, Snowflake, Skull, Flame, HeartPulse, Footprints } from 'lucide-react';

interface VisualParticle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  type: 'flame' | 'ice' | 'toxin' | 'lightning_spark';
}

interface GameCanvasProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  playerUpgrades: Record<UpgradeAction, number>;
  playerRelics: Record<RelicId, number>;
  ownedCardCounts: Record<UpgradeAction, number>;
  purchasedSkills: Record<string, boolean>;
  canvasXpToSync: number;
  onOpenGodAltar: (xp: number, level: number, ownedCards: UpgradeAction[]) => void;
  onOpenShuffleAltar: () => void;
  activeShuffleSkills: string[];
  onLevelUp: (options: UpgradeOption[]) => void;
  onGameOver: (finalKills: number, finalLevel: number, finalTime: number) => void;
  onWin: (finalKills: number, finalLevel: number, finalTime: number) => void;
  moveDirection: { dx: number; dy: number };
  metaUpgrades: MetaUpgrades;
  onAchievementsTriggered?: (achId: string) => void;
  selectedCharacter: Character;
}

// Available upgrade list templates
const UPGRADE_POOL: Omit<UpgradeOption, 'level'>[] = [
  // Core / Neutral Weapons
  { id: 'fuego_rapido', name: 'Ráfaga de Plasma', description: 'Dispara proyectiles comunes de fuego veloz al enemigo más cercano.', maxLevel: 5, icon: 'Zap', type: 'active' },
  { id: 'fuego_abrasador', name: 'Ráfaga Ígnea', description: 'Dispara continuas oleadas de fuego destructivas que calcinan a los enemigos.', maxLevel: 5, icon: 'Flame', type: 'active' },
  { id: 'garlic_shield', name: 'Campo de Fuerza', description: 'Un escudo protector brillante alrededor de ti que daña continuamente en área.', maxLevel: 5, icon: 'Shield', type: 'active' },
  { id: 'relampago', name: 'Relámpago Orbital', description: 'Invoca truenos que caen del cielo sobre enemigos aleatorios causando daño masivo.', maxLevel: 5, icon: 'CloudLightning', type: 'active' },
  { id: 'boomerang', name: 'Espiral de Bumeranes', description: 'Lanza bumeranes de energía cinética que viajan, perforan y regresan a ti.', maxLevel: 5, icon: 'RotateCw', type: 'active' },
  { id: 'espadas_voladoras', name: 'Hojas Danzantes', description: 'Espadas de energía orbitantes que despedazan a los enemigos por contacto.', maxLevel: 5, icon: 'RotateCw', type: 'active' },
  { id: 'proyectiles_hielo', name: 'Escarcha Glacial', description: 'Arroja agujas congeladas que dañan y ralentizan al rival temporalmente.', maxLevel: 5, icon: 'Sparkles', type: 'active' },
  { id: 'veneno_toxico', name: 'Néctar Corrosivo', description: 'Arroja una ampolla de ácido que impregna el suelo con charcos de veneno dañino.', maxLevel: 5, icon: 'Skull', type: 'active' },
  { id: 'granada_area', name: 'Bomba Volcánica', description: 'Lanza granadas de demolición que detonan en un impacto de área masiva e infligen daño crítico.', maxLevel: 5, icon: 'Flame', type: 'active' },

  // Ignis Starting & Class Cards
  { id: 'chispa_inicial', name: 'Chispa Inicial', description: 'Dispara chispas de fuego erráticas y rápidas en todas direcciones de forma aleatoria.', maxLevel: 5, icon: 'Sparkles', type: 'active' },
  { id: 'nova_incineradora', name: 'Nova Incineradora', description: 'Detona explosiones térmicas radiales de gran impacto atadas al héroe.', maxLevel: 5, icon: 'Zap', type: 'active' },
  { id: 'muro_llamas', name: 'Muro de Llamas', description: 'Despliega charcos circulares ardientes en el suelo de forma persistente.', maxLevel: 5, icon: 'Flame', type: 'active' },

  // Kaelen Starting & Class Cards
  { id: 'filo_basico', name: 'Filo Rúnico', description: 'Lanza filos rectos de acero puro y alta perforación al enemigo más cercano.', maxLevel: 5, icon: 'Swords', type: 'active' },
  { id: 'escudo_repulsivo', name: 'Campo Repulsivo', description: 'Genera un área de empuje continuo alrededor del héroe, repeliendo a los enemigos.', maxLevel: 5, icon: 'Shield', type: 'active' },
  { id: 'chispazo_encadenado', name: 'Chispazo Encadenado', description: 'Lanza velocísimas chispas eléctricas encadenadas que saltan de objetivo en objetivo.', maxLevel: 5, icon: 'Zap', type: 'active' },

  // Vipera Starting & Class Cards
  { id: 'dardo_toxico', name: 'Dardo Tóxico', description: 'Dispara aguijones envenenados de alta velocidad y penetración con daño progresivo.', maxLevel: 5, icon: 'Skull', type: 'active' },
  { id: 'gas_miasmatico', name: 'Gas Miasmático', description: 'Despliega nubes tóxicas verdes estáticas que provocan daño y asfixia constante.', maxLevel: 5, icon: 'CloudLightning', type: 'active' },
  { id: 'adrenalina', name: 'Inyección de Adrenalina', description: 'Aplica un bufo de adrenalina que aumenta masivamente tu velocidad de movimiento de forma temporal.', maxLevel: 5, icon: 'Gauge', type: 'active' },

  // Umbra Starting & Class Cards
  { id: 'micro_singularidad', name: 'Micro-Singularidad', description: 'Arroja esferas gravitatorias de compresión que succionan enemigos.', maxLevel: 5, icon: 'Sparkles', type: 'active' },
  { id: 'agujero_negro', name: 'Agujero Negro', description: 'Cierra el espaciotiempo creando un centro gravitacional masivo que atrae a la horda.', maxLevel: 5, icon: 'RotateCw', type: 'active' },
  { id: 'saeta_almica', name: 'Saeta Álmica', description: 'Lanza proyectiles espirituales penetrantes que minan defensas.', maxLevel: 5, icon: 'Swords', type: 'active' },

  // Other Actions
  { id: 'vendaje', name: 'Vendaje de Emergencia', description: 'Curación rápida instantánea para restaurar tu salud en situaciones de riesgo (+20 HP).', maxLevel: 5, icon: 'Heart', type: 'active' },
  { id: 'daga_contrabando', name: 'Dagas de Contrabando', description: 'Dispara ráfagas veloces de dagas afiladas en la dirección de la mirada.', maxLevel: 5, icon: 'Swords', type: 'active' },
  { id: 'pergamino_reciclaje', name: 'Pergamino de Reciclaje', description: 'Descarta la cola actual de inmediato y reduce el tiempo de rebarajado.', maxLevel: 5, icon: 'RotateCw', type: 'active' },
  { id: 'esquirla_gelida', name: 'Esquirla Gélida', description: 'Proyectiles de hielo lineales rápidos que ralentizan a los rivales.', maxLevel: 5, icon: 'Sparkles', type: 'active' },
  { id: 'tormenta_granizo', name: 'Tormenta de Granizo', description: 'Genera una ventisca concéntrica de fragmentos gélidos que ralentizan continuamente.', maxLevel: 5, icon: 'CloudLightning', type: 'active' },
  { id: 'crio_escudo', name: 'Crio-Escudo', description: 'Absorbe un impacto completo al 100%. Al romperse, congela perimetralmente.', maxLevel: 5, icon: 'Shield', type: 'active' },
  { id: 'aura_induccion', name: 'Aura de Inducción', description: 'Establece un campo electromagnético que provoca constantes descargas eléctricas erráticas.', maxLevel: 5, icon: 'RotateCw', type: 'active' },
  { id: 'sobrecarga_bateria', name: 'Sobrecarga de Batería', description: 'Sobrecarga el nexo energético acelerando el tiempo de ejecución un 50% de forma temporal.', maxLevel: 5, icon: 'Zap', type: 'active' },
  { id: 'catalizador_toxinas', name: 'Catalizador de Toxinas', description: 'Un proceso alquímico que te cura puntos de vida por cada enemigo que muera intoxicado.', maxLevel: 5, icon: 'HeartPulse', type: 'active' },
  { id: 'fisura_inestable', name: 'Fisura Inestable', description: 'Abre grietas interdimensionales letales que consumen un 25% de swarmers.', maxLevel: 5, icon: 'Zap', type: 'active' },
  { id: 'segador_almas', name: 'Segador de Almas', description: 'Invoca guadañas flotantes orbitantes de gran velocidad.', maxLevel: 5, icon: 'Swords', type: 'active' },
  { id: 'festin_alla', name: 'Festín del Más Allá', description: 'Cosecha fragmentos de almas espectrales que restauran salud.', maxLevel: 5, icon: 'HeartPulse', type: 'active' },

  // Stats / Passives
  { id: 'iman', name: 'Módulo Imán', description: 'Aumenta el radio de atracción de gemas de experiencia un +15% por nivel.', maxLevel: 5, icon: 'Magnet', type: 'stat' },
  { id: 'regen', name: 'Nano-Regeneración', description: 'Regenera salud de forma pasiva constantemente (+0.5 HP/s por nivel).', maxLevel: 5, icon: 'HeartPulse', type: 'stat' },
  { id: 'speed_up', name: 'Sobrecarga de Servos', description: 'Aumenta la velocidad táctica de movimiento un +10% por nivel.', maxLevel: 5, icon: 'Gauge', type: 'stat' },
  { id: 'high_damage', name: 'Potenciador de Daño', description: 'Incrementa la potencia destructiva de todo tu mazo un +10% por nivel.', maxLevel: 5, icon: 'Swords', type: 'stat' },
  { id: 'max_hp', name: 'Blindaje de Titanio', description: 'Aumenta la salud máxima de tu chasis en +20 HP de forma permanente.', maxLevel: 5, icon: 'Heart', type: 'stat' },
];

export interface Ramp {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fromZ: number; // e.g. 0 (Ground)
  toZ: number;   // e.g. 1 (Level 2) or 2 (Level 3)
}

export interface Platform {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  z: number; // 1 = Level 2, 2 = Level 3
}

export interface Obstacle {
  id: string;
  x: number;
  y: number;
  radius: number; // For squares, this represents half-width/half-height
  isSquare: boolean;
  color: string;
  z: number; // 0, 1, 2, or -1 (blocks all heights)
  name: string;
}

const INITIAL_HAND_PLATFORMS: Platform[] = [
  // --- LEVEL 2 (Extensively Expanded base platforms) ---
  {
    id: 'plat_center_l2',
    name: 'Megaciudad Central (Nvl 2)',
    x: 1000,
    y: 1000,
    width: 1000,
    height: 1000,
    color: '#8b5cf6', // purple
    z: 1,
    bevelSize: 32,
  },
  {
    id: 'plat_west_l2',
    name: 'Sector de Ensamblaje (Nvl 2)',
    x: 200,
    y: 700,
    width: 500,
    height: 500,
    color: '#06b6d4', // cyan
    z: 1,
    bevelSize: 28,
  },
  {
    id: 'plat_east_l2',
    name: 'Generador Térmico (Nvl 2)',
    x: 2300,
    y: 1200,
    width: 550,
    height: 600,
    color: '#10b981', // emerald
    z: 1,
    bevelSize: 28,
  },

  // --- LEVEL 3 (Smaller elevated platforms centered over Level 2 or separate) ---
  {
    id: 'plat_center_l3',
    name: 'Santuario del Núcleo (Nvl 3)',
    x: 1350,
    y: 1350,
    width: 300,
    height: 300,
    color: '#f43f5e', // rose/crimson
    z: 2,
    bevelSize: 24,
  },
  {
    id: 'plat_west_l3',
    name: 'Torre de Transmisiones (Nvl 3)',
    x: 300,
    y: 800,
    width: 220,
    height: 220,
    color: '#ec4899', // pink
    z: 2,
    bevelSize: 18,
  },
  {
    id: 'plat_east_l3',
    name: 'Cámara de Fusión Avanzada (Nvl 3)',
    x: 2470,
    y: 1350,
    width: 210,
    height: 300,
    color: '#eab308', // gold
    z: 2,
    bevelSize: 18,
  }
];

const INITIAL_HAND_RAMPS: Ramp[] = [
  // --- From Level 1 (Ground) to Level 2 (Platform Z: 1) ---
  { id: 'ramp_center_east', x: 2000, y: 1450, width: 120, height: 100, fromZ: 0, toZ: 1 },
  { id: 'ramp_center_west', x: 880, y: 1450, width: 120, height: 100, fromZ: 0, toZ: 1 },
  { id: 'ramp_center_north', x: 1450, y: 880, width: 100, height: 120, fromZ: 0, toZ: 1 },
  { id: 'ramp_center_south', x: 1450, y: 2000, width: 100, height: 120, fromZ: 0, toZ: 1 },
  { id: 'ramp_west_ent', x: 700, y: 910, width: 120, height: 80, fromZ: 0, toZ: 1 },
  { id: 'ramp_east_ent', x: 2185, y: 1460, width: 115, height: 80, fromZ: 0, toZ: 1 },

  // --- From Level 2 (Platform Z: 1) to Level 3 (Platform Z: 2) (SCALED FOR PROPER DEPTH PERSPECTIVE) ---
  { id: 'ramp_center_top_n', x: 1445, y: 1260, width: 110, height: 90, fromZ: 1, toZ: 2 },
  { id: 'ramp_center_top_s', x: 1445, y: 1650, width: 110, height: 90, fromZ: 1, toZ: 2 },
  { id: 'ramp_center_top_w', x: 1260, y: 1445, width: 90, height: 110, fromZ: 1, toZ: 2 },
  { id: 'ramp_center_top_e', x: 1650, y: 1445, width: 90, height: 110, fromZ: 1, toZ: 2 },
  { id: 'ramp_west_top', x: 360, y: 1020, width: 100, height: 80, fromZ: 1, toZ: 2 },
  { id: 'ramp_east_top', x: 2515, y: 1270, width: 120, height: 80, fromZ: 1, toZ: 2 }
];

export const PLATFORMS: Platform[] = [...INITIAL_HAND_PLATFORMS];
export const RAMPS: Ramp[] = [...INITIAL_HAND_RAMPS];

// Presets for solid static obstacles (fully geometric, no emojis to prevent visual noise)
export const STATIC_OBSTACLES: Obstacle[] = [
  // Tall Obsidian Pillars (Z: -1 blocks both)
  { id: 'pillar_1', x: 1150, y: 1150, radius: 24, isSquare: false, color: '#a855f7', z: -1, name: 'Pilar Cuántico A' },
  { id: 'pillar_2', x: 1850, y: 1150, radius: 24, isSquare: false, color: '#a855f7', z: -1, name: 'Pilar Cuántico B' },
  { id: 'pillar_3', x: 1150, y: 1850, radius: 24, isSquare: false, color: '#a855f7', z: -1, name: 'Pilar Cuántico C' },
  { id: 'pillar_4', x: 1850, y: 1850, radius: 24, isSquare: false, color: '#a855f7', z: -1, name: 'Pilar Cuántico D' },

  // Cyber Boxes on Platform Deck 2
  { id: 'box_plat_1', x: 1250, y: 1250, radius: 18, isSquare: true, color: '#312e81', z: 1, name: 'Bloque Ciber A' },
  { id: 'box_plat_2', x: 1750, y: 1750, radius: 18, isSquare: true, color: '#1e3a8a', z: 1, name: 'Bloque Ciber B' },
  
  // High-Tech Pylon Core on Level 3 Top Platform
  { id: 'box_plat_3', x: 1500, y: 1500, radius: 20, isSquare: true, color: '#e11d48', z: 2, name: 'Núcleo Central Megaciudad' },

  // Ground level heavy structures (Z = 0)
  { id: 'heavy_1', x: 450, y: 1500, radius: 26, isSquare: true, color: '#475569', z: 0, name: 'Bloque Industrial A' },
  { id: 'heavy_2', x: 2550, y: 1500, radius: 26, isSquare: true, color: '#475569', z: 0, name: 'Bloque Industrial B' }
];

// Procedural ground-level structures generated on startup (placed to prevent starting center block)
export const PROCEDURAL_OBSTACLES: Obstacle[] = [];
export const generateProceduralObstacles = () => {
  if (PROCEDURAL_OBSTACLES.length > 0) return;
  const colors = ['#64748b', '#475569', '#38bdf8', '#ef4444', '#10b981'];
  for (let i = 0; i < 40; i++) {
    const rx = Math.random() * 2800 + 100;
    const ry = Math.random() * 2800 + 100;
    
    // Check if overlaps with starting area (within 240px from map center)
    const distToCenter = Math.sqrt((rx - 1500) ** 2 + (ry - 1500) ** 2);
    if (distToCenter < 240) continue;
    
    // Check if overlaps with any defined platform rectangle (with 60px padding)
    let overlapsPlatform = false;
    for (const plat of PLATFORMS) {
      if (rx >= plat.x - 60 && rx <= plat.x + plat.width + 60 && ry >= plat.y - 60 && ry <= plat.y + plat.height + 60) {
        overlapsPlatform = true;
        break;
      }
    }
    if (overlapsPlatform) continue;

    const isSquare = Math.random() > 0.5;
    const color = colors[Math.floor(Math.random() * colors.length)];
    PROCEDURAL_OBSTACLES.push({
      id: `proc_obs_${i}`,
      x: rx,
      y: ry,
      radius: 12 + Math.floor(Math.random() * 12),
      isSquare,
      color,
      z: 0, // Ground level
      name: `Caja Ciber-${i}`
    });
  }
};
generateProceduralObstacles();

// Unified list of all active obstacles
export const ALL_OBSTACLES = [...STATIC_OBSTACLES, ...PROCEDURAL_OBSTACLES];

class SeededRandom {
  private seed: number;
  constructor(seed: number) {
    this.seed = seed;
  }
  next() {
    const x = Math.sin(this.seed++) * 10000;
    return x - Math.floor(x);
  }
  range(min: number, max: number) {
    return min + this.next() * (max - min);
  }
  choice<T>(arr: T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
}

const CHUNK_SIZE = 3000;
const chunksTracked = new Set<string>(['0,0']); // preloaded starter chunk

const generateProceduralChunk = (cx: number, cy: number) => {
  const seed = cx * 1923 + cy * 5431;
  const rand = new SeededRandom(seed);

  const chunkMinX = cx * CHUNK_SIZE;
  const chunkMinY = cy * CHUNK_SIZE;
  const padding = 340;

  // Generate 1 or 2 Level 2 platforms in this exploration chunk!
  const numPlats = Math.floor(rand.range(1, 3)); 
  const techColors = ['#06b6d4', '#10b981', '#8b5cf6', '#ec4899', '#f43f5e', '#eab308'];
  const techNames = [
    'Sub-Estación', 'Distribuidor', 'Terminal', 'Nexo de Carga', 'Silo Térmico', 
    'Área de Extracción', 'Plataforma de Datos', 'Generador Auxiliar', 'Procesador',
    'Matriz de Fusión', 'Núcleo Periférico', 'Puerto de Enlace', 'Cámara de Presión'
  ];

  for (let i = 0; i < numPlats; i++) {
    const pWidth = Math.floor(rand.range(550, 980));
    const pHeight = Math.floor(rand.range(550, 980));

    let pX = chunkMinX + padding + Math.floor(rand.range(0, CHUNK_SIZE - pWidth - padding * 2));
    let pY = chunkMinY + padding + Math.floor(rand.range(0, CHUNK_SIZE - pHeight - padding * 2));

    const color = rand.choice(techColors);
    const prefixName = rand.choice(techNames);
    const name = `${prefixName} [${cx}:${cy}]`;

    const platId = `proc_plat_${cx}_${cy}_${i}`;
    const newPlat: Platform = {
      id: platId,
      name,
      x: pX,
      y: pY,
      width: pWidth,
      height: pHeight,
      color,
      z: 1,
      bevelSize: Math.floor(rand.range(28, 55)),
    };

    PLATFORMS.push(newPlat);

    // Add 1 or 2 asymmetric Level 1 -> Level 2 ramps to this platform
    const rampCount = Math.floor(rand.range(1, 3));
    const sides = ['N', 'S', 'E', 'W'];
    const chosenSides: string[] = [];

    for (let r = 0; r < rampCount; r++) {
      let side = rand.choice(sides);
      if (chosenSides.includes(side)) {
        side = sides.find(s => !chosenSides.includes(s)) || 'N';
      }
      chosenSides.push(side);

      let rx = pX;
      let ry = pY;
      let rw = 120;
      let rh = 100;

      if (side === 'N') {
        rw = 120;
        rh = 100;
        const offset = rand.range(60, pWidth - rw - 60);
        rx = pX + offset;
        ry = pY - rh;
      } else if (side === 'S') {
        rw = 120;
        rh = 100;
        const offset = rand.range(60, pWidth - rw - 60);
        rx = pX + offset;
        ry = pY + pHeight;
      } else if (side === 'W') {
        rw = 100;
        rh = 120;
        const offset = rand.range(60, pHeight - rh - 60);
        rx = pX - rw;
        ry = pY + offset;
      } else { // E
        rw = 100;
        rh = 120;
        const offset = rand.range(60, pHeight - rh - 60);
        rx = pX + pWidth;
        ry = pY + offset;
      }

      RAMPS.push({
        id: `proc_ramp_l12_${cx}_${cy}_${i}_${r}`,
        x: rx,
        y: ry,
        width: rw,
        height: rh,
        fromZ: 0,
        toZ: 1
      });
    }

    // 70% probability to stack a Level 3 platform on top of Level 2
    if (rand.next() < 0.70 && pWidth > 450 && pHeight > 450) {
      const l3W = Math.floor(rand.range(250, Math.min(pWidth - 120, 450)));
      const l3H = Math.floor(rand.range(250, Math.min(pHeight - 120, 450)));

      const l3X = pX + Math.floor(rand.range(60, pWidth - l3W - 60));
      const l3Y = pY + Math.floor(rand.range(60, pHeight - l3H - 60));

      const l3Color = rand.choice(techColors.filter(c => c !== color));
      
      PLATFORMS.push({
        id: `proc_plat_l3_${cx}_${cy}_${i}`,
        name: `Núcleo de Enlace ${prefixName}`,
        x: l3X,
        y: l3Y,
        width: l3W,
        height: l3H,
        color: l3Color,
        z: 2,
        bevelSize: Math.floor(rand.range(20, 32))
      });

      // Add a properly scaled grand ramp from Level 2 to Level 3
      let r3x = l3X;
      let r3y = l3Y;
      let r3w = 110;
      let r3h = 90;

      const l3Side = rand.choice(sides);
      if (l3Side === 'N') {
        r3w = 110;
        r3h = 90;
        const offset = rand.range(40, l3W - r3w - 40);
        r3x = l3X + offset;
        r3y = l3Y - r3h;
      } else if (l3Side === 'S') {
        r3w = 110;
        r3h = 90;
        const offset = rand.range(40, l3W - r3w - 40);
        r3x = l3X + offset;
        r3y = l3Y + l3H;
      } else if (l3Side === 'W') {
        r3w = 90;
        r3h = 110;
        const offset = rand.range(40, l3H - r3h - 40);
        r3x = l3X - r3w;
        r3y = l3Y + offset;
      } else { // E
        r3w = 90;
        r3h = 110;
        const offset = rand.range(40, l3H - r3h - 40);
        r3x = l3X + l3W;
        r3y = l3Y + offset;
      }

      RAMPS.push({
        id: `proc_ramp_l23_${cx}_${cy}_${i}`,
        x: r3x,
        y: r3y,
        width: r3w,
        height: r3h,
        fromZ: 1,
        toZ: 2
      });
    }
  }
};

const ensureChunksAroundPosition = (centerX: number, centerY: number) => {
  const currentChunkX = Math.floor(centerX / CHUNK_SIZE);
  const currentChunkY = Math.floor(centerY / CHUNK_SIZE);

  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      const cx = currentChunkX + dx;
      const cy = currentChunkY + dy;
      const key = `${cx},${cy}`;

      if (chunksTracked.has(key)) continue;
      chunksTracked.add(key);

      if (cx === 0 && cy === 0) continue; // hand-designed starting sector
      generateProceduralChunk(cx, cy);
    }
  }
};

const getDeckColor = (z: number, platColor?: string): string => {
  if (z === 0) return '#04040a'; // Matt deep space void floor
  if (!platColor) return z === 1 ? '#0e111b' : '#1b1122';

  // Make each sector distinct and beautifully shaded
  if (platColor === '#06b6d4') return '#071524'; // Cyan Sector deck (deep tech teal slate)
  if (platColor === '#10b981') return '#051812'; // Emerald Sector deck (deep jade tech slate)
  if (platColor === '#8b5cf6') return '#120d26'; // Purple Sector deck (deep indigo slate)
  if (platColor === '#f43f5e') return '#200c14'; // Rose Sector deck (rich rose crimson satin slate)
  if (platColor === '#ec4899') return '#220a17'; // Pink Sector deck (matching rose crimson / pink)
  if (platColor === '#eab308') return '#1d1706'; // Gold Sector deck (rich dark bronze gold slate)
  return z === 1 ? '#090d16' : '#140c1a';
};

// Helper to get platform/ground color at a given layer Z and position
const getZColor = (z: number, x: number, y: number): string => {
  if (z === 0) return '#04040a'; // Dark slate ground
  // Precise proximity platform search
  for (const plat of PLATFORMS) {
    if (plat.z === z && x >= plat.x - 300 && x <= plat.x + plat.width + 300 && y >= plat.y - 300 && y <= plat.y + plat.height + 300) {
      return getDeckColor(z, plat.color);
    }
  }
  if (z === 1) return '#120d26'; // Violet Center default
  return '#200c14'; // Crimson Center default
};

interface Interval {
  start: number;
  end: number;
}

const subtractIntervals = (total: Interval, blockedList: Interval[]): Interval[] => {
  let result: Interval[] = [total];
  for (const blocked of blockedList) {
    const nextResult: Interval[] = [];
    for (const seg of result) {
      if (blocked.end <= seg.start || blocked.start >= seg.end) {
        nextResult.push(seg);
      } else {
        if (blocked.start > seg.start) {
          nextResult.push({ start: seg.start, end: blocked.start });
        }
        if (blocked.end < seg.end) {
          nextResult.push({ start: blocked.end, end: seg.end });
        }
      }
    }
    result = nextResult;
  }
  return result;
};

const getClippingIntervals = (
  platZ: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  orientation: 'H' | 'V'
): Interval[] => {
  const result: Interval[] = [];
  for (const R of RAMPS) {
    if (R.toZ !== platZ) continue;

    if (orientation === 'H') {
      const isVerticallyAdjacent = (y1 >= R.y - 15 && y1 <= R.y + R.height + 15);
      const minSegX = Math.min(x1, x2);
      const maxSegX = Math.max(x1, x2);
      const overlapsX = (R.x + R.width >= minSegX - 5 && R.x <= maxSegX + 5);
      if (isVerticallyAdjacent && overlapsX) {
        result.push({ start: R.x - 2, end: R.x + R.width + 2 });
      }
    } else {
      const isHorizontallyAdjacent = (x1 >= R.x - 15 && x1 <= R.x + R.width + 15);
      const minSegY = Math.min(y1, y2);
      const maxSegY = Math.max(y1, y2);
      const overlapsY = (R.y + R.height >= minSegY - 5 && R.y <= maxSegY + 5);
      if (isHorizontallyAdjacent && overlapsY) {
        result.push({ start: R.y - 2, end: R.y + R.height + 2 });
      }
    }
  }
  return result;
};

const drawSegmentedLine = (
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  platZ: number,
  camX: number,
  camY: number,
  drawCallback: (startX: number, startY: number, endX: number, endY: number) => void
) => {
  const orientation = Math.abs(y1 - y2) < 2 ? 'H' : 'V';
  const totalLength = orientation === 'H' ? Math.abs(x1 - x2) : Math.abs(y1 - y2);
  const startCoord = orientation === 'H' ? Math.min(x1, x2) : Math.min(y1, y2);
  const endCoord = startCoord + totalLength;

  const totalInterval: Interval = { start: startCoord, end: endCoord };
  const blocked = getClippingIntervals(platZ, x1, y1, x2, y2, orientation);
  const survivors = subtractIntervals(totalInterval, blocked);

  survivors.forEach(seg => {
    if (orientation === 'H') {
      drawCallback(seg.start, y1, seg.end, y1);
    } else {
      drawCallback(x1, seg.start, x1, seg.end);
    }
  });
};

const getDynamicNavigationTarget = (ex: number, ey: number, px: number, py: number, ez: number): { x: number; y: number } => {
  let blockingPlat: Platform | null = null;
  const samples = 8;
  
  for (const plat of PLATFORMS) {
    if (plat.z <= ez) continue; // Enemy is already at this level or higher, can walk over it!
    
    // Check line segment intersection against the platform rectangle boundaries
    let intersects = false;
    const padding = 15; // little margin
    const minX = plat.x - padding;
    const maxX = plat.x + plat.width + padding;
    const minY = plat.y - padding;
    const maxY = plat.y + plat.height + padding;

    for (let i = 1; i < samples; i++) {
      const tx = ex + (px - ex) * (i / samples);
      const ty = ey + (py - ey) * (i / samples);
      if (tx >= minX && tx <= maxX && ty >= minY && ty <= maxY) {
        intersects = true;
        break;
      }
    }

    if (intersects) {
      if (!blockingPlat || plat.z > blockingPlat.z) {
        blockingPlat = plat;
      }
    }
  }

  if (!blockingPlat) {
    return { x: px, y: py }; // Path is clear!
  }

  // Path is blocked! Calculate waypoint to navigate around the blocking platform.
  const b = 50; // navigation padding around blocking platform
  const platMinX = blockingPlat.x - b;
  const platMaxX = blockingPlat.x + blockingPlat.width + b;
  const platMinY = blockingPlat.y - b;
  const platMaxY = blockingPlat.y + blockingPlat.height + b;

  const corners = [
    { x: platMinX, y: platMinY }, // Top-Left
    { x: platMaxX, y: platMinY }, // Top-Right
    { x: platMinX, y: platMaxY }, // Bottom-Left
    { x: platMaxX, y: platMaxY }  // Bottom-Right
  ];

  let bestCorner = corners[0];
  let minTotalDist = Infinity;

  for (const c of corners) {
    // Avoid routing waypoint inside another platform of higher level
    let waypointBlocked = false;
    for (const other of PLATFORMS) {
      if (other !== blockingPlat && other.z > ez && 
          c.x >= other.x - 5 && c.x <= other.x + other.width + 5 && 
          c.y >= other.y - 5 && c.y <= other.y + other.height + 5) {
        waypointBlocked = true;
        break;
      }
    }
    if (waypointBlocked) continue;

    const distToCorner = Math.sqrt((c.x - ex) ** 2 + (c.y - ey) ** 2);
    const distToPlayer = Math.sqrt((px - c.x) ** 2 + (py - c.y) ** 2);
    const total = distToCorner + distToPlayer;
    if (total < minTotalDist) {
      minTotalDist = total;
      bestCorner = c;
    }
  }

  return bestCorner;
};

const getGroundNavigationTarget = (ex: number, ey: number, px: number, py: number): { x: number; y: number } => {
  return getDynamicNavigationTarget(ex, ey, px, py, 0);
};

const getLevel2NavigationTarget = (ex: number, ey: number, px: number, py: number): { x: number; y: number } => {
  return getDynamicNavigationTarget(ex, ey, px, py, 1);
};

const getRampEntryPoint = (R: Ramp): { x: number; y: number } => {
  let dir: 'left' | 'right' | 'up' | 'down' = 'right';
  if (R.id === 'ramp_center_east' || R.id === 'ramp_west_ent' || R.id === 'ramp_center_top_e') {
    dir = 'left';
  } else if (R.id === 'ramp_center_west' || R.id === 'ramp_east_ent' || R.id === 'ramp_center_top_w') {
    dir = 'right';
  } else if (R.id === 'ramp_center_north' || R.id === 'ramp_center_top_n' || R.id === 'ramp_east_top') {
    dir = 'down';
  } else if (R.id === 'ramp_center_south' || R.id === 'ramp_center_top_s' || R.id === 'ramp_west_top') {
    dir = 'up';
  }

  if (dir === 'right') {
    return { x: R.x - 15, y: R.y + R.height / 2 };
  } else if (dir === 'left') {
    return { x: R.x + R.width + 15, y: R.y + R.height / 2 };
  } else if (dir === 'down') {
    return { x: R.x + R.width / 2, y: R.y - 15 };
  } else {
    return { x: R.x + R.width / 2, y: R.y + R.height + 15 };
  }
};

const getRampExitPoint = (R: Ramp): { x: number; y: number } => {
  let dir: 'left' | 'right' | 'up' | 'down' = 'right';
  if (R.id === 'ramp_center_east' || R.id === 'ramp_west_ent' || R.id === 'ramp_center_top_e') {
    dir = 'left';
  } else if (R.id === 'ramp_center_west' || R.id === 'ramp_east_ent' || R.id === 'ramp_center_top_w') {
    dir = 'right';
  } else if (R.id === 'ramp_center_north' || R.id === 'ramp_center_top_n' || R.id === 'ramp_east_top') {
    dir = 'down';
  } else if (R.id === 'ramp_center_south' || R.id === 'ramp_center_top_s' || R.id === 'ramp_west_top') {
    dir = 'up';
  }

  if (dir === 'right') {
    return { x: R.x + R.width + 15, y: R.y + R.height / 2 };
  } else if (dir === 'left') {
    return { x: R.x - 15, y: R.y + R.height / 2 };
  } else if (dir === 'down') {
    return { x: R.x + R.width / 2, y: R.y + R.height + 15 };
  } else {
    return { x: R.x + R.width / 2, y: R.y - 15 };
  }
};

const getPlatformAt = (x: number, y: number): Platform | null => {
  let matched: Platform | null = null;
  for (const plat of PLATFORMS) {
    if (x >= plat.x && x <= plat.x + plat.width && y >= plat.y && y <= plat.y + plat.height) {
      if (!matched || plat.z > matched.z) {
        matched = plat;
      }
    }
  }
  return matched;
};

const getRampAt = (x: number, y: number): Ramp | null => {
  for (const ramp of RAMPS) {
    if (x >= ramp.x && x <= ramp.x + ramp.width && y >= ramp.y && y <= ramp.y + ramp.height) {
      return ramp;
    }
  }
  return null;
};

const circleOverlapsRect = (cx: number, cy: number, r: number, rx: number, ry: number, rw: number, rh: number): boolean => {
  const closestX = Math.max(rx, Math.min(cx, rx + rw));
  const closestY = Math.max(ry, Math.min(cy, ry + rh));
  const dist = Math.sqrt((cx - closestX) ** 2 + (cy - closestY) ** 2);
  return dist < r + 5; // 5px buffer for smooth ramp transitions
};

// Core 2.5D coordinate resolving collision engine
export const resolveMovement = (
  oldX: number,
  oldY: number,
  newX: number,
  newY: number,
  radius: number,
  currentZ: number,
  isFlying?: boolean
): { x: number; y: number; z: number; fellOff: boolean } => {
  let resX = newX;
  let resY = newY;
  let resZ = currentZ;
  let fellOff = false;

  // Flying units bypass all standard platform walls/collisions
  if (isFlying) {
    const destP = getPlatformAt(resX, resY);
    resZ = destP ? destP.z : 0;
    
    // Resolve only z === -1 (infinity high obstacle) collision
    for (const obs of ALL_OBSTACLES) {
      if (obs.z !== -1) continue;
      if (obs.isSquare) {
        const half = obs.radius;
        const oMinX = obs.x - half;
        const oMaxX = obs.x + half;
        const oMinY = obs.y - half;
        const oMaxY = obs.y + half;
        if (resX + radius > oMinX && resX - radius < oMaxX &&
            resY + radius > oMinY && resY - radius < oMaxY) {
          const overlapL = (resX + radius) - oMinX;
          const overlapR = oMaxX - (resX - radius);
          const overlapT = (resY + radius) - oMinY;
          const overlapB = oMaxY - (resY - radius);
          const minOverlap = Math.min(overlapL, overlapR, overlapT, overlapB);
          if (minOverlap === overlapL) resX -= overlapL;
          else if (minOverlap === overlapR) resX += overlapR;
          else if (minOverlap === overlapT) resY -= overlapT;
          else resY += overlapB;
        }
      } else {
        const dx = resX - obs.x;
        const dy = resY - obs.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const minDist = radius + obs.radius;
        if (dist < minDist) {
          const overlap = minDist - dist;
          const angle = dist > 0 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
          resX += Math.cos(angle) * overlap;
          resY += Math.sin(angle) * overlap;
        }
      }
    }
    return { x: resX, y: resY, z: resZ, fellOff: false };
  }

  // Check if we are on a ramp first
  const currentRamp = getRampAt(resX, resY);

  if (currentRamp) {
    // If on a ramp, smoothly interpolate height (3D z) and bypass wall collisions entirely
    let t = 0.5;
    let dir: 'left' | 'right' | 'up' | 'down' = 'right';
    if (currentRamp.id === 'ramp_center_east' || currentRamp.id === 'ramp_west_ent' || currentRamp.id === 'ramp_center_top_e') {
      dir = 'left';
    } else if (currentRamp.id === 'ramp_center_west' || currentRamp.id === 'ramp_east_ent' || currentRamp.id === 'ramp_center_top_w') {
      dir = 'right';
    } else if (currentRamp.id === 'ramp_center_north' || currentRamp.id === 'ramp_center_top_n' || currentRamp.id === 'ramp_east_top') {
      dir = 'down';
    } else if (currentRamp.id === 'ramp_center_south' || currentRamp.id === 'ramp_center_top_s' || currentRamp.id === 'ramp_west_top') {
      dir = 'up';
    }

    if (dir === 'right') {
      t = (resX - currentRamp.x) / currentRamp.width;
    } else if (dir === 'left') {
      t = ((currentRamp.x + currentRamp.width) - resX) / currentRamp.width;
    } else if (dir === 'down') {
      t = (resY - currentRamp.y) / currentRamp.height;
    } else {
      t = ((currentRamp.y + currentRamp.height) - resY) / currentRamp.height;
    }
    t = Math.max(0, Math.min(1, t));
    resZ = currentRamp.fromZ + t * (currentRamp.toZ - currentRamp.fromZ);
  } else {
    // Standard terrain check
    const destPlat = getPlatformAt(resX, resY);

    if (destPlat) {
      const zP = destPlat.z; // Heights: 1 or 2
      
      if (currentZ >= zP - 0.25) {
        // We are on or above the platform level. Snap to the platform height
        if (currentZ > zP + 0.1) {
          // Fell from a higher platform (e.g. Z=2 to Z=1)!
          fellOff = true;
        }
        resZ = zP;
      } else {
        // Trying to enter platform without ramp (from lower level). BLOCKED!
        // Pushback against the platform boundary to prevent entering
        const distLeft = Math.abs(oldX - destPlat.x);
        const distRight = Math.abs(oldX - (destPlat.x + destPlat.width));
        const distTop = Math.abs(oldY - destPlat.y);
        const distBottom = Math.abs(oldY - (destPlat.y + destPlat.height));

        const minDist = Math.min(distLeft, distRight, distTop, distBottom);
        if (minDist === distLeft) {
          resX = destPlat.x - radius;
        } else if (minDist === distRight) {
          resX = destPlat.x + destPlat.width + radius;
        } else if (minDist === distTop) {
          resY = destPlat.y - radius;
        } else {
          resY = destPlat.y + destPlat.height + radius;
        }
        resZ = currentZ;
      }
    } else {
      // Ground level zone (Z = 0)
      if (currentZ > 0.1) {
        // Jump/Walk off platform to floor (allowed anywhere!)
        resZ = 0;
        fellOff = true;
      } else {
        resZ = 0;
      }
    }
  }

  // Resolve solid obstacle collision (Square and Round boundaries)
  for (const obs of ALL_OBSTACLES) {
    // Only collide if obstacle matches height level OR blocks both (-1)
    if (obs.z !== -1 && obs.z !== resZ) continue;

    if (obs.isSquare) {
      const half = obs.radius;
      const oMinX = obs.x - half;
      const oMaxX = obs.x + half;
      const oMinY = obs.y - half;
      const oMaxY = obs.y + half;

      if (resX + radius > oMinX && resX - radius < oMaxX &&
          resY + radius > oMinY && resY - radius < oMaxY) {
        const overlapL = (resX + radius) - oMinX;
        const overlapR = oMaxX - (resX - radius);
        const overlapT = (resY + radius) - oMinY;
        const overlapB = oMaxY - (resY - radius);

        const minOverlap = Math.min(overlapL, overlapR, overlapT, overlapB);
        if (minOverlap === overlapL) {
          resX -= overlapL;
        } else if (minOverlap === overlapR) {
          resX += overlapR;
        } else if (minOverlap === overlapT) {
          resY -= overlapT;
        } else {
          resY += overlapB;
        }
      }
    } else {
      const dx = resX - obs.x;
      const dy = resY - obs.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = radius + obs.radius;
      if (dist < minDist) {
        const overlap = minDist - dist;
        const angle = dist > 0 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
        resX += Math.cos(angle) * overlap;
        resY += Math.sin(angle) * overlap;
      }
    }
  }

  return { x: resX, y: resY, z: resZ, fellOff };
};

export default function GameCanvas({
  gameState,
  setGameState,
  playerUpgrades,
  playerRelics,
  ownedCardCounts,
  purchasedSkills,
  canvasXpToSync,
  onOpenGodAltar,
  onOpenShuffleAltar,
  activeShuffleSkills,
  onLevelUp,
  onGameOver,
  onWin,
  moveDirection,
  metaUpgrades,
  onAchievementsTriggered,
  selectedCharacter,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Game state references (to avoid closures in requestAnimationFrame)
  const playerRef = useRef<Player>({
    x: 1500, // Mid of a 3000x3000px map
    y: 1500,
    radius: 17,
    speed: 3.5,
    hp: 100,
    maxHp: 100,
    level: 1,
    xp: 0,
    xpNextLevel: 10,
    magnetRadius: 70,
    damageMultiplier: 1.0,
    cooldownMultiplier: 1.0,
    upgrades: {
      fuego_rapido: 1, // Start with Level 1 Shot by default
      garlic_shield: 0,
      relampago: 0,
      boomerang: 0,
      espadas_voladoras: 0,
      proyectiles_hielo: 0,
      veneno_toxico: 0,
      granada_area: 0,
      iman: 0,
      regen: 0,
      speed_up: 0,
      high_damage: 0,
      max_hp: 0,
    },
    relics: {
      gema_magnetica: 0,
      ritual_rapido: 0,
      corazon_dorado: 0,
      guantelete_fuerza: 0,
      botas_mercurio: 0,
    },
    kills: 0,
  });

  const enemiesRef = useRef<Enemy[]>([]);
  const projectilesRef = useRef<Projectile[]>([]);
  const xpGemsRef = useRef<XPItem[]>([]);
  const damageTextsRef = useRef<DamageText[]>([]);
  const screenShakeRef = useRef<number>(0);
  const landingSquashRef = useRef<number>(0); // Decreases over time to squash the player on landing
  const gameTimeRef = useRef<number>(0); // In seconds
  const lastTimeRef = useRef<number>(0);

  // Cooldown timers
  const shootTimerRef = useRef<number>(0);
  const relampagoTimerRef = useRef<number>(0);
  const boomerangTimerRef = useRef<number>(0);
  const regenTimerRef = useRef<number>(0);
  const spawnTimerRef = useRef<number>(0);
  const iceTimerRef = useRef<number>(0);
  const swordAngleRef = useRef<number>(0);
  const nextBossTimeRef = useRef<number>(60); // Spawns the poop boss every 60s

  // Shrines, warning indicators, and visual shockwaves/lightnings
  const shrinesRef = useRef<PowerShrine[]>([]);
  const lightningWarningsRef = useRef<LightningWarning[]>([]);
  const visualLightningsRef = useRef<VisualLightning[]>([]);
  const visualShockwavesRef = useRef<VisualShockwave[]>([]);
  
  // Power Shrines spawning control
  const lastShrineSpawnTimeRef = useRef<number>(0);
  const lastGodAltarSpawnTimeRef = useRef<number>(0);

  // Metaprogression & achievements tracking refs
  const reactionCountRef = useRef<number>(0);
  const shrineCaptureTimeRef = useRef<number>(0);
  const lastAchievementCheckTimeRef = useRef<number>(0);
  const triggeredAchievementsRef = useRef<Record<string, boolean>>({});

  // Transient visual particles
  const particlesRef = useRef<VisualParticle[]>([]);

  const spawnParticles = (x: number, y: number, color: string, count: number, type: 'flame' | 'ice' | 'toxin' | 'lightning_spark' | 'poison' = 'flame') => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.5 + Math.random() * 3.5;
      particlesRef.current.push({
        id: `part-${Date.now()}-${Math.random()}-${i}`,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.2 + Math.random() * 0.4,
        maxLife: 0.6,
        size: 2 + Math.random() * 3,
        color,
        type,
      });
    }
  };

  // Buff state: hyperdrive mode (2x damage, glowing)
  const hyperchargeTimeRef = useRef<number>(0);

  // Keyboard input state
  const keysPressedRef = useRef<Record<string, boolean>>({});

  // Active upgrades state to render in top overlay HUD
  const [hudStats, setHudStats] = useState({
    level: 1,
    xp: 0,
    xpNextLevel: 10,
    hp: 100,
    maxHp: 100,
    kills: 0,
    time: 0,
    playerX: 0,
    playerY: 0,
    shrines: [] as Array<{
      id: string;
      x: number;
      y: number;
      type: 'shockwave' | 'gems' | 'hypercharge' | 'god_altar';
      label: string;
      color: string;
      emoji: string;
    }>,
  });

  // --- ELEMENTAL STATUS MANAGEMENT, TIMERS & REACTIONS ---
  const spawnDamageText = (x: number, y: number, text: string, color: string) => {
    damageTextsRef.current.push({
      id: `dmg-${Date.now()}-${Math.random()}`,
      x,
      y,
      text,
      color,
      alpha: 1.0,
      life: 0.82,
    });
  };

  const applyElementalStatus = (
    target: Enemy,
    element: 'NONE' | 'FIRE' | 'ICE' | 'LIGHTNING' | 'POISON' | 'VOID' | 'SPECTRAL',
    baseDamage: number
  ) => {
    if (element === 'NONE') return;
    if (!target.activeStatuses) {
      target.activeStatuses = {};
    }
    
    const p = playerRef.current;
    const keyMap: Record<string, string> = {
      'FIRE': 'BURNING',
      'ICE': 'CHILL',
      'LIGHTNING': 'SHOCK',
      'POISON': 'POISONED',
      'VOID': 'VOID_INSTABILITY',
      'SPECTRAL': 'PHASED'
    };

    const targetKey = keyMap[element];
    if (!targetKey) return;

    // 1. FIRE + ICE = [MITIGACIÓN TÉRMICA]
    if ((element === 'FIRE' && target.activeStatuses['CHILL']) || (element === 'ICE' && target.activeStatuses['BURNING'])) {
      reactionCountRef.current++;
      delete target.activeStatuses['CHILL'];
      delete target.activeStatuses['BURNING'];
      target.slowDuration = 0;
      
      const reactDmg = baseDamage * 3.0;
      target.hp -= reactDmg;
      target.flashDuration = 120;
      
      spawnDamageText(target.x, target.y - 30, `MITIGACIÓN TÉRMICA! ${Math.round(reactDmg)} 🌋`, '#fb7185');
      playHitSound();

      visualShockwavesRef.current.push({
        id: `react-vapor-${Date.now()}-${Math.random()}`,
        x: target.x,
        y: target.y,
        radius: 20,
        maxRadius: 100,
        color: '#cbd5e1',
        life: 0.35,
        maxLife: 0.35,
      });
      
      enemiesRef.current.forEach(other => {
        const dx = other.x - target.x;
        const dy = other.y - target.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 0 && dist < 100) {
          const force = 18;
          other.x += (dx / dist) * force;
          other.y += (dy / dist) * force;
        }
      });
      return;
    }

    // 2. LIGHTNING + VOID = [TORMENTA SINGULAR]
    if (element === 'LIGHTNING' && target.activeStatuses['VOID_INSTABILITY']) {
      reactionCountRef.current++;
      let pullCount = 0;
      enemiesRef.current.forEach(other => {
        if (other !== target) {
          const dx = other.x - target.x;
          const dy = other.y - target.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            pullCount++;
          }
        }
      });

      const dmgBonus = 1.0 + (pullCount * 0.15);
      const finalDmg = baseDamage * dmgBonus;
      target.hp -= finalDmg;
      target.flashDuration = 120;
      
      spawnDamageText(target.x, target.y - 25, `TORMENTA SINGULAR! ${Math.round(finalDmg)} ⚡`, '#facc15');
      triggerChainLightning(target, finalDmg, 3);
      return;
    }

    // 3. VENENO + FUEGO = [COMBUSTIÓN QUÍMICA]
    if ((element === 'POISON' && target.activeStatuses['BURNING']) || (element === 'FIRE' && target.activeStatuses['POISONED'])) {
      reactionCountRef.current++;
      delete target.activeStatuses['POISONED'];
      
      const explodeDmg = baseDamage * 2.5;
      target.hp -= explodeDmg;
      target.flashDuration = 120;
      spawnDamageText(target.x, target.y - 30, `💥 COMBUSTIÓN QUÍMICA! ${Math.round(explodeDmg)}`, '#22c55e');
      
      visualShockwavesRef.current.push({
        id: `com-expl-${Date.now()}-${Math.random()}`,
        x: target.x,
        y: target.y,
        radius: 15,
        maxRadius: 120,
        color: '#10b981',
        life: 0.4,
        maxLife: 0.4,
      });

      enemiesRef.current.forEach(other => {
        const dx = other.x - target.x;
        const dy = other.y - target.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          other.hp -= explodeDmg * 0.5;
          other.flashDuration = 120;
          
          if (!other.activeStatuses) other.activeStatuses = {};
          
          other.activeStatuses['BURNING'] = {
            duration: 3.5,
            damagePerSec: baseDamage * 0.5,
            tickTimer: 0.25
          };
          other.activeStatuses['POISONED'] = {
            duration: 4.0,
            damagePerSec: 5,
            tickTimer: 1.0,
            count: 1
          };
        }
      });
      return;
    }

    // 4. HIELO + ESPECTRAL = [FRAGMENTACIÓN]
    const isFrozen = target.activeStatuses['CHILL'] && target.activeStatuses['CHILL'].count! >= 5;
    if (element === 'SPECTRAL' && isFrozen) {
      reactionCountRef.current++;
      delete target.activeStatuses['CHILL'];
      target.slowDuration = 0;
      
      const breakDmg = baseDamage * 2.0;
      target.hp -= breakDmg;
      target.flashDuration = 120;
      spawnDamageText(target.x, target.y - 35, `❄️ FRAGMENTACIÓN! ${Math.round(breakDmg)}`, '#c084fc');
      
      for (let s = 0; s < 8; s++) {
        const angle = (s * Math.PI * 2) / 8;
        projectilesRef.current.push({
          id: `frag-shard-${Date.now()}-${s}-${Math.random()}`,
          x: target.x,
          y: target.y,
          vx: Math.cos(angle),
          vy: Math.sin(angle),
          radius: 8,
          speed: 6.5,
          damage: baseDamage * 0.5,
          color: '#38bdf8',
          type: 'ice',
          element: 'ICE',
        });
      }
      return;
    }

    // 5. VACÍO + ESPECTRAL = [COLAPSO DIMENSIONAL]
    if (element === 'SPECTRAL' && target.activeStatuses['VOID_INSTABILITY']) {
      reactionCountRef.current++;
      const collDmg = baseDamage * 2.2;
      target.hp -= collDmg;
      target.flashDuration = 120;
      spawnDamageText(target.x, target.y - 30, `🔮 COLAPSO DIMENSIONAL! ${Math.round(collDmg)}`, '#a855f7');
      
      const angles = [-0.25, 0.25];
      angles.forEach((offset, idx) => {
        projectilesRef.current.push({
          id: `spectral-col-${Date.now()}-${idx}-${Math.random()}`,
          x: target.x,
          y: target.y,
          vx: Math.cos(Math.random() * Math.PI * 2),
          vy: Math.sin(Math.random() * Math.PI * 2),
          radius: 12,
          speed: 5.5,
          damage: baseDamage * 0.8,
          color: '#cbd5e1',
          type: 'bullet',
          element: 'SPECTRAL',
        });
      });
      return;
    }

    // Standard Stack or Refresh
    if (target.activeStatuses[targetKey]) {
      const existing = target.activeStatuses[targetKey];
      existing.duration = Math.max(existing.duration, (element === 'POISON' ? 5.0 : element === 'ICE' ? 4.0 : 3.0));
      if (element === 'ICE') {
        existing.count = Math.min(5, (existing.count || 1) + 1);
        target.slowDuration = existing.duration;
        target.slowMultiplier = 1.0 - (existing.count * 0.15);
        if (existing.count >= 5) {
          target.slowMultiplier = 0.0; // frozen
        }
      }
    } else {
      if (element === 'FIRE') {
        target.activeStatuses['BURNING'] = {
          duration: 3.0,
          damagePerSec: baseDamage * 0.4,
          tickTimer: 0.25
        };
      } else if (element === 'ICE') {
        target.activeStatuses['CHILL'] = {
          duration: 4.0,
          count: 1
        };
        target.slowDuration = 4.0;
        target.slowMultiplier = 0.85;
      } else if (element === 'LIGHTNING') {
        target.activeStatuses['SHOCK'] = {
          duration: 3.5
        };
      } else if (element === 'POISON') {
        target.activeStatuses['POISONED'] = {
          duration: 5.0,
          damagePerSec: baseDamage * 0.35,
          tickTimer: 1.0,
          count: 1
        };
      } else if (element === 'VOID') {
        target.activeStatuses['VOID_INSTABILITY'] = {
          duration: 4.0
        };
      } else if (element === 'SPECTRAL') {
        target.activeStatuses['PHASED'] = {
          duration: 4.0
        };
      }
    }
  };

  const triggerChainLightning = (startEnemy: Enemy, dmgAmt: number, depth: number) => {
    if (depth <= 0) return;
    let closest: Enemy | null = null;
    let minDist = 150;
    enemiesRef.current.forEach(other => {
      if (other !== startEnemy) {
        const dx = other.x - startEnemy.x;
        const dy = other.y - startEnemy.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minDist) {
          minDist = dist;
          closest = other;
        }
      }
    });

    if (closest) {
      const nextDmg = dmgAmt * 0.80;
      (closest as Enemy).hp -= nextDmg;
      (closest as Enemy).flashDuration = 120;
      spawnDamageText((closest as Enemy).x, (closest as Enemy).y - (closest as Enemy).radius, `⚡ ${Math.round(nextDmg)}`, '#facc15');
      
      visualLightningsRef.current.push({
        id: `light-${Date.now()}-${depth}-${Math.random()}`,
        sx: startEnemy.x,
        sy: startEnemy.y,
        ex: (closest as Enemy).x,
        ey: (closest as Enemy).y,
        life: 0.2,
      });

      triggerChainLightning(closest, nextDmg, depth - 1);
    }
  };

  // --- CARD DECK TEMPLATES, LOGIC & HELPERS ---
  const createCard = (actionId: UpgradeAction, level: number): Card => {
    const cardId = `card-${actionId}-${Date.now()}-${Math.random()}`;
    switch (actionId) {
      // --- NEUTRAL CARDS ---
      case 'filo_basico':
        return {
          id: cardId,
          actionId,
          name: `Filo Básico Lvl.${level}`,
          emoji: '⚔️',
          color: '#cbd5e1',
          description: 'Lanza filos rectos perforantes al enemigo más cercano.',
          type: 'projectile',
          castTime: 0.4,
          level,
          maxShots: 1,
          shotsFired: 0,
          element: 'NONE',
          exileAfterUses: 0,
        };
      case 'adrenalina':
        return {
          id: cardId,
          actionId,
          name: `Inyección de Adrenalina Lvl.${level}`,
          emoji: '💉',
          color: '#e2e8f0',
          description: 'Aplica un bufo masivo de velocidad mientras corre el efecto (+30%).',
          type: 'effect',
          castTime: 0.2,
          duration: 5.0,
          level,
          element: 'NONE',
          exileAfterUses: 2,
        };
      case 'vendaje':
        return {
          id: cardId,
          actionId,
          name: `Vendaje de Emergencia Lvl.${level}`,
          emoji: '🩹',
          color: '#10b981',
          description: 'Cura instantáneamente 20 puntos de vida al jugador al resolverse.',
          type: 'effect',
          castTime: 0.1,
          duration: 0.5,
          level,
          element: 'NONE',
          exileAfterUses: 1,
        };
      case 'escudo_repulsivo':
        return {
          id: cardId,
          actionId,
          name: `Campo Repulsivo Lvl.${level}`,
          emoji: '🛡️',
          color: '#64748b',
          description: 'Genera un área de empuje continuo a los enemigos cercanos.',
          type: 'effect',
          castTime: 0.2,
          duration: 4.0,
          level,
          element: 'NONE',
          exileAfterUses: 0,
        };
      case 'daga_contrabando':
        return {
          id: cardId,
          actionId,
          name: `Dagas de Contrabando Lvl.${level}`,
          emoji: '🗡️',
          color: '#94a3b8',
          description: 'Dispara ráfagas veloces de dagas en la dirección de tu mirada.',
          type: 'projectile',
          castTime: 0.15,
          level,
          maxShots: 6,
          shotsFired: 0,
          element: 'NONE',
          exileAfterUses: 0,
        };
      case 'pergamino_reciclaje':
        return {
          id: cardId,
          actionId,
          name: `Pergamino de Reciclaje Lvl.${level}`,
          emoji: '📜',
          color: '#f59e0b',
          description: 'Descarta la cola actual de inmediato y reduce el rebarajado a 0.5s.',
          type: 'effect',
          castTime: 0.2,
          duration: 0.5,
          level,
          element: 'NONE',
          exileAfterUses: 1,
        };

      // --- FIRE CARDS ---
      case 'fuego_rapido':
        return {
          id: cardId,
          actionId,
          name: `Ráfaga de Plasma Lvl.${level}`,
          emoji: '🔥',
          color: '#f97316',
          description: 'Dispara una ráfaga rápida de proyectiles comunes de fuego.',
          type: 'projectile',
          castTime: 0.55,
          level,
          maxShots: 3,
          shotsFired: 0,
          element: 'FIRE',
        };
      case 'chispa_inicial':
        return {
          id: cardId,
          actionId,
          name: `Chispa Inicial Lvl.${level}`,
          emoji: '💥',
          color: '#fdba74',
          description: 'Dispara chispas de fuego erráticas a direcciones aleatorias.',
          type: 'projectile',
          castTime: 0.5,
          level,
          maxShots: 3,
          shotsFired: 0,
          element: 'FIRE',
        };
      case 'nova_incineradora':
        return {
          id: cardId,
          actionId,
          name: `Nova Incineradora Lvl.${level}`,
          emoji: '🌋',
          color: '#dc2626',
          description: 'Detona explosiones térmicas radiales cíclicas atadas al héroe.',
          type: 'projectile',
          castTime: 1.0,
          level,
          maxShots: 4,
          shotsFired: 0,
          element: 'FIRE',
        };
      case 'muro_llamas':
        return {
          id: cardId,
          actionId,
          name: `Muro de Llamas Lvl.${level}`,
          emoji: '🧱🔥',
          color: '#ea580c',
          description: 'Deja charcos circulares ardientes temporales en el suelo.',
          type: 'effect',
          castTime: 0.3,
          duration: 6.0,
          level,
          element: 'FIRE',
          exileAfterUses: 3,
        };

      // --- ICE CARDS ---
      case 'esquirla_gelida':
        return {
          id: cardId,
          actionId,
          name: `Esquirla Gélida Lvl.${level}`,
          emoji: '🧊',
          color: '#38bdf8',
          description: 'Proyectiles lineales glaciales rápidos que ralentizan enemigos.',
          type: 'projectile',
          castTime: 0.3,
          level,
          maxShots: 3,
          shotsFired: 0,
          element: 'ICE',
        };
      case 'tormenta_granizo':
        return {
          id: cardId,
          actionId,
          name: `Tormenta de Granizo Lvl.${level}`,
          emoji: '🌨️',
          color: '#0284c7',
          description: 'Crea una ventisca gélida concéntrica ralentizadora persistente.',
          type: 'effect',
          castTime: 0.2,
          duration: 5.0,
          level,
          element: 'ICE',
        };
      case 'crio_escudo':
        return {
          id: cardId,
          actionId,
          name: `Crio-Escudo Lvl.${level}`,
          emoji: '❄️🛡️',
          color: '#93c5fd',
          description: 'Absorbe un impacto al 100%. Al romperse, congela el área.',
          type: 'effect',
          castTime: 0.2,
          duration: 8.0,
          level,
          element: 'ICE',
          exileAfterUses: 1,
        };

      // --- LIGHTNING CARDS ---
      case 'chispazo_encadenado':
        return {
          id: cardId,
          actionId,
          name: `Chispazo Encadenado Lvl.${level}`,
          emoji: '⚡',
          color: '#facc15',
          description: 'Lanza chispas eléctricas encadenadas sumamente veloces.',
          type: 'projectile',
          castTime: 0.25,
          level,
          maxShots: 4,
          shotsFired: 0,
          element: 'LIGHTNING',
        };
      case 'aura_induccion':
        return {
          id: cardId,
          actionId,
          name: `Aura de Inducción Lvl.${level}`,
          emoji: '🌀⚡',
          color: '#ca8a04',
          description: 'Campo electromagnético que provoca descargas erráticas continuas.',
          type: 'effect',
          castTime: 0.2,
          duration: 4.5,
          level,
          element: 'LIGHTNING',
        };
      case 'sobrecarga_bateria':
        return {
          id: cardId,
          actionId,
          name: `Sobrecarga Batería Lvl.${level}`,
          emoji: '🔋',
          color: '#22c55e',
          description: 'Hace avanzar la cola de hechizos un 50% más rápido.',
          type: 'effect',
          castTime: 0.2,
          duration: 6.0,
          level,
          element: 'LIGHTNING',
          exileAfterUses: 2,
        };

      // --- POISON CARDS ---
      case 'dardo_toxico':
        return {
          id: cardId,
          actionId,
          name: `Dardo Tóxico Lvl.${level}`,
          emoji: '🎯☣️',
          color: '#84cc16',
          description: 'Dardos venenosos con alta perforación y daño progresivo.',
          type: 'projectile',
          castTime: 0.4,
          level,
          maxShots: 3,
          shotsFired: 0,
          element: 'POISON',
        };
      case 'gas_miasmatico':
        return {
          id: cardId,
          actionId,
          name: `Gas Miasmático Lvl.${level}`,
          emoji: '💨☣️',
          color: '#4ade80',
          description: 'Nubes estáticas esmeraldas dañinas de lenta asfixia.',
          type: 'projectile',
          castTime: 0.8,
          level,
          maxShots: 2,
          shotsFired: 0,
          element: 'POISON',
        };
      case 'catalizador_toxinas':
        return {
          id: cardId,
          actionId,
          name: `Catalizador Toxinas Lvl.${level}`,
          emoji: '⚗️',
          color: '#15803d',
          description: 'Te sana salud por cada enemigo que muera envenenado.',
          type: 'effect',
          castTime: 0.2,
          duration: 5.0,
          level,
          element: 'POISON',
          exileAfterUses: 2,
        };

      // --- VOID & SPECTRAL ---
      case 'micro_singularidad':
        return {
          id: cardId,
          actionId,
          name: `Micro-Singularidad Lvl.${level}`,
          emoji: '🕳️',
          color: '#c084fc',
          description: 'Lanza una micro-singularidad que genera un remolino gravitacional al impactar por 3s.',
          type: 'projectile',
          castTime: 0.6,
          level,
          maxShots: 2,
          shotsFired: 0,
          element: 'VOID',
        };
      case 'agujero_negro':
        return {
          id: cardId,
          actionId,
          name: `Agujero Negro Lvl.${level}`,
          emoji: '🌀🕳️',
          color: '#7e22ce',
          description: 'Lanza una singularidad cuántica que crea un agujero negro masivo atractor al detonar.',
          type: 'projectile',
          castTime: 0.5,
          level,
          maxShots: 1,
          shotsFired: 0,
          element: 'VOID',
        };
      case 'fisura_inestable':
        return {
          id: cardId,
          actionId,
          name: `Fisura Inestable Lvl.${level}`,
          emoji: '☄️',
          color: '#4a148c',
          description: 'Abre grietas dimensionales letales que consumen un 25% de swarmers.',
          type: 'projectile',
          castTime: 2.0,
          level,
          maxShots: 1,
          shotsFired: 0,
          element: 'VOID',
          exileAfterUses: 1,
        };
      case 'saeta_almica':
        return {
          id: cardId,
          actionId,
          name: `Saeta Álmica Lvl.${level}`,
          emoji: '👻',
          color: '#e2e8f0',
          description: 'Saetas fantasmales de perforación infinita que dañan defensas.',
          type: 'projectile',
          castTime: 0.5,
          level,
          maxShots: 2,
          shotsFired: 0,
          element: 'SPECTRAL',
        };
      case 'segador_almas':
        return {
          id: cardId,
          actionId,
          name: `Segador de Almas Lvl.${level}`,
          emoji: '⚔️👻',
          color: '#cbd5e1',
          description: 'Invoca guadañas espirituales de órbita veloces.',
          type: 'effect',
          castTime: 0.2,
          duration: 4.0,
          level,
          element: 'SPECTRAL',
        };
      case 'festin_alla':
        return {
          id: cardId,
          actionId,
          name: `Festín del Más Allá Lvl.${level}`,
          emoji: '🕯️',
          color: '#1e293b',
          description: 'Recuperas vida de cada alma espectral cosechada.',
          type: 'effect',
          castTime: 0.2,
          duration: 6.0,
          level,
          element: 'SPECTRAL',
          exileAfterUses: 2,
        };

      // --- LEGACY FOR COMPATIBILITY ---
      case 'fuego_abrasador':
        return {
          id: cardId,
          actionId,
          name: `Ráfaga Ígnea Lvl.${level}`,
          emoji: '🔥',
          color: '#ea580c',
          description: 'Desata calor destructivo ígneo que incendia enemigos.',
          type: 'projectile',
          castTime: 0.65,
          level,
          maxShots: 5,
          shotsFired: 0,
          element: 'FIRE',
        };
      case 'garlic_shield':
        return {
          id: cardId,
          actionId,
          name: `Campo de Fuerza Lvl.${level}`,
          emoji: '🛡️',
          color: '#10b981',
          description: 'Crea una barrera protectora brillante que daña en área.',
          type: 'effect',
          castTime: 0.2,
          duration: 5.0,
          level,
          element: 'NONE',
        };
      case 'relampago':
        return {
          id: cardId,
          actionId,
          name: `Relámpago Orbital Lvl.${level}`,
          emoji: '⚡',
          color: '#facc15',
          description: 'Invoca truenos masivos desde la atmósfera sobre objetivos.',
          type: 'effect',
          castTime: 0.2,
          duration: 4.0,
          level,
          element: 'LIGHTNING',
        };
      case 'boomerang':
        return {
          id: cardId,
          actionId,
          name: `Bumerang Celeste Lvl.${level}`,
          emoji: '🌀',
          color: '#22d3ee',
          description: 'Lanza bumeranes de energía cinética perforantes.',
          type: 'projectile',
          castTime: 0.7,
          level,
          maxShots: 1,
          shotsFired: 0,
          element: 'NONE',
        };
      case 'espadas_voladoras':
        return {
          id: cardId,
          actionId,
          name: `Hojas Danzantes Lvl.${level}`,
          emoji: '🗡️',
          color: '#a855f7',
          description: 'Sostiene hojas giratorias letales a tu lomo.',
          type: 'effect',
          castTime: 0.2,
          duration: 6.0,
          level,
          element: 'SPECTRAL',
        };
      case 'proyectiles_hielo':
        return {
          id: cardId,
          actionId,
          name: `Escarcha Glacial Lvl.${level}`,
          emoji: '❄️',
          color: '#38bdf8',
          description: 'Arroja carámbanos glaciales que congelan y ralentizan.',
          type: 'projectile',
          castTime: 0.6,
          level,
          maxShots: 4,
          shotsFired: 0,
          element: 'ICE',
        };
      case 'veneno_toxico':
        return {
          id: cardId,
          actionId,
          name: `Néctar Corrosivo Lvl.${level}`,
          emoji: '☣️',
          color: '#a3e635',
          description: 'Arroja ampolletas de veneno que crean charcos.',
          type: 'projectile',
          castTime: 0.6,
          level,
          maxShots: 1,
          shotsFired: 0,
          element: 'POISON',
        };
      case 'granada_area':
        return {
          id: cardId,
          actionId,
          name: `Bomba de Vacío Lvl.${level}`,
          emoji: '💣',
          color: '#ef4444',
          description: 'Lanza explosivos de área masiva atrayendo enemigos.',
          type: 'projectile',
          castTime: 0.8,
          level,
          maxShots: 1,
          shotsFired: 0,
          element: 'FIRE',
        };
      default:
        return {
          id: cardId,
          actionId,
          name: `Carta Misterio Lvl.${level}`,
          emoji: '🃏',
          color: '#94a3b8',
          description: 'Una carta de mutación.',
          type: 'projectile',
          castTime: 0.5,
          level,
          maxShots: 1,
          shotsFired: 0,
          element: 'NONE',
        };
    }
  };

  const triggerCardCastAction = (card: Card) => {
    const p = playerRef.current;
    const lvl = card.level;
    const deck = deckRef.current;

    if (card.type === 'effect') {
      const effectDuration = card.duration || 5.0;
      const existing = deck.activeEffects.find(ae => ae.card.actionId === card.actionId);
      
      if (existing) {
        const count = existing.cards ? existing.cards.length : 1;
        let pct = 0.01;
        if (count === 1) pct = 0.50;
        else if (count === 2) pct = 0.25;
        else if (count === 3) pct = 0.10;
        else if (count === 4) pct = 0.05;
        
        const extraTime = effectDuration * pct;
        existing.remainingTime += extraTime;
        if (!existing.cards) {
          existing.cards = [existing.card];
        }
        existing.cards.push(card);
        existing.stackCount = (existing.stackCount || 1) + 1;

        damageTextsRef.current.push({
          id: `acteff-stack-${Date.now()}-${Math.random()}`,
          x: p.x,
          y: p.y - 45 - (existing.stackCount * 12),
          text: `🔋 +${Math.round(pct * 100)}% DURACIÓN: ${card.emoji}`,
          color: card.color,
          life: 1.2,
          maxLife: 1.2,
        });
      } else {
        deck.activeEffects.push({
          card,
          remainingTime: effectDuration,
          cards: [card],
          stackCount: 1,
        });
        damageTextsRef.current.push({
          id: `acteff-${Date.now()}-${Math.random()}`,
          x: p.x,
          y: p.y - 45,
          text: `ACTIVO: ${card.name.toUpperCase()} ${card.emoji}`,
          color: card.color,
          life: 1.0,
          maxLife: 1.0,
        });
      }
      playLevelUpSound();
      return;
    }

    // --- PROJECTILES AND EFFECTS DIRECT DISPATCH ---
    if (card.actionId === 'filo_basico') {
      const enemies = enemiesRef.current;
      if (enemies.length === 0) return;
      let closest: Enemy | null = null;
      let minDist = 99999;
      enemies.forEach(e => {
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minDist) {
          minDist = dist;
          closest = e;
        }
      });
      if (!closest) return;
      playShootSound();
      const angle = Math.atan2((closest as Enemy).y - p.y, (closest as Enemy).x - p.x);
      projectilesRef.current.push({
        id: `proj-filo-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        radius: 6,
        speed: 10.0,
        damage: 25 * p.damageMultiplier,
        color: '#cbd5e1',
        type: 'bullet',
        element: 'NONE',
      });
    }

    else if (card.actionId === 'vendaje') {
      p.hp = Math.min(p.maxHp, p.hp + 20);
      playLevelUpSound();
      spawnDamageText(p.x, p.y - 30, '+20 SANA 💚', '#10b981');
    }

    else if (card.actionId === 'chispa_inicial') {
      const enemies = enemiesRef.current;
      let angle = 0;
      if (enemies.length > 0) {
        const target = enemies[Math.floor(Math.random() * enemies.length)];
        angle = Math.atan2(target.y - p.y, target.x - p.x);
      } else {
        angle = Math.random() * Math.PI * 2;
      }
      angle += (Math.random() - 0.5) * 0.7; // slight chaotic wild angle deviation
      playShootSound();
      projectilesRef.current.push({
        id: `chispa-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        radius: 5,
        speed: 8.5,
        damage: 32 * p.damageMultiplier,
        color: '#fdba74',
        type: 'bullet',
        element: 'FIRE',
      });
    }

    else if (card.actionId === 'nova_incineradora') {
      playShootSound();
      const radius = 110 + lvl * 15;
      const dmg = 45 * p.damageMultiplier;
      visualShockwavesRef.current.push({
        id: `nova-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        radius: 10,
        maxRadius: radius,
        color: '#dc2626',
        life: 0.45,
        maxLife: 0.45,
      });
      spawnParticles(p.x, p.y, '#dc2626', 15, 'flame');
      enemiesRef.current.forEach(e => {
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        if (Math.sqrt(dx*dx + dy*dy) <= radius) {
          e.hp -= dmg;
          e.flashDuration = 100;
          if (!e.activeStatuses) e.activeStatuses = {};
          e.activeStatuses['BURNING'] = { duration: 3.0, tickTimer: 0.5, damagePerTick: 10 };
          spawnDamageText(e.x, e.y - e.radius, Math.round(dmg).toString(), '#dc2626');
        }
      });
    }

    else if (card.actionId === 'esquirla_gelida') {
      const enemies = enemiesRef.current;
      if (enemies.length === 0) return;
      playShootSound();
      let target = enemies[0];
      const angle = Math.atan2(target.y - p.y, target.x - p.x);
      projectilesRef.current.push({
        id: `esquirla-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        radius: 6,
        speed: 10.0,
        damage: 38 * p.damageMultiplier,
        color: '#38bdf8',
        type: 'ice',
        element: 'ICE',
      });
    }

    else if (card.actionId === 'chispazo_encadenado') {
      const enemies = enemiesRef.current;
      if (enemies.length === 0) return;
      playShootSound();
      const target = enemies[0];
      lightningWarningsRef.current.push({
        id: `light-${Date.now()}-${Math.random()}`,
        x: target.x,
        y: target.y,
        radius: 35,
        life: 0.1,
        maxLife: 0.1,
      });
      target.hp -= 45 * p.damageMultiplier;
      target.flashDuration = 100;
      spawnDamageText(target.x, target.y - target.radius, `${Math.round(45 * p.damageMultiplier)} ⚡`, '#facc15');
      if (enemies.length > 1) {
        const chain = enemies[1];
        chain.hp -= 30 * p.damageMultiplier;
        chain.flashDuration = 100;
        spawnDamageText(chain.x, chain.y - chain.radius, `${Math.round(30 * p.damageMultiplier)} ⚡`, '#facc15');
      }
    }

    else if (card.actionId === 'dardo_toxico') {
      const enemies = enemiesRef.current;
      if (enemies.length === 0) return;
      playShootSound();
      const target = enemies[0];
      const angle = Math.atan2(target.y - p.y, target.x - p.x);
      projectilesRef.current.push({
        id: `dardo-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        radius: 4,
        speed: 12.0,
        damage: 28 * p.damageMultiplier,
        color: '#84cc16',
        type: 'poison',
        element: 'POISON',
      });
    }

    else if (card.actionId === 'gas_miasmatico') {
      const enemies = enemiesRef.current;
      if (enemies.length === 0) return;
      playShootSound();
      const target = enemies[Math.floor(Math.random() * enemies.length)];
      projectilesRef.current.push({
        id: `miasma-${Date.now()}-${Math.random()}`,
        x: target.x,
        y: target.y,
        vx: 0,
        vy: 0,
        radius: 60,
        speed: 0,
        damage: 18 * p.damageMultiplier,
        color: '#4ade80',
        type: 'poison',
        element: 'POISON',
      });
    }

    else if (card.actionId === 'micro_singularidad') {
      const enemies = enemiesRef.current;
      if (enemies.length === 0) return;
      playShootSound();
      const target = enemies[0];
      const angle = Math.atan2(target.y - p.y, target.x - p.x);
      projectilesRef.current.push({
        id: `sing-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        radius: 10,
        speed: 6.0,
        damage: 40 * p.damageMultiplier,
        color: '#c084fc',
        type: 'micro_singularidad_projectile',
        maxDistance: 180,
        distanceTraveled: 0,
        element: 'VOID',
        level: lvl,
      });
    }

    else if (card.actionId === 'agujero_negro') {
      const enemies = enemiesRef.current;
      if (enemies.length === 0) return;
      playShootSound();
      const target = enemies[0];
      const angle = Math.atan2(target.y - p.y, target.x - p.x);
      projectilesRef.current.push({
        id: `bh-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        radius: 14,
        speed: 5.0,
        damage: 80 * p.damageMultiplier,
        color: '#7e22ce',
        type: 'black_hole_projectile',
        maxDistance: 220,
        distanceTraveled: 0,
        element: 'VOID',
        level: lvl,
      });
    }

    else if (card.actionId === 'fisura_inestable') {
      playShootSound();
      const radius = 240;
      visualShockwavesRef.current.push({
        id: `fisura-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        radius: 10,
        maxRadius: radius,
        color: '#4a148c',
        life: 0.5,
        maxLife: 0.5,
      });
      spawnParticles(p.x, p.y, '#4a148c', 20, 'flame');
      const targets = enemiesRef.current.filter(e => {
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        return Math.sqrt(dx*dx + dy*dy) <= radius;
      });
      const count = Math.ceil(targets.length * 0.25);
      for (let i = 0; i < count; i++) {
        if (targets[i]) {
          targets[i].hp = 0;
          spawnDamageText(targets[i].x, targets[i].y - targets[i].radius, '💀 OBLITERADO', '#4a148c');
        }
      }
    }

    else if (card.actionId === 'saeta_almica') {
      const enemies = enemiesRef.current;
      if (enemies.length === 0) return;
      playShootSound();
      const target = enemies[0];
      const angle = Math.atan2(target.y - p.y, target.x - p.x);
      projectilesRef.current.push({
        id: `saeta-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        radius: 8,
        speed: 10.0,
        damage: 42 * p.damageMultiplier,
        color: '#cbd5e1',
        type: 'bullet',
        element: 'SPECTRAL',
      });
    }

    else if (card.actionId === 'daga_contrabando') {
      const enemies = enemiesRef.current;
      if (enemies.length === 0) return;
      playShootSound();
      const target = enemies[0];
      const angle = Math.atan2(target.y - p.y, target.x - p.x) + (Math.random() - 0.5) * 0.35;
      projectilesRef.current.push({
        id: `daga-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        radius: 5,
        speed: 11.5,
        damage: 22 * p.damageMultiplier,
        color: '#d1d5db',
        type: 'bullet',
        element: 'NONE',
      });
    }

    else if (card.actionId === 'fuego_rapido') {
      const enemies = enemiesRef.current;
      if (enemies.length === 0) return;
      
      let closest: Enemy | null = null;
      let minDist = 99999;
      enemies.forEach(e => {
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minDist) {
          minDist = dist;
          closest = e;
        }
      });
      
      if (!closest) return;
      playShootSound();
      
      let dmg = [0, 50, 70, 95, 130, 180][lvl] * p.damageMultiplier;
      let speed = [0, 8.5, 9.5, 11.0, 12.5, 14][lvl];
      let color = '#f97316';
      
      if (purchasedSkills['fr_1']) {
        color = '#22d3ee';
        dmg *= 1.35;
      }

      const radX = (closest as Enemy).x - p.x;
      const radY = (closest as Enemy).y - p.y;
      const angle = Math.atan2(radY, radX);
      
      projectilesRef.current.push({
        id: `proj-fire-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        radius: 7,
        speed,
        damage: dmg,
        color,
        type: 'bullet',
        element: 'FIRE',
      });
    }
    
    else if (card.actionId === 'fuego_abrasador') {
      const enemies = enemiesRef.current;
      if (enemies.length === 0) return;
      
      let closest: Enemy | null = null;
      let minDist = 99999;
      enemies.forEach(e => {
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minDist) {
          minDist = dist;
          closest = e;
        }
      });
      
      if (!closest) return;
      playShootSound();
      
      let dmg = [0, 60, 80, 110, 150, 200][lvl] * p.damageMultiplier;
      const radX = (closest as Enemy).x - p.x;
      const radY = (closest as Enemy).y - p.y;
      const angle = Math.atan2(radY, radX);
      
      projectilesRef.current.push({
        id: `proj-abrasador-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        radius: 9,
        speed: 9.0,
        damage: dmg,
        color: '#ea580c',
        type: 'bullet',
        element: 'FIRE',
      });
    }

    else if (card.actionId === 'granada_area') {
      const enemies = enemiesRef.current;
      let angle = 0;
      
      if (enemies.length > 0) {
        let closest: Enemy | null = null;
        let minDist = 99999;
        enemies.forEach(e => {
          const dx = e.x - p.x;
          const dy = e.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < minDist) {
            minDist = dist;
            closest = e;
          }
        });
        if (closest) {
          angle = Math.atan2((closest as Enemy).y - p.y, (closest as Enemy).x - p.x);
        }
      } else {
        angle = Math.random() * Math.PI * 2;
      }
      
      playShootSound();
      const dmg = [0, 80, 110, 150, 210, 300][lvl] * p.damageMultiplier;
      
      projectilesRef.current.push({
        id: `proj-area-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        radius: 12 + lvl * 1.5,
        speed: 4.8,
        damage: dmg,
        color: '#ef4444',
        type: 'area_bomb',
        maxDistance: 220 + lvl * 30,
        distanceTraveled: 0,
        element: 'FIRE',
      });
    }
    
    else if (card.actionId === 'boomerang') {
      const keys = keysPressedRef.current;
      let dx = 0, dy = 0;
      if (keys['w'] || keys['arrowup']) dy -= 1;
      if (keys['s'] || keys['arrowdown']) dy += 1;
      if (keys['a'] || keys['arrowleft']) dx -= 1;
      if (keys['d'] || keys['arrowright']) dx += 1;
      
      let angle = 0;
      if (dx === 0 && dy === 0) {
        const enemies = enemiesRef.current;
        if (enemies.length > 0) {
          angle = Math.atan2(enemies[0].y - p.y, enemies[0].x - p.x);
        } else {
          angle = 0;
        }
      } else {
        angle = Math.atan2(dy, dx);
      }
      
      playShootSound();
      let dmg = [0, 50, 75, 105, 145, 205][lvl] * p.damageMultiplier;
      let speed = 5.0;
      let maxDistance = 220 + lvl * 40;
      if (purchasedSkills['bm_1']) {
        maxDistance *= 1.30;
        speed *= 1.30;
      }
      
      projectilesRef.current.push({
        id: `boomerang-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        radius: 12 + lvl * 2,
        speed,
        damage: dmg,
        color: '#22d3ee',
        type: 'boomerang',
        returning: false,
        maxDistance,
        distanceTraveled: 0,
        element: 'NONE',
      });
    }
    
    else if (card.actionId === 'proyectiles_hielo') {
      const enemies = enemiesRef.current;
      if (enemies.length === 0) return;
      
      playShootSound();
      let dmg = [0, 30, 45, 62, 85, 120][lvl] * p.damageMultiplier;
      let speed = 7.5;
      if (purchasedSkills['ph_1']) {
        dmg *= 1.30;
        speed *= 1.30;
      }
      
      const target = enemies[Math.floor(Math.random() * enemies.length)];
      if (!target) return;
      
      const dx = target.x - p.x;
      const dy = target.y - p.y;
      const angle = Math.atan2(dy, dx);
      
      projectilesRef.current.push({
        id: `proj-ice-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        radius: 8 + lvl * 1,
        speed,
        damage: dmg,
        color: '#38bdf8',
        type: 'ice',
        element: 'ICE',
      });
    }
    
    else if (card.actionId === 'veneno_toxico') {
      const enemies = enemiesRef.current;
      let angle = 0;
      if (enemies.length > 0) {
        const target = enemies[Math.floor(Math.random() * enemies.length)];
        angle = Math.atan2(target.y - p.y, target.x - p.x);
      } else {
        angle = Math.random() * Math.PI * 2;
      }
      
      playShootSound();
      const dmg = [0, 20, 35, 55, 80, 115][lvl] * p.damageMultiplier;
      
      projectilesRef.current.push({
        id: `proj-poison-${Date.now()}-${Math.random()}`,
        x: p.x,
        y: p.y,
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        radius: 10 + lvl,
        speed: 6.0,
        damage: dmg,
        color: '#a3e635',
        type: 'poison',
        element: 'POISON',
      });
    }
  };

  const deckRef = useRef<DeckState>({
    drawPile: [],
    discardPile: [],
    executionQueue: [null, null, null, null, null],
    currentSlotIndex: 0,
    activeEffects: [],
    shuffleTimer: 0,
    shuffleMaxTime: 2.0,
    isReshuffling: false,
  });

  const [deckUiState, setDeckUiState] = useState<{
    drawCount: number;
    discardCount: number;
    executionQueue: (Card | null)[];
    currentSlotIndex: number;
    shuffleTimer: number;
    shuffleMaxTime: number;
    activeEffects: { card: Card; remainingTime: number }[];
    isReshuffling: boolean;
    currentCard: Card | null;
    upcoming: Card[];
    castProgress: number;
    drawTimer?: number;
    drawMaxTime?: number;
    isDrawing?: boolean;
  }>({
    drawCount: 0,
    discardCount: 0,
    executionQueue: [null, null, null, null, null],
    currentSlotIndex: 0,
    shuffleTimer: 0,
    shuffleMaxTime: 2.0,
    activeEffects: [],
    isReshuffling: false,
    currentCard: null,
    upcoming: [],
    castProgress: 0,
    drawTimer: 0,
    drawMaxTime: 2.0,
    isDrawing: false,
  });

  // Map limits
  const MAP_SIZE = 3000;

  // Available relics list
  const RELIC_POOL: Omit<UpgradeOption, 'level'>[] = [
    { id: 'gema_magnetica', name: 'Gema Radiante', description: 'Consigue capturar tesoros aumentando el radio de tu imán en un +50%.', maxLevel: 5, icon: 'Compass', type: 'relic' },
    { id: 'ritual_rapido', name: 'Canalizador Veloz', description: 'La velocidad de captura de áreas y santuarios de área aumenta en un +35%.', maxLevel: 5, icon: 'Hourglass', type: 'relic' },
    { id: 'corazon_dorado', name: 'Cáliz Dorado', description: 'Añade +2 HP de regeneración pasiva y +25 de salud máxima por cada rango.', maxLevel: 5, icon: 'Activity', type: 'relic' },
    { id: 'guantelete_fuerza', name: 'Guantelete Poder', description: 'Aumenta un +15% el daño total de tu arsenal e incrementa la repulsión de disparo.', maxLevel: 5, icon: 'Award', type: 'relic' },
    { id: 'botas_mercurio', name: 'Botas de Mercurio', description: 'Aumenta la velocidad de movimiento del jugador en un +15% por cada rango.', maxLevel: 5, icon: 'Zap', type: 'relic' },
  ];

  // Initialize key listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressedRef.current[e.key.toLowerCase()] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Set up relative stats based on active prop upgrades & relics
  useEffect(() => {
    const p = playerRef.current;
    
    // Detect what action was upgraded/purchased in playerUpgrades compared to p.upgrades
    let upgradedAction: UpgradeAction | null = null;
    let upgradedToLevel = 0;
    
    if (p.upgrades) {
      for (const key in playerUpgrades) {
        const act = key as UpgradeAction;
        if (playerUpgrades[act] > (p.upgrades[act] || 0)) {
          upgradedAction = act;
          upgradedToLevel = playerUpgrades[act];
        }
      }
    }
    
    p.upgrades = { ...playerUpgrades };
    p.relics = { ...playerRelics };

    // If an active card weapon was upgraded/purchased, add it to the deck!
    if (upgradedAction) {
      const statUpgrades: UpgradeAction[] = ['iman', 'regen', 'speed_up', 'high_damage', 'max_hp'];
      if (!statUpgrades.includes(upgradedAction)) {
        const nextLevel = upgradedToLevel;
        const actionId = upgradedAction;
        
        const syncCardLevels = (cardList: Card[]) => {
          cardList.forEach(c => {
            if (c.actionId === actionId) {
              c.level = nextLevel;
              const temp = createCard(actionId, nextLevel);
              c.name = temp.name;
              c.emoji = temp.emoji;
              c.color = temp.color;
              c.castTime = temp.castTime;
              if (temp.duration !== undefined) {
                c.duration = temp.duration;
              }
            }
          });
        };
        
        syncCardLevels(deckRef.current.drawPile);
        syncCardLevels(deckRef.current.discardPile);
        const cardsInQueue = deckRef.current.executionQueue.filter((c): c is Card => c !== null);
        syncCardLevels(cardsInQueue);
        if (deckRef.current.currentCard) {
          syncCardLevels([deckRef.current.currentCard]);
        }
        deckRef.current.activeEffects.forEach(actEff => {
          if (actEff.card.actionId === actionId) {
            actEff.card.level = nextLevel;
          }
        });
        
        // Append brand new card!
        const brandNewCard = createCard(actionId, nextLevel);
        deckRef.current.drawPile.push(brandNewCard);
        
        // Shuffle drawPile
        deckRef.current.drawPile = deckRef.current.drawPile.sort(() => 0.5 - Math.random());
        
        // Floating text
        damageTextsRef.current.push({
          id: `newcard-${Date.now()}-${Math.random()}`,
          x: p.x,
          y: p.y - 45,
          text: `+CARTA: ${brandNewCard.name.toUpperCase()}`,
          color: '#facc15',
          life: 1.0,
          maxLife: 1.0,
        });
      }
    }

    // Apply relic-based and passive-based stat enhancements relative to selected character initial stats
    const charHp = selectedCharacter?.startingStats?.maxHp || 100;
    const charSpeed = selectedCharacter?.startingStats?.speed || 2.5;
    const charDmg = selectedCharacter?.startingStats?.damageMultiplier || 1.0;

    // Speed: increased by speed_up passive (+10% per level) and botas_mercurio relic (+15% per rank)
    const speedBonus = (1.0 + (playerUpgrades?.speed_up || 0) * 0.10) * (1.0 + (playerRelics?.botas_mercurio || 0) * 0.15);
    p.speed = charSpeed * speedBonus;

    // Damage: increased by high_damage passive (+10% per level), guantelete_fuerza relic (+15% per rank) and meta base_damage_level (+10% per level)
    let baseDamageMult = charDmg * (1.0 + (playerUpgrades?.high_damage || 0) * 0.10) * (1 + (metaUpgrades?.base_damage_level || 0) * 0.10);
    if (playerRelics.guantelete_fuerza > 0) {
      baseDamageMult *= (1 + 0.15 * playerRelics.guantelete_fuerza);
    }
    p.damageMultiplier = baseDamageMult;

    // Magnet: increased by iman passive (+15% per level), gema_magnetica relic (+50% per rank) and meta magnet_level (+15% per level)
    let baseMagnet = 70 * (1.0 + (playerUpgrades?.iman || 0) * 0.15) * (1 + (metaUpgrades?.magnet_level || 0) * 0.15);
    if (playerRelics.gema_magnetica > 0) {
      baseMagnet *= (1 + 0.50 * playerRelics.gema_magnetica);
    }
    p.magnetRadius = baseMagnet;

    // Max HP: increased by max_hp passive (+20 HP per level), corazon_dorado relic (+25 per rank) and meta extra_health_level (+20 per level)
    const originalMaxHp = p.maxHp;
    p.maxHp = charHp + ((playerUpgrades?.max_hp || 0) * 20) + ((metaUpgrades?.extra_health_level || 0) * 20) + ((playerRelics.corazon_dorado || 0) * 25);
    
    if (p.maxHp > originalMaxHp) {
      p.hp = Math.min(p.maxHp, p.hp + (p.maxHp - originalMaxHp));
    }

  }, [playerUpgrades, playerRelics, metaUpgrades]);

  // Synchronize XP with the God Altar purchases
  useEffect(() => {
    if (canvasXpToSync !== -1) {
      playerRef.current.xp = canvasXpToSync;
    }
  }, [canvasXpToSync]);

  // Reactively synchronize card copies inside the draw/discard piles
  useEffect(() => {
    if (gameState !== 'PLAYING' && gameState !== 'LEVEL_UP') return;
    const deck = deckRef.current;
    if (!deck) return;

    const getDeckCount = (actId: UpgradeAction) => {
      let count = 0;
      if (deck.currentCard?.actionId === actId) count++;
      deck.executionQueue.forEach(c => { if (c && c.actionId === actId) count++; });
      deck.drawPile.forEach(c => { if (c.actionId === actId) count++; });
      deck.discardPile.forEach(c => { if (c.actionId === actId) count++; });
      deck.activeEffects.forEach(ae => {
        if (ae.cards && ae.cards.length > 0) {
          ae.cards.forEach(c => { if (c.actionId === actId) count++; });
        } else if (ae.card.actionId === actId) {
          count++;
        }
      });
      return count;
    };

    let addedAny = false;
    (Object.keys(ownedCardCounts) as UpgradeAction[]).forEach(actId => {
      const ownedCount = ownedCardCounts[actId] || 0;
      const currentInDeck = getDeckCount(actId);
      if (ownedCount > currentInDeck) {
        const diff = ownedCount - currentInDeck;
        for (let i = 0; i < diff; i++) {
          const currentUpgrLvl = playerUpgrades[actId] || 1;
          const newCard = createCard(actId, currentUpgrLvl);
          deck.drawPile.push(newCard);
          addedAny = true;
        }
      }
    });

    if (addedAny) {
      deck.drawPile.sort(() => 0.5 - Math.random());
      damageTextsRef.current.push({
        id: `card-add-${Date.now()}-${Math.random()}`,
        x: playerRef.current.x,
        y: playerRef.current.y - 35,
        text: '🃏 NUEVA CARTA SUMADA AL MAZO EN JUEGO!',
        color: '#22d3ee',
        life: 1.2,
        maxLife: 1.2,
      });
    }
  }, [ownedCardCounts, playerUpgrades, gameState]);

  // Handle Game Restart/Setup
  useEffect(() => {
    if (gameState === 'PLAYING' && gameTimeRef.current === 0) {
      // Warm reset
      PLATFORMS.length = 0;
      PLATFORMS.push(...INITIAL_HAND_PLATFORMS);
      RAMPS.length = 0;
      RAMPS.push(...INITIAL_HAND_RAMPS);
      chunksTracked.clear();
      chunksTracked.add('0,0');

      const charHp = selectedCharacter?.startingStats?.maxHp || 100;
      const charSpeed = selectedCharacter?.startingStats?.speed || 2.5;
      const charDmg = selectedCharacter?.startingStats?.damageMultiplier || 1.0;

      const p = playerRef.current;
      p.x = MAP_SIZE / 2;
      p.y = MAP_SIZE / 2;
      p.maxHp = charHp + ((metaUpgrades?.extra_health_level || 0) * 20);
      p.hp = p.maxHp;
      p.speed = charSpeed * (1.0 + 0.15 * (p.relics.botas_mercurio || 0));
      p.damageMultiplier = charDmg * (1 + (metaUpgrades?.base_damage_level || 0) * 0.10);
      p.level = 1;
      p.xp = 0;
      p.xpNextLevel = 10;
      p.kills = 0;
      
      // Initialize upgrades structure based on character's starting upgrades
      p.upgrades = { ...playerUpgrades };
      
      p.relics = {
        gema_magnetica: 0,
        ritual_rapido: 0,
        corazon_dorado: 0,
        guantelete_fuerza: 0,
        botas_mercurio: 0,
      } as any;

      // Set up card deck system dynamically based on starting user deck configuration (e.g. 3 copies of basic fuego_rapido)
      const initialCards: Card[] = [];
      (Object.keys(ownedCardCounts) as UpgradeAction[]).forEach(key => {
        const count = ownedCardCounts[key] || 0;
        for (let i = 0; i < count; i++) {
          initialCards.push(createCard(key, 1));
        }
      });

      deckRef.current = {
        drawPile: initialCards.sort(() => 0.5 - Math.random()),
        discardPile: [],
        executionQueue: [null, null, null, null, null],
        currentSlotIndex: 0,
        activeEffects: [],
        shuffleTimer: 0,
        shuffleMaxTime: 2.0,
        isReshuffling: false,
      };

      enemiesRef.current = [];
      projectilesRef.current = [];
      xpGemsRef.current = [];
      damageTextsRef.current = [];
      gameTimeRef.current = 0;
      lastTimeRef.current = performance.now();
      screenShakeRef.current = 0;

      shootTimerRef.current = 0;
      relampagoTimerRef.current = 0;
      boomerangTimerRef.current = 0;
      regenTimerRef.current = 0;
      spawnTimerRef.current = 0;
      iceTimerRef.current = 0;
      swordAngleRef.current = 0;
      nextBossTimeRef.current = 60;

      // Reset shrines and warnings
      shrinesRef.current = [];
      lightningWarningsRef.current = [];
      visualLightningsRef.current = [];
      visualShockwavesRef.current = [];
      lastShrineSpawnTimeRef.current = 0;
      hyperchargeTimeRef.current = 0;

      // Create initial small cluster of XP gems around the start
      for (let i = 0; i < 6; i++) {
        xpGemsRef.current.push({
          id: 'gem-init-' + i,
          x: p.x + (Math.random() - 0.5) * 400,
          y: p.y + (Math.random() - 0.5) * 400,
          radius: 4,
          emoji: '💎',
          xpValue: 1,
          isAttracted: false,
        });
      }
    }
  }, [gameState]);

  // Main Loop
  useEffect(() => {
    let animFrameId: number;

    const gameLoop = (timestamp: number) => {
      if (gameState !== 'PLAYING') {
        // Just render freeze-frame if paused or leveled-up
        render();
        animFrameId = requestAnimationFrame(gameLoop);
        return;
      }

      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const deltaTime = Math.min((timestamp - lastTimeRef.current) / 1000, 0.1); // Cap deltaTime at 100ms
      lastTimeRef.current = timestamp;

      update(deltaTime);
      render();

      animFrameId = requestAnimationFrame(gameLoop);
    };

    // Update simulation
    const update = (dt: number) => {
      const p = playerRef.current;
      gameTimeRef.current += dt;

      // Spawn 3 initial shrines on start
      if (shrinesRef.current.length === 0 && gameTimeRef.current <= 1.0) {
        for (let j = 0; j < 3; j++) {
          spawnRandomShrine();
        }
      }

      // Decrement hyperdrive mode buff duration
      if (hyperchargeTimeRef.current > 0) {
        hyperchargeTimeRef.current -= dt;
        if (hyperchargeTimeRef.current <= 0) {
          hyperchargeTimeRef.current = 0;
          // Re-normalize speed
          const speedLevel = p.upgrades.speed_up;
          const speedBonus = [1.0, 1.15, 1.25, 1.35, 1.45, 1.6][speedLevel] || 1.0;
          p.speed = 3.5 * speedBonus;
          spawnDamageText(p.x, p.y - 25, 'SOBRECARGA AGOTADA', '#64748b');
        }
      }

      // Update visible electrical lightning duration
      const visualLightnings = visualLightningsRef.current;
      for (let j = visualLightnings.length - 1; j >= 0; j--) {
        const bl = visualLightnings[j];
        bl.life -= dt;
        if (bl.life <= 0) {
          visualLightnings.splice(j, 1);
        }
      }

      // Update visual shockwave expanding rings
      const visualShockwaves = visualShockwavesRef.current;
      for (let j = visualShockwaves.length - 1; j >= 0; j--) {
        const sw = visualShockwaves[j];
        sw.life -= dt;
        sw.radius = sw.maxRadius * (1.0 - sw.life / sw.maxLife);
        if (sw.life <= 0) {
          visualShockwaves.splice(j, 1);
        }
      }

      // Update custom visual particles
      const particles = particlesRef.current;
      for (let j = particles.length - 1; j >= 0; j--) {
        const pt = particles[j];
        pt.life -= dt;
        pt.x += pt.vx;
        pt.y += pt.vy;
        if (pt.life <= 0) {
          particles.splice(j, 1);
        }
      }

      // Update pending lightning warnings and strike on zero
      const warnings = lightningWarningsRef.current;
      for (let j = warnings.length - 1; j >= 0; j--) {
        const w = warnings[j];
        w.life -= dt;
        if (w.life <= 0) {
          executeLightningStrikeAt(w.x, w.y, p.upgrades.relampago);
          warnings.splice(j, 1);
        }
      }

      // Dynamically manage power shrines and standing capture rates
      const shrines = shrinesRef.current;
      if (gameTimeRef.current - lastShrineSpawnTimeRef.current >= 35.0) {
        lastShrineSpawnTimeRef.current = gameTimeRef.current;
        if (shrines.filter(s => s.type !== 'god_altar' && !s.activated).length < 4) {
          spawnRandomShrine();
        }
      }

      // Spawning God Altars every 50.0 seconds
      if (gameTimeRef.current - lastGodAltarSpawnTimeRef.current >= 50.0) {
        lastGodAltarSpawnTimeRef.current = gameTimeRef.current;
        if (shrines.filter(s => s.type === 'god_altar' && !s.activated).length === 0) {
          spawnGodAltar();
        }
      }

      for (let j = shrines.length - 1; j >= 0; j--) {
        const sh = shrines[j];
        if (sh.activated) continue;

        // God Altar remaining duration decay
        if (sh.type === 'god_altar' && sh.remainingDuration !== undefined) {
          sh.remainingDuration -= dt;
          if (sh.remainingDuration <= 0) {
            shrines.splice(j, 1);
            spawnDamageText(sh.x, sh.y, '🛑 ALTAR DISPERSADO', '#ef4444');
            continue;
          }
        }

        const sDx = p.x - sh.x;
        const sDy = p.y - sh.y;
        const sDist = Math.sqrt(sDx * sDx + sDy * sDy);

        if (sDist <= sh.radius) {
          // Increment cumulative capture time
          shrineCaptureTimeRef.current += dt;
          // Ritual rápido relic speeds charging by +35% per stack!
          const chargeSpeed = 1.0 * (1 + 0.35 * (p.relics.ritual_rapido || 0));
          sh.charge = Math.min(sh.maxCharge, sh.charge + dt * chargeSpeed);
          if (sh.charge >= sh.maxCharge) {
            sh.activated = true;
            triggerShrineActivation(sh);
            shrines.splice(j, 1);
            if (sh.type !== 'god_altar') {
              spawnRandomShrine();
            }
          }
        } else {
          sh.charge = Math.max(0, sh.charge - dt * 0.4);
        }
      }

      // Centralized achievements real-time evaluator – Supports all 53 achievements
      if (gameTimeRef.current - lastAchievementCheckTimeRef.current >= 0.5) {
        lastAchievementCheckTimeRef.current = gameTimeRef.current;

        const checkTrigger = (achId: string, cond: boolean, label: string) => {
          if (cond && !triggeredAchievementsRef.current[achId]) {
            triggeredAchievementsRef.current[achId] = true;
            onAchievementsTriggered?.(achId);

            // Casino visual spark explosion at player location
            const colorPalette = ['#eab308', '#ec4899', '#3b82f6', '#10b981', '#a855f7', '#f43f5e', '#38bdf8', '#a3e635'];
            for (let i = 0; i < 55; i++) {
              const angle = Math.random() * Math.PI * 2;
              const speed = 1.0 + Math.random() * 9.0;
              particlesRef.current.push({
                id: `pt-jackpot-${Date.now()}-${Math.random()}-${i}`,
                x: p.x,
                y: p.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 0.6 + Math.random() * 1.6,
                maxLife: 2.2,
                size: 3.5 + Math.random() * 7,
                color: colorPalette[Math.floor(Math.random() * colorPalette.length)],
                type: 'flame',
              });
            }

            // High-contrast neon scrolling text indicators
            damageTextsRef.current.push({
              id: `ach-text-${Date.now()}-${achId}`,
              x: p.x,
              y: p.y - 50,
              text: `🎰 LOGRO: ¡${label.toUpperCase()}! 🌟`,
              color: '#facc15',
              life: 3.5,
              maxLife: 3.5,
            });
            damageTextsRef.current.push({
              id: `ach-bonus-${Date.now()}-${achId}`,
              x: p.x,
              y: p.y - 30,
              text: '✨ ¡EFECTO CASINO DE DESBLOQUEO! ✨',
              color: '#38bdf8',
              life: 2.2,
              maxLife: 2.2,
            });
          }
        };

        // 1. Combat
        checkTrigger('ACH_FIRST_BLOOD', p.kills >= 1, 'Primera Sangre 🩸');
        checkTrigger('ACH_KILLS_10', p.kills >= 10, 'Iniciación del Cazador 🎯');
        checkTrigger('ACH_KILLS_100', p.kills >= 100, 'Masacre del Chat 🤖');
        checkTrigger('ACH_KILLS_500', p.kills >= 500, 'Exterminador de Emojis 🧹');
        checkTrigger('ACH_KILLS_1000', p.kills >= 1000, 'Cazador del Vacío 👾');
        checkTrigger('ACH_KILLS_2000', p.kills >= 2000, 'Parca de la Horda 💀');
        checkTrigger('ACH_KILLS_5000', p.kills >= 5000, 'Aniquilador Absoluto 🔥');
        checkTrigger('ACH_ELEMENTAL_MASTER', reactionCountRef.current >= 10, 'Maestro Elemental 🧪');

        // 2. Survival
        checkTrigger('ACH_TURRET_MODE', shrineCaptureTimeRef.current >= 30, 'Modo Torreta 🏛️');
        checkTrigger('ACH_TIME_1M', gameTimeRef.current >= 60, 'Minuto de Iniciación ⏱️');
        checkTrigger('ACH_TIME_3M', gameTimeRef.current >= 180, 'Resistencia Probada 🕯️');
        checkTrigger('ACH_TIME_5M', gameTimeRef.current >= 300, 'Señor del Algoritmo 🧬');
        checkTrigger('ACH_TIME_10M', gameTimeRef.current >= 600, 'Superviviente Definitivo 👑');

        // Shrines & Gold estimates
        checkTrigger('ACH_RECOLECTOR_100', p.kills >= 65, 'Minero de la Grieta 💵');
        checkTrigger('ACH_RECOLECTOR_500', p.kills >= 330, 'Caja Recaudadora Llena 💎');
        checkTrigger('ACH_RECOLECTOR_1000', p.kills >= 660, 'Plaga de la Codicia 💸');

        // 3. Upgrades
        checkTrigger('ACH_LEVEL_5', p.level >= 5, 'Aprendiz Adaptativo 📈');
        checkTrigger('ACH_LEVEL_10', p.level >= 10, 'Cadete del Espacio 🌠');
        checkTrigger('ACH_LEVEL_20', p.level >= 20, 'Evolución Acelerada 🧬');
        checkTrigger('ACH_LEVEL_30', p.level >= 30, 'Maestría Cibernética 🎖️');
        checkTrigger('ACH_LEVEL_40', p.level >= 40, 'Alquimia Computacional 🎚️');
        checkTrigger('ACH_LEVEL_50', p.level >= 50, 'Singularidad Evolutiva 🔮');

        checkTrigger('ACH_MAX_IMAN', (playerUpgrades?.iman || 0) >= 5, 'Atracción Magnética Extrema 🧲');
        checkTrigger('ACH_MAX_REGEN', (playerUpgrades?.regen || 0) >= 5, 'Corteza Celular Inmortal 🧪');
        checkTrigger('ACH_MAX_SPEED', (playerUpgrades?.speed_up || 0) >= 5, 'Celeridad de Quasar 🏎️');
        checkTrigger('ACH_MAX_DAMAGE', (playerUpgrades?.high_damage || 0) >= 5, 'Ataque Divino 💥');
        checkTrigger('ACH_MAX_HP', (playerUpgrades?.max_hp || 0) >= 5, 'Blindaje de Titanio Estructural 🌋');

        // Card levels maxing achievements
        checkTrigger('ACH_UP_FUEGO_RAPIDO', (playerUpgrades?.fuego_rapido || 0) >= 5, 'Ráfaga de Fuego Veloz ☄️');
        checkTrigger('ACH_UP_GARLIC', (playerUpgrades?.garlic_shield || 0) >= 5, 'Baluarte de Campo 🛡️');
        checkTrigger('ACH_UP_RELAMPAGO', (playerUpgrades?.relampago || 0) >= 5, 'Electrón Caótico ⛈️');
        checkTrigger('ACH_UP_BOOMERANG', (playerUpgrades?.boomerang || 0) >= 5, 'Bucle Infinito 💫');
        checkTrigger('ACH_UP_PROYECTILES_HIELO', (playerUpgrades?.proyectiles_hielo || 0) >= 5, 'Fauces Árticas ❄️');
        checkTrigger('ACH_UP_VENENO', (playerUpgrades?.veneno_toxico || 0) >= 5, 'Letalidad Alquímica 🍾');
        checkTrigger('ACH_UP_GRANADA', (playerUpgrades?.granada_area || 0) >= 5, 'Megatón Ígneo 🧨');
      }

      // Win condition: survive 4 minutes (240s) for MVP
      if (gameTimeRef.current >= 240) {
        onWin(p.kills, p.level, Math.floor(gameTimeRef.current));
        setGameState('WIN');
        return;
      }

      // Regulate hudStats sync frequency to avoid overload
      setHudStats({
        level: p.level,
        xp: p.xp,
        xpNextLevel: p.xpNextLevel,
        hp: p.hp,
        maxHp: p.maxHp,
        kills: p.kills,
        time: Math.floor(gameTimeRef.current),
        playerX: p.x,
        playerY: p.y,
        shrines: shrines.map(sh => ({
          id: sh.id,
          x: sh.x,
          y: sh.y,
          type: sh.type,
          label: sh.label,
          color: sh.color,
          emoji: sh.emoji,
        })),
      });

      // Synchronize combat deck state to React state
      const currentDeck = deckRef.current;
      setDeckUiState({
        drawCount: currentDeck.drawPile.length,
        discardCount: currentDeck.discardPile.length,
        executionQueue: currentDeck.executionQueue.map(c => c ? { ...c } : null),
        currentSlotIndex: currentDeck.currentSlotIndex,
        shuffleTimer: currentDeck.shuffleTimer,
        shuffleMaxTime: currentDeck.shuffleMaxTime,
        activeEffects: currentDeck.activeEffects.map(ae => ({
          card: { ...ae.card },
          remainingTime: ae.remainingTime,
        })),
        isReshuffling: currentDeck.isReshuffling,
        currentCard: currentDeck.executionQueue[0] ? { ...currentDeck.executionQueue[0] } : null,
        upcoming: currentDeck.executionQueue.slice(1).filter((c): c is Card => c !== null).map(c => ({ ...c })),
        castProgress: currentDeck.castProgress || 0,
        drawTimer: currentDeck.drawTimer || 0,
        drawMaxTime: currentDeck.drawMaxTime || 2.0,
        isDrawing: currentDeck.isDrawing || false,
      });

      // 1. Player Movement (WASD/Arrows + Virtual Joystick)
      let dx = 0;
      let dy = 0;

      // Keyboard
      if (keysPressedRef.current['w'] || keysPressedRef.current['arrowup']) dy -= 1;
      if (keysPressedRef.current['s'] || keysPressedRef.current['arrowdown']) dy += 1;
      if (keysPressedRef.current['a'] || keysPressedRef.current['arrowleft']) dx -= 1;
      if (keysPressedRef.current['d'] || keysPressedRef.current['arrowright']) dx += 1;

      // Normalise keyboard vector
      if (dx !== 0 && dy !== 0) {
        const length = Math.sqrt(dx * dx + dy * dy);
        dx /= length;
        dy /= length;
      }

      // Blend in joystick touch direction if active
      if (moveDirection.dx !== 0 || moveDirection.dy !== 0) {
        dx = moveDirection.dx;
        dy = moveDirection.dy;
      }

      let playerSpeed = p.speed * (1.0 + 0.15 * (p.relics.botas_mercurio || 0));
      const reshuffleActive = deckRef.current?.isReshuffling;
      if (reshuffleActive && activeShuffleSkills.includes('pies_ligeros')) {
        playerSpeed *= 2.0;
        if (Math.random() < 0.25) {
          spawnParticles(p.x, p.y, '#fb923c', 1, 'flame');
        }
      }
      let desiredX = p.x + dx * playerSpeed;
      let desiredY = p.y + dy * playerSpeed;

      const transition = resolveMovement(p.x, p.y, desiredX, desiredY, p.radius, p.z || 0);
      p.x = transition.x;
      p.y = transition.y;
      p.z = transition.z;

      // Ensure platforms and stairs exist around player's infinite coordinate space
      ensureChunksAroundPosition(p.x, p.y);

      if (transition.fellOff) {
        screenShakeRef.current = 3.5; // Gentle thud screen shake, not confused with damage
        landingSquashRef.current = 0.55; // Squash character visually on landing
        spawnParticles(p.x, p.y, '#94a3b8', 24, 'ice'); // Rich burst of landing dust
        spawnDamageText(p.x, p.y, '¡PUM! caída 🪂', '#cbd5e1');
        playHitSound(); // Heavy thud landing sound

        // Add a beautiful custom visual shockwave on impact
        visualShockwavesRef.current.push({
          id: `fell-off-impact-${Date.now()}-${Math.random()}`,
          x: p.x,
          y: p.y,
          radius: 12,
          maxRadius: 150,
          color: 'rgba(148, 163, 184, 0.4)',
          life: 0.4,
          maxLife: 0.4,
        });
      }

      // Map is infinite! No physical boundaries clamp player coordinate.

      // 2. Passive HP Regeneration
      const regenLvl = p.upgrades.regen;
      const relicHp = p.relics.corazon_dorado || 0;
      if (regenLvl > 0 || relicHp > 0) {
        regenTimerRef.current += dt;
        // Tick healing every second if relic is present, otherwise use upgrade interval
        const interval = regenLvl > 0 ? [999, 3.0, 2.0, 2.0, 1.5, 1.0][regenLvl] : 1.0;
        const passiveGain = regenLvl > 0 ? [0, 1, 1, 2, 2, 4][regenLvl] : 0;
        const relicGain = relicHp * 2.0; // +2 HP per level
        if (regenTimerRef.current >= interval) {
          p.hp = Math.min(p.maxHp, p.hp + passiveGain + relicGain);
          regenTimerRef.current = 0;
        }
      }

      // 2.5 Boss Spawning Regulator
      if (gameTimeRef.current >= nextBossTimeRef.current) {
        nextBossTimeRef.current += 60; // Spawn boss every 60 seconds
        spawnPoopBoss();
      }

      // 3. Spawning Enemies (Scale count and difficulty over time)
      spawnTimerRef.current += dt;
      // Spawn interval decreases from 1.5s down to 0.15s depending on elapsed minutes
      const baseSpawnRate = Math.max(0.15, 1.5 - (gameTimeRef.current / 60) * 0.45);
      if (spawnTimerRef.current >= baseSpawnRate) {
        spawnTimerRef.current = 0;
        
        // Count enemies and apply dynamic limit based on player level (performance capped)
        const maxEnemiesOnScreen = Math.min(125, 30 + p.level * 8);
        if (enemiesRef.current.length < maxEnemiesOnScreen) {
          spawnEnemyPack();
        }
      }

      // 4. Update Damage Floating Letters
      const damageTexts = damageTextsRef.current;
      for (let i = damageTexts.length - 1; i >= 0; i--) {
        const d = damageTexts[i];
        d.y -= 1.0; // Float up
        d.life -= dt;
        d.alpha = Math.max(0, d.life / 0.82); // Fade out over lifespan
        if (d.life <= 0) {
          damageTexts.splice(i, 1);
        }
      }

      // 5. Update Enemies & Collision with Player
      const enemies = enemiesRef.current;
      const garlicLvl = p.upgrades.garlic_shield;

      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];

        // Ensure activeStatuses structure
        if (!e.activeStatuses) e.activeStatuses = {};

        // Tick active statuses
        let statusKilled = false;
        const statusKeys = Object.keys(e.activeStatuses);
        for (let sIdx = 0; sIdx < statusKeys.length; sIdx++) {
          const statusKey = statusKeys[sIdx];
          const status = e.activeStatuses[statusKey];
          if (!status) continue;
          
          status.duration -= dt;
          if (status.duration <= 0) {
            delete e.activeStatuses[statusKey];
            if (statusKey === 'CHILL') {
              e.slowDuration = 0;
            }
          } else {
            // Apply status behavior ticks
            if (statusKey === 'BURNING') {
              status.tickTimer = (status.tickTimer || 0.25) - dt;
              if (status.tickTimer <= 0) {
                status.tickTimer = 0.25;
                const burnTickData = (status.damagePerSec || 10) * 0.25;
                e.hp -= burnTickData;
                e.flashDuration = 120;
                spawnDamageText(e.x, e.y - e.radius - 5, `🔥 ${Math.round(burnTickData)}`, '#f97316');
                if (Math.random() < 0.5) {
                  spawnParticles(e.x, e.y, '#f97316', 2, 'flame');
                }
              }
            } else if (statusKey === 'POISONED') {
              status.tickTimer = (status.tickTimer || 1.0) - dt;
              if (status.tickTimer <= 0) {
                status.tickTimer = 1.0;
                const pStack = status.count || 1;
                const poisonTickData = (status.damagePerSec || 5) * pStack;
                e.hp -= poisonTickData;
                e.flashDuration = 120;
                spawnDamageText(e.x, e.y - e.radius - 5, `🧪 ${Math.round(poisonTickData)}`, '#84cc16');
                if (Math.random() < 0.5) {
                  spawnParticles(e.x, e.y, '#a3e635', 2, 'ice');
                }
                status.count = pStack + 1; // exponential scaling
              }
            } else if (statusKey === 'VOID_INSTABILITY') {
              // Gravitational pull of nearest normal targets
              enemies.forEach(other => {
                if (other !== e && !other.isElite && other.name !== 'Dragón de Datos') {
                  const oDx = e.x - other.x;
                  const oDy = e.y - other.y;
                  const oDist = Math.sqrt(oDx * oDx + oDy * oDy);
                  if (oDist > 5 && oDist < 120) {
                    const pullForce = 1.15;
                    other.x += (oDx / oDist) * pullForce;
                    other.y += (oDy / oDist) * pullForce;
                  }
                }
              });
            }
          }

          if (e.hp <= 0) {
            statusKilled = true;
          }
        }

        if (statusKilled) {
          defeatEnemy(e, i);
          continue;
        }

        // Angle targeting the player
        const radX = p.x - e.x;
        const radY = p.y - e.y;
        const dist = Math.sqrt(radX * radX + radY * radY);

        // Move to player
        if (dist > 5) {
          let slowFactor = 1.0;
          
          // Stacking slow factor from CHILL
          if (e.activeStatuses && e.activeStatuses['CHILL']) {
            const chill = e.activeStatuses['CHILL'];
            if (chill.count && chill.count >= 5) {
              slowFactor = 0.0; // frozen
            } else {
              slowFactor *= (1.0 - (chill.count || 1) * 0.15);
            }
          }

          // Apply generic slide slows
          if (e.slowDuration && e.slowDuration > 0) {
            e.slowDuration -= dt;
            slowFactor *= (e.slowMultiplier || 0.4);
          }

          // Slow down inside shield if Garlic level 4+ or gs_2 purchased
          const activeGarlicCard = deckRef.current.activeEffects.find(ae => ae.card.actionId === 'garlic_shield');
          const activeGarlicLvl = activeGarlicCard ? activeGarlicCard.card.level : 0;
          if (activeGarlicLvl > 0) {
            let garlicRadius = 50 + activeGarlicLvl * 18;
            if (purchasedSkills['gs_1']) {
              garlicRadius *= 1.35;
            }
            if (dist <= garlicRadius) {
              if (purchasedSkills['gs_2']) {
                slowFactor *= 0.70; // -30% slow
              } else if (garlicLvl >= 4) {
                slowFactor *= 0.65; // Slow down enemies inside protective field
              }
            }
          } else if (garlicLvl >= 4 && dist <= (50 + garlicLvl * 20)) {
            slowFactor *= 0.65;
          }

          // Apply movement step with high-end stair/ramp and platform awareness
          let enemyTargetX = p.x;
          let enemyTargetY = p.y;

          // AIMLESS WANDERING AND FIELD OF VISION AI INTEGRATION
          const isBoss = e.name && (e.name.includes('Emperador') || e.name.includes('Dragón') || e.name.includes('Giga') || e.emoji === '🧛');
          const visionLimit = e.visionRange || (e.isElite ? 380 : 255);

          if (e.isAlerted === undefined) {
            e.isAlerted = isBoss; // Bosses are always alerted from start
          }

          if (!e.isAlerted) {
            // Field of Vision alert trigger
            if (dist <= visionLimit) {
              e.isAlerted = true;
            }
          } else {
            // Regular monsters lose target at 1.8x range if player slips away, keeping chase dynamic
            if (dist > visionLimit * 1.8 && !isBoss) {
              e.isAlerted = false;
            }
          }

          if (!e.isAlerted) {
            // Aimless wandering AI
            if (e.wanderTimer === undefined || e.wanderTimer <= 0) {
              e.wanderAngle = Math.random() * Math.PI * 2;
              e.wanderTimer = Math.random() * 3.0 + 1.5; // seconds
            } else {
              e.wanderTimer -= dt;
            }

            if (e.wanderAngle === undefined) e.wanderAngle = Math.random() * Math.PI * 2;
            e.wanderAngle += (Math.random() - 0.5) * 0.35; // slightly drift over time for natural paths

            enemyTargetX = e.x + Math.cos(e.wanderAngle) * 60;
            enemyTargetY = e.y + Math.sin(e.wanderAngle) * 60;
          } else {
            // Chase active player with high-end stair/ramp and platform awareness
            if (!e.volar) {
              const curRamp = getRampAt(e.x, e.y);
              const ezVal = e.z || 0;
              const pzVal = p.z || 0;

              if (curRamp) {
                // If currently traversing a ramp, lock on and move towards the appropriate exit/entrance
                if (pzVal > ezVal + 0.1) {
                  const exitPt = getRampExitPoint(curRamp);
                  enemyTargetX = exitPt.x;
                  enemyTargetY = exitPt.y;
                } else if (pzVal < ezVal - 0.1) {
                  const entryPt = getRampEntryPoint(curRamp);
                  enemyTargetX = entryPt.x;
                  enemyTargetY = entryPt.y;
                } else {
                  enemyTargetX = p.x;
                  enemyTargetY = p.y;
                }
              } else {
                // Not currently on a ramp
                const pZ = Math.round(pzVal);
                const eZ = Math.round(ezVal);

                if (pZ > eZ) {
                  // Player is on a higher platform, find closest ramp to next Z
                  const targetZ = eZ + 1;
                  const candidateRamps = RAMPS.filter(ramp => ramp.fromZ === eZ && ramp.toZ === targetZ);
                  if (candidateRamps.length > 0) {
                    let nearestRamp = candidateRamps[0];
                    let minDistRamp = Infinity;
                    for (const ramp of candidateRamps) {
                      const rx = ramp.x + ramp.width / 2;
                      const ry = ramp.y + ramp.height / 2;
                      const rDist = Math.sqrt((rx - e.x) ** 2 + (ry - e.y) ** 2);
                      if (rDist < minDistRamp) {
                        minDistRamp = rDist;
                        nearestRamp = ramp;
                      }
                    }
                    const entryPt = getRampEntryPoint(nearestRamp);
                    const distToEntry = Math.sqrt((entryPt.x - e.x) ** 2 + (entryPt.y - e.y) ** 2);
                    const nearRampBox = (
                      e.x >= nearestRamp.x - 20 &&
                      e.x <= nearestRamp.x + nearestRamp.width + 20 &&
                      e.y >= nearestRamp.y - 20 &&
                      e.y <= nearestRamp.y + nearestRamp.height + 20
                    );

                    if (distToEntry < 50 || nearRampBox) {
                      // Pull the enemy into the center of the ramp to force climbing!
                      enemyTargetX = nearestRamp.x + nearestRamp.width / 2;
                      enemyTargetY = nearestRamp.y + nearestRamp.height / 2;
                    } else {
                      enemyTargetX = entryPt.x;
                      enemyTargetY = entryPt.y;
                    }
                  } else {
                    enemyTargetX = p.x;
                    enemyTargetY = p.y;
                  }
                } else {
                  // Same level or player is on a lower platform. Use intelligent bypass waypoints to avoid wall collision.
                  if (eZ === 0) {
                    const navTar = getGroundNavigationTarget(e.x, e.y, p.x, p.y);
                    enemyTargetX = navTar.x;
                    enemyTargetY = navTar.y;
                  } else if (eZ === 1) {
                    const navTar = getLevel2NavigationTarget(e.x, e.y, p.x, p.y);
                    enemyTargetX = navTar.x;
                    enemyTargetY = navTar.y;
                  } else {
                    enemyTargetX = p.x;
                    enemyTargetY = p.y;
                  }
                }
              }
            }
          }

          const eRadX = enemyTargetX - e.x;
          const eRadY = enemyTargetY - e.y;
          const eDist = Math.sqrt(eRadX * eRadX + eRadY * eRadY) || 1;

          let desiredEnemyX = e.x + (eRadX / eDist) * e.speed * slowFactor;
          let desiredEnemyY = e.y + (eRadY / eDist) * e.speed * slowFactor;

          const eTransition = resolveMovement(e.x, e.y, desiredEnemyX, desiredEnemyY, e.radius, e.z || 0, e.volar);

          if (!e.isAlerted) {
            const actualDisplacement = Math.sqrt((eTransition.x - e.x) ** 2 + (eTransition.y - e.y) ** 2);
            const expectedSpeed = e.speed * slowFactor;
            // Stuck check: if stuck against a platform obstruction, redirect the aimless wandering angle!
            if (actualDisplacement < expectedSpeed * 0.45 && expectedSpeed > 0.05) {
              e.wanderAngle = Math.random() * Math.PI * 2;
              e.wanderTimer = Math.random() * 2.0 + 1.0;
            }
          }

          e.x = eTransition.x;
          e.y = eTransition.y;
          e.z = eTransition.z;

          // Separation physics: Avoid enemy-on-enemy overlapping for entities near the player to preserve performance
          if (dist < 600) {
            for (let j = i + 1; j < enemies.length; j++) {
              const other = enemies[j];
              if (other.hp <= 0) continue;
              
              const sDx = other.x - e.x;
              const sDy = other.y - e.y;
              const sDist = Math.sqrt(sDx * sDx + sDy * sDy);
              const minDist = (e.radius + other.radius) * 0.96; // 0.96 coefficient for a natural feel of crowd density
              if (sDist < minDist) {
                const overlap = minDist - sDist;
                const safeDist = sDist || 1;
                const pushX = (sDx / safeDist) * overlap * 0.5;
                const pushY = (sDy / safeDist) * overlap * 0.5;

                e.x -= pushX;
                e.y -= pushY;
                other.x += pushX;
                other.y += pushY;
              }
            }
          }
        }

        // Damage flash decrement
        if (e.flashDuration > 0) {
          e.flashDuration -= dt * 1000;
        }

        const sameHeight = (p.z || 0) === (e.z || 0);

        // Enemy collision with player
        if (dist < p.radius + e.radius && sameHeight) {
          // If Crio Escudo is active, player has 100% invulnerability!
          const hasCrioEscudo = deckRef.current.activeEffects.some(ae => ae.card.actionId === 'crio_escudo');
          if (hasCrioEscudo) {
            if (Math.random() < 0.15) spawnParticles(p.x, p.y, '#38bdf8', 1, 'ice');
          } else {
            // Player takes damage (POISONED reduces contact damage by 25%)
            let finalContactDmg = e.damage;
            if (e.activeStatuses && e.activeStatuses['POISONED']) {
              finalContactDmg *= 0.75;
            }
            p.hp -= finalContactDmg * dt * 5.0; // Smooth frame-based tick damage
          }
          
          if (Math.random() < 0.08) {
            playHurtSound();
            screenShakeRef.current = 7.0; // Flash shake screen
          }

          if (p.hp <= 0) {
            p.hp = 0;
            // Triggers Game Over
            onGameOver(p.kills, p.level, Math.floor(gameTimeRef.current));
            setGameState('GAME_OVER');
            return;
          }
        }

        // Apply Garlic shield aura tick damage on enemies (Only if garlic card is active in deck effects!)
        const activeGarlicCard = deckRef.current.activeEffects.find(ae => ae.card.actionId === 'garlic_shield');
        const activeGarlicLvl = activeGarlicCard ? activeGarlicCard.card.level : 0;
        if (activeGarlicLvl > 0 && sameHeight) {
          let garlicRadius = 50 + activeGarlicLvl * 18;
          if (purchasedSkills['gs_1']) {
            garlicRadius *= 1.35;
          }
          if (dist <= garlicRadius) {
            // Apply damage every ~0.3s
            const intervalMs = [999, 350, 310, 260, 220, 180][activeGarlicLvl] || 250;
            let dmgBase = [0, 12, 20, 30, 44, 62][activeGarlicLvl] || 20;
            if (purchasedSkills['gs_3']) {
              dmgBase *= 1.60;
            }

            const baseDamage = dmgBase * p.damageMultiplier * (hyperchargeTimeRef.current > 0 ? 2.0 : 1.0);
            const frameDamage = (baseDamage * dt) / (intervalMs / 1000);
            e.hp -= frameDamage;

            // Empujamos sutilmente al enemigo fuera del escudo protector (retroceso continuo)
            if (dist > 1) {
              const pushX = (e.x - p.x) / dist;
              const pushY = (e.y - p.y) / dist;
              const kbForce = purchasedSkills['gs_3'] ? 3.2 : 0.5;
              e.x += pushX * kbForce;
              e.y += pushY * kbForce;
            }
            
            if (e.hp <= 0) {
              defeatEnemy(e, i);
              continue;
            }
          }
        }
      }

      // --- CARD DECK RESOLUTION AND QUEUE COROUTINE ---
      const deck = deckRef.current;

      // 1. If currently shuffling, decrement shuffle timer
      if (deck.shuffleTimer > 0) {
        deck.shuffleTimer -= dt;
        if (deck.shuffleTimer <= 0) {
          deck.shuffleTimer = 0;
          deck.isReshuffling = false;
          // Re-shuffle discard pile into draw pile!
          if (deck.discardPile.length > 0) {
            deck.discardPile.forEach(c => {
              c.shotsFired = 0;
              delete c.nextShotTimer;
            });
            deck.drawPile = [...deck.discardPile].sort(() => 0.5 - Math.random());
            deck.discardPile = [];
          }
          damageTextsRef.current.push({
            id: `shuffle-${Date.now()}-${Math.random()}`,
            x: p.x,
            y: p.y - 30,
            text: 'MAZO MEZCLADO 🔋',
            color: '#67e8f9',
            life: 1.0,
            maxLife: 1.0,
          });
          playXpSound();
        }
      }
      
      // 2. Process active over-time effect cards (Swords orbit, Garlic aura damage, Thunder clouds etc.)
      for (let j = deck.activeEffects.length - 1; j >= 0; j--) {
        const actEff = deck.activeEffects[j];
        actEff.remainingTime -= dt;
        
        const actLvl = actEff.card.level;
        
        // Relampago lightning storm generates warnings randomly while card is active!
        if (actEff.card.actionId === 'relampago') {
          if (!actEff.card.hasOwnProperty('triggerTimer')) {
            (actEff.card as any).triggerTimer = 0;
          }
          (actEff.card as any).triggerTimer += dt;
          const strikeCooldown = [999, 1.2, 0.9, 0.7, 0.5, 0.35][actLvl] || 0.8;
          if ((actEff.card as any).triggerTimer >= strikeCooldown) {
            (actEff.card as any).triggerTimer = 0;
            if (enemies.length > 0) {
              const target = enemies[Math.floor(Math.random() * enemies.length)];
              if (target) {
                lightningWarningsRef.current.push({
                   id: `warning-${Date.now()}-${Math.random()}`,
                   x: target.x,
                   y: target.y,
                   radius: 45,
                   life: 0.5,
                   maxLife: 0.5,
                });
              }
            }
          }

          // Tormenta Total (rl_3): Constant extra strike every 1.0 seconds!
          if (purchasedSkills['rl_3']) {
            if (!actEff.card.hasOwnProperty('extraTimer')) {
              (actEff.card as any).extraTimer = 0;
            }
            (actEff.card as any).extraTimer += dt;
            if ((actEff.card as any).extraTimer >= 1.0) {
              (actEff.card as any).extraTimer = 0;
              if (enemies.length > 0) {
                const target = enemies[Math.floor(Math.random() * enemies.length)];
                if (target) {
                  lightningWarningsRef.current.push({
                    id: `warning-extra-${Date.now()}-${Math.random()}`,
                    x: target.x,
                    y: target.y,
                    radius: 45,
                    life: 0.4,
                    maxLife: 0.4,
                  });
                }
              }
            }
          }
        }

        // 1. Escudo Repulsivo (push force zone)
        else if (actEff.card.actionId === 'escudo_repulsivo') {
          if (Math.random() < 0.15) spawnParticles(p.x, p.y, '#64748b', 1, 'ice');
          enemies.forEach(e => {
            const dx = e.x - p.x;
            const dy = e.y - p.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < 125) {
              const angle = Math.atan2(dy, dx);
              e.x += Math.cos(angle) * 3.5;
              e.y += Math.sin(angle) * 3.5;
            }
          });
        }

        // 2. Muro de Llamas (burning ring)
        else if (actEff.card.actionId === 'muro_llamas') {
          if (Math.random() < 0.2) {
            const rad = Math.random() * Math.PI * 2;
            const dist = 40 + Math.random() * 50;
            spawnParticles(p.x + Math.cos(rad)*dist, p.y + Math.sin(rad)*dist, '#ea580c', 1, 'flame');
          }
          enemies.forEach(e => {
            const dx = e.x - p.x;
            const dy = e.y - p.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist <= 100) {
              e.hp -= 22 * dt * p.damageMultiplier;
              if (!e.activeStatuses) e.activeStatuses = {};
              e.activeStatuses['BURNING'] = { duration: 2.0, tickTimer: 0.5, damagePerTick: 6 };
            }
          });
        }

        // 3. Tormenta de Granizo (blizzard slowness ring)
        else if (actEff.card.actionId === 'tormenta_granizo') {
          if (Math.random() < 0.25) {
            const rad = Math.random() * Math.PI * 2;
            const dist = Math.random() * 135;
            spawnParticles(p.x + Math.cos(rad)*dist, p.y + Math.sin(rad)*dist, '#0284c7', 1, 'ice');
          }
          enemies.forEach(e => {
            const dx = e.x - p.x;
            const dy = e.y - p.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist <= 140) {
              e.hp -= 15 * dt * p.damageMultiplier;
              e.slowDuration = 100; // Slow down
              if (!e.activeStatuses) e.activeStatuses = {};
              e.activeStatuses['CHILL'] = { duration: 1.5 };
            }
          });
        }

        // 4. Aura de Inducción (lightning ticks)
        else if (actEff.card.actionId === 'aura_induccion') {
          if (Math.random() < 0.12) spawnParticles(p.x, p.y, '#eab308', 1, 'flame');
          if (!actEff.card.hasOwnProperty('triggerTimer')) {
            (actEff.card as any).triggerTimer = 0;
          }
          (actEff.card as any).triggerTimer += dt;
          if ((actEff.card as any).triggerTimer >= 0.5) {
            (actEff.card as any).triggerTimer = 0;
            const targets = enemies.filter(e => {
              const dx = e.x - p.x;
              const dy = e.y - p.y;
              return Math.sqrt(dx*dx + dy*dy) <= 170;
            });
            if (targets.length > 0) {
              const rEnemy = targets[Math.floor(Math.random() * targets.length)];
              rEnemy.hp -= 35 * p.damageMultiplier;
              rEnemy.flashDuration = 100;
              spawnDamageText(rEnemy.x, rEnemy.y - rEnemy.radius, '⚡ SPARK', '#eab308');
            }
          }
        }


        
        // Deactivate expired effect cards
        if (actEff.remainingTime <= 0) {
          const contributorCards = actEff.cards || [actEff.card];
          contributorCards.forEach(finishedCard => {
            const uses = (finishedCard.usesCount || 0) + 1;
            finishedCard.usesCount = uses;
            if (finishedCard.exileAfterUses && uses >= finishedCard.exileAfterUses) {
              damageTextsRef.current.push({
                id: `exile-${Date.now()}-${Math.random()}`,
                x: p.x,
                y: p.y - 45,
                text: `🔥 EXILIADA: ${finishedCard.name} ✴️`,
                color: '#f43f5e',
                life: 1.5,
                maxLife: 1.5,
              });
            } else {
              deck.discardPile.push(finishedCard);
            }
          });

          deck.activeEffects.splice(j, 1);
          damageTextsRef.current.push({
            id: `endef-${Date.now()}-${Math.random()}`,
            x: p.x,
            y: p.y - 30,
            text: `FIN EFECTO: ${actEff.card.emoji}`,
            color: '#94a3b8',
            life: 0.8,
            maxLife: 0.8,
          });
        }
      }
      
      // 3. Keep drawing / filling slots of the execution queue (5-by-5 with 2-second draw delay)
      const isHyper = hyperchargeTimeRef.current > 0;
      const speedBonus = 1.0 * (isHyper ? 2.0 : 1.0);

      // Tick draw timer if active
      if (deck.drawTimer && deck.drawTimer > 0) {
        deck.drawTimer -= dt;
        if (deck.drawTimer <= 0) {
          deck.drawTimer = 0;
          deck.isDrawing = false;
          // Clear queue to write fresh entries cleanly
          deck.executionQueue = [null, null, null, null, null];
          // Fill empty slots in execution queue from draw Pile up to 5 cards at once
          for (let s = 0; s < 5; s++) {
            if (deck.drawPile.length > 0) {
              deck.executionQueue[s] = deck.drawPile.shift() || null;
            } else {
              deck.executionQueue[s] = null;
            }
          }
          
          damageTextsRef.current.push({
            id: `draw-success-${Date.now()}-${Math.random()}`,
            x: p.x,
            y: p.y - 35,
            text: '🃏 MANO ROBADA DE 5 CARTAS!',
            color: '#22d3ee',
            life: 1.0,
            maxLife: 1.0,
          });
          playShootSound();
        }
      }

      // Tick shuffle timer if active
      if (deck.shuffleTimer && deck.shuffleTimer > 0) {
        deck.shuffleTimer -= dt;
        if (deck.shuffleTimer <= 0) {
          deck.shuffleTimer = 0;
          deck.isReshuffling = false;
          // Move discard pile back to drawPile, shuffle it!
          deck.drawPile = [...deck.discardPile].sort(() => 0.5 - Math.random());
          deck.discardPile = [];
          
          damageTextsRef.current.push({
            id: `shuffle-done-${Date.now()}-${Math.random()}`,
            x: p.x,
            y: p.y - 35,
            text: '🎴 DECK RECOSTRUIDO!',
            color: '#10b981',
            life: 1.2,
            maxLife: 1.2,
          });
        }
      }

      // Check if the entire execution queue is completely empty of cards
      const isQueueEmpty = deck.executionQueue.every(slot => slot === null);

      if (isQueueEmpty && (!deck.drawTimer || deck.drawTimer <= 0) && (!deck.shuffleTimer || deck.shuffleTimer <= 0)) {
        if (deck.drawPile.length > 0) {
          // Pause and trigger 2-second draw period!
          deck.drawTimer = 2.0;
          deck.drawMaxTime = 2.0;
          deck.isDrawing = true;
          
          damageTextsRef.current.push({
            id: `drawing-${Date.now()}-${Math.random()}`,
            x: p.x,
            y: p.y - 25,
            text: '⚙️ ROBANDO...',
            color: '#38bdf8',
            life: 1.0,
            maxLife: 1.0,
          });
        } else if (deck.discardPile.length > 0) {
          // Trigger 3-second reshuffle phase! (base 3.0s as requested by user)
          const shuffleDuration = 3.0 / (1 + 0.40 * (p.relics.ritual_rapido || 0));
          deck.shuffleTimer = shuffleDuration;
          deck.shuffleMaxTime = shuffleDuration;
          deck.isReshuffling = true;
          
          damageTextsRef.current.push({
            id: `shuffling-${Date.now()}-${Math.random()}`,
            x: p.x,
            y: p.y - 25,
            text: '🔄 RE-MEZCLANDO DECK...',
            color: '#f43f5e',
            life: 1.2,
            maxLife: 1.2,
          });
          playShootSound();
        }
      }

      // Handle casting of slot 0!
      const activeSlotCard = deck.executionQueue[0];
      if (activeSlotCard && deck.shuffleTimer === 0 && (!deck.drawTimer || deck.drawTimer === 0)) {
        if (!activeSlotCard.nextShotTimer) {
          activeSlotCard.nextShotTimer = activeSlotCard.castTime;
        }

        activeSlotCard.nextShotTimer -= dt * speedBonus;
        // Map castProgress to display correctly inside the UI (0 to 1.0)
        deck.castProgress = 1.0 - Math.max(0, activeSlotCard.nextShotTimer / activeSlotCard.castTime);

        if (activeSlotCard.nextShotTimer <= 0) {
          // Cast event fully triggered!
          const maxShots = activeSlotCard.maxShots || 1;
          const shotsFired = activeSlotCard.shotsFired || 0;

          if (activeSlotCard.type === 'projectile') {
            // Trigger projectile cast
            activeSlotCard.shotsFired = shotsFired + 1;
            triggerCardCastAction(activeSlotCard);

            if (activeSlotCard.shotsFired >= maxShots) {
              const uses = (activeSlotCard.usesCount || 0) + 1;
              activeSlotCard.usesCount = uses;
              if (activeSlotCard.exileAfterUses && uses >= activeSlotCard.exileAfterUses) {
                damageTextsRef.current.push({
                  id: `exile-${Date.now()}-${Math.random()}`,
                  x: p.x,
                  y: p.y - 45,
                  text: `🔥 EXILIADA: ${activeSlotCard.name} ✴️`,
                  color: '#f43f5e',
                  life: 1.5,
                  maxLife: 1.5,
                });
              } else {
                const finishedCard = { ...activeSlotCard };
                deck.discardPile.push(finishedCard);
              }
              
              // Shift cards to the left
              for (let s = 0; s < 4; s++) {
                deck.executionQueue[s] = deck.executionQueue[s + 1];
              }
              deck.executionQueue[4] = null;
              deck.castProgress = 0;
            } else {
              // Multi-shot cascade is not finished, reset nextShotTimer for the next shot in burst!
              activeSlotCard.nextShotTimer = 0.15; // fast burst rhythm
              deck.castProgress = 0.5; // halfway loaded for burst feedback
            }
          } else {
            // Effect card: activated instantly and freed from slot immediately!
            triggerCardCastAction(activeSlotCard);

            // Only discard or exile immediate effect cards here (duration <= 0.1s).
            // Normal duration effect cards get handled when they expire from deck.activeEffects!
            if (!activeSlotCard.duration || activeSlotCard.duration <= 0.1) {
              const uses = (activeSlotCard.usesCount || 0) + 1;
              activeSlotCard.usesCount = uses;
              if (activeSlotCard.exileAfterUses && uses >= activeSlotCard.exileAfterUses) {
                damageTextsRef.current.push({
                  id: `exile-${Date.now()}-${Math.random()}`,
                  x: p.x,
                  y: p.y - 45,
                  text: `🔥 EXILIADA: ${activeSlotCard.name} ✴️`,
                  color: '#f43f5e',
                  life: 1.5,
                  maxLife: 1.5,
                });
              } else {
                const finishedCard = { ...activeSlotCard };
                deck.discardPile.push(finishedCard);
              }
            }

            // Shift queue to the left
            for (let s = 0; s < 4; s++) {
              deck.executionQueue[s] = deck.executionQueue[s + 1];
            }
            deck.executionQueue[4] = null;
            deck.castProgress = 0;
          }
        }
      } else {
        deck.castProgress = 0;
      }

      // 8.2 Flying Swords orbit calculations (Only if espadas card is active in deck effects!)
      const activeSwordCard = deck.activeEffects.find(ae => ae.card.actionId === 'espadas_voladoras');
      const activeSwordLvl = activeSwordCard ? activeSwordCard.card.level : 0;
      if (activeSwordLvl > 0) {
        const isHyper = hyperchargeTimeRef.current > 0;
        // Rotation speed: spins faster based on level; hypercharge doubles spin speed!
        const rotationSpeed = 2.3 * [0, 1.0, 1.25, 1.5, 1.75, 2.15][activeSwordLvl] * (isHyper ? 2.0 : 1.0);
        swordAngleRef.current = (swordAngleRef.current + dt * rotationSpeed) % (Math.PI * 2);

        const swordCount = [0, 1, 2, 3, 4, 6][activeSwordLvl];
        const orbitRadius = (82 + activeSwordLvl * 10) * (isHyper ? 1.6 : 1.0);
        const baseDamage = [0, 48, 65, 88, 115, 155][activeSwordLvl] * p.damageMultiplier * (isHyper ? 2.0 : 1.0);
        const swordDmg = baseDamage * dt * 4.0; // continuous frame-based tick

        for (let sIdx = 0; sIdx < swordCount; sIdx++) {
          const angle = swordAngleRef.current + (sIdx * Math.PI * 2) / swordCount;
          const sx = p.x + Math.cos(angle) * orbitRadius;
          const sy = p.y + Math.sin(angle) * orbitRadius;

          enemies.forEach((e, eIdx) => {
            const dx = sx - e.x;
            const dy = sy - e.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < e.radius + 16) {
              e.hp -= swordDmg;
              e.flashDuration = 100;

              // Knockback
              const force = 8;
              const kbAngle = Math.atan2(e.y - p.y, e.x - p.x);
              e.x += Math.cos(kbAngle) * force;
              e.y += Math.sin(kbAngle) * force;

              // Apply Elements
              if (activeSwordLvl >= 3) {
                // Fire element: extra burn tick
                e.hp -= swordDmg * 0.15;
              }
              if (activeSwordLvl >= 4) {
                // Ice element: slows contacted enemies
                e.slowDuration = 1.2;
                e.slowMultiplier = 0.4;
              }
              if (activeSwordLvl >= 5 && Math.random() < 0.1) {
                // Lightning crackles
                executeLightningStrikeAt(e.x, e.y, 4);
              }

              if (Math.random() < 0.12) {
                const textCol = activeSwordLvl === 3 ? '#f97316' : activeSwordLvl === 4 ? '#38bdf8' : activeSwordLvl === 5 ? '#fbbf24' : '#e2e8f0';
                spawnDamageText(e.x + (Math.random() - 0.5) * 15, e.y - e.radius, Math.round(baseDamage).toString(), textCol);
                playHitSound();
              }

              if (e.hp <= 0) {
                defeatEnemy(e, eIdx);
              }
            }
          });
        }
      }

      // 9. Update Projectiles (move and collide)
      const projectiles = projectilesRef.current;
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const pr = projectiles[i];

        if (pr.z === undefined) {
          pr.z = p.z || 0;
        }

        // Projectiles crash against platforms that are higher than their own level
        const isFloorPuddle = pr.type === 'puddle' || pr.type === 'poison' || pr.type === 'fire_trail_tile';
        if (!isFloorPuddle) {
          const plat = getPlatformAt(pr.x, pr.y);
          if (plat && plat.z > pr.z) {
            spawnParticles(pr.x, pr.y, pr.color || '#e2e8f0', 6, 'ice');
            projectiles.splice(i, 1);
            continue;
          }
        }

        if (pr.type === 'bullet') {
          pr.x += pr.vx * pr.speed;
          pr.y += pr.vy * pr.speed;

          // Trail effects
          if (Math.random() < 0.45) {
            spawnParticles(pr.x, pr.y, pr.color || '#f97316', 1, 'flame');
          }

          // Out of bounds check or too far travel
          const dX = pr.x - p.x;
          const dY = pr.y - p.y;
          if (Math.sqrt(dX * dX + dY * dY) > 800) {
            projectiles.splice(i, 1);
            continue;
          }

          // Check collisions with enemies
          let hit = false;
          for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (pr.z !== (e.z || 0)) continue;
            const eDx = pr.x - e.x;
            const eDy = pr.y - e.y;
            const eDist = Math.sqrt(eDx * eDx + eDy * eDy);

            if (eDist < pr.radius + e.radius) {
              const finalDmg = pr.damage * (hyperchargeTimeRef.current > 0 ? 2.0 : 1.0);
              e.hp -= finalDmg;
              e.flashDuration = 120; // Flash red/white
              hit = true;

              // Retroburst impact particles
              spawnParticles(pr.x, pr.y, pr.color || '#f97316', 8, 'flame');

              // Retroceso (knockback) en la dirección de la bala + guantelete bonus
              const kbBonus = 1.0 + 0.30 * (p.relics.guantelete_fuerza || 0);
              const force = 16 * kbBonus;
              e.x += pr.vx * force;
              e.y += pr.vy * force;

              spawnDamageText(e.x, e.y - e.radius, Math.round(finalDmg).toString(), pr.color || '#f97316');
              playHitSound();

              // Skill Tree: are they explosive on impact ('fr_3')?
              if (purchasedSkills['fr_3']) {
                visualShockwavesRef.current.push({
                  id: `shock-${Date.now()}-${Math.random()}`,
                  x: pr.x,
                  y: pr.y,
                  radius: 15,
                  maxRadius: 100,
                  color: pr.color || '#f97316',
                  life: 0.3,
                  maxLife: 0.3,
                });
                spawnParticles(pr.x, pr.y, pr.color || '#f97316', 12, 'flame');

                // Splash nearby enemies
                enemies.forEach((otherEnemy, oIdx) => {
                  if (otherEnemy !== e) {
                    const oDx = otherEnemy.x - pr.x;
                    const oDy = otherEnemy.y - pr.y;
                    const oDist = Math.sqrt(oDx * oDx + oDy * oDy);
                    if (oDist < 100) {
                      const splashDmg = finalDmg * 0.55;
                      otherEnemy.hp -= splashDmg;
                      otherEnemy.flashDuration = 120;
                      spawnDamageText(otherEnemy.x, otherEnemy.y - otherEnemy.radius, Math.round(splashDmg).toString(), '#ea580c');
                      if (otherEnemy.hp <= 0) {
                        defeatEnemy(otherEnemy, oIdx);
                      }
                    }
                  }
                });
              }

              if (e.hp <= 0) {
                defeatEnemy(e, j);
              }
              break;
            }
          }

          if (hit) {
            projectiles.splice(i, 1);
          }
        }

        else if (pr.type === 'ice') {
          pr.x += pr.vx * pr.speed;
          pr.y += pr.vy * pr.speed;

          if (Math.random() < 0.45) {
            spawnParticles(pr.x, pr.y, '#38bdf8', 1, 'ice');
          }

          // Out of bounds check or too far travel
          const dX = pr.x - p.x;
          const dY = pr.y - p.y;
          if (Math.sqrt(dX * dX + dY * dY) > 800) {
            projectiles.splice(i, 1);
            continue;
          }

          // Check collisions with enemies
          let hit = false;
          for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (pr.z !== (e.z || 0)) continue;
            const eDx = pr.x - e.x;
            const eDy = pr.y - e.y;
            const eDist = Math.sqrt(eDx * eDx + eDy * eDy);

            if (eDist < pr.radius + e.radius) {
              const finalDmg = pr.damage * (hyperchargeTimeRef.current > 0 ? 2.0 : 1.0);
              e.hp -= finalDmg;
              e.flashDuration = 120; // Flash red/white
              hit = true;

              spawnParticles(pr.x, pr.y, '#38bdf8', 8, 'ice');

              // Apply ice slow parameters on enemy (ph_2 increases slow to 3s)
              e.slowDuration = purchasedSkills['ph_2'] ? 3.0 : 2.2;
              e.slowMultiplier = purchasedSkills['ph_2'] ? 0.25 : 0.35;

              // Knockback
              const kbBonus = 1.0 + 0.30 * (p.relics.guantelete_fuerza || 0);
              const force = 12 * kbBonus;
              e.x += pr.vx * force;
              e.y += pr.vy * force;

              spawnDamageText(e.x, e.y - e.radius, Math.round(finalDmg).toString(), '#38bdf8');
              playHitSound();

              // Ventisca Fragmentaria (ph_3): splits into 3 ice shards on collision
              if (purchasedSkills['ph_3']) {
                for (let k = 0; k < 3; k++) {
                  const shardAngle = Math.atan2(pr.vy || 0, pr.vx || 1) + (k - 1) * 0.45 + (Math.random() - 0.5) * 0.15;
                  projectiles.push({
                    id: `ice-shard-${Date.now()}-${Math.random()}-${k}`,
                    x: pr.x,
                    y: pr.y,
                    vx: Math.cos(shardAngle),
                    vy: Math.sin(shardAngle),
                    radius: pr.radius * 0.65,
                    speed: pr.speed * 1.05,
                    damage: pr.damage * 0.45, // 45% shard damage
                    color: '#bae6fd',
                    type: 'ice_shard',
                  });
                }
              }

              if (e.hp <= 0) {
                defeatEnemy(e, j);
              }
              break;
            }
          }

          if (hit) {
            projectiles.splice(i, 1);
          }
        }

        else if (pr.type === 'boomerang') {
          // Circular spiral flight or throw then returning
          const maxDist = pr.maxDistance || 280;
          pr.distanceTraveled = (pr.distanceTraveled || 0) + pr.speed;

          if (!pr.returning) {
            // Fly forward
            pr.x += pr.vx * pr.speed;
            pr.y += pr.vy * pr.speed;

            if (pr.distanceTraveled >= maxDist) {
              pr.returning = true;
            }
          } else {
            // Fly back directly to player
            const dx = p.x - pr.x;
            const dy = p.y - pr.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < 15) {
              // Caught by player: bm_2 triggers Neutrón blades explosions!
              if (purchasedSkills['bm_2']) {
                visualShockwavesRef.current.push({
                  id: `shock-boom-${Date.now()}-${Math.random()}`,
                  x: p.x,
                  y: p.y,
                  radius: 12,
                  maxRadius: 130,
                  color: '#22d3ee',
                  life: 0.35,
                  maxLife: 0.35,
                });
                spawnParticles(p.x, p.y, '#22d3ee', 12, 'ice');
                playThunderSound();
                
                // Blast radius damage
                const blastDamage = pr.damage * 1.50;
                enemies.forEach((enemy, eIdx) => {
                  if ((p.z || 0) !== (enemy.z || 0)) return;
                  const edx = enemy.x - p.x;
                  const edy = enemy.y - p.y;
                  const edist = Math.sqrt(edx*edx + edy*edy);
                  if (edist <= 130) {
                    enemy.hp -= blastDamage;
                    enemy.flashDuration = 120;
                    spawnDamageText(enemy.x, enemy.y - enemy.radius, Math.round(blastDamage).toString(), '#06b6d4');
                    enemy.x += (edx / (edist || 1)) * 14;
                    enemy.y += (edy / (edist || 1)) * 14;
                    if (enemy.hp <= 0) {
                      defeatEnemy(enemy, eIdx);
                    }
                  }
                });
              }
              projectiles.splice(i, 1); // Caught by player
              continue;
            } else {
              pr.x += (dx / dist) * pr.speed * 1.25;
              pr.y += (dy / dist) * pr.speed * 1.25;
            }
          }

          // bm_3: Vortex attraction (vacuum enemies towards boomerang trajectory center!)
          if (purchasedSkills['bm_3']) {
            enemies.forEach(e => {
              if (pr.z !== (e.z || 0)) return;
              const dx = pr.x - e.x;
              const dy = pr.y - e.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist <= 180 && e.hp > 0) {
                const pullPower = (1.0 - dist / 180) * 3.3;
                e.x += (dx / (dist || 1)) * pullPower;
                e.y += (dy / (dist || 1)) * pullPower;
              }
            });
          }

          // Boomerangs PIERCE enemies (damage on intersection with standard tick throttling)
          for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (pr.z !== (e.z || 0)) continue;
            const eDx = pr.x - e.x;
            const eDy = pr.y - e.y;
            const eDist = Math.sqrt(eDx * eDx + eDy * eDy);

            if (eDist < pr.radius + e.radius) {
              // Standard hit chance/throttle (e.g. 15% random chance of frames to avoid immediate depletion)
              if (Math.random() < 0.15) {
                const finalDmg = pr.damage * (hyperchargeTimeRef.current > 0 ? 2.0 : 1.0);
                e.hp -= finalDmg * dt * 4.0;
                e.flashDuration = 100;

                // Retroceso (knockback) sutil alejado en la dirección del boomerang
                const force = 7;
                e.x += pr.vx * force;
                e.y += pr.vy * force;

                spawnDamageText(e.x, e.y - e.radius, Math.round(finalDmg).toString(), '#22d3ee');
                playHitSound();

                if (e.hp <= 0) {
                  defeatEnemy(e, j);
                }
              }
            }
          }
        }
        
        else if (pr.type === 'area_bomb') {
          pr.x += pr.vx * pr.speed;
          pr.y += pr.vy * pr.speed;
          
          pr.distanceTraveled = (pr.distanceTraveled || 0) + pr.speed;
          const maxDist = pr.maxDistance || 220;
          
          let forceExplode = false;
          // Check collision to trigger explosion
          for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (pr.z !== (e.z || 0)) continue;
            const eDx = pr.x - e.x;
            const eDy = pr.y - e.y;
            const eDist = Math.sqrt(eDx * eDx + eDy * eDy);
            if (eDist < pr.radius + e.radius) {
              forceExplode = true;
              break;
            }
          }
          
          if (forceExplode || pr.distanceTraveled >= maxDist) {
            // Trigger explosion! (ga_1: Onda Sónica +45% radius)
            let blastRadius = 120;
            let blastDamageMultiplier = 1.5;
            if (purchasedSkills['ga_1']) {
              blastRadius *= 1.45;
              blastDamageMultiplier *= 1.45;
            }

            visualShockwavesRef.current.push({
              id: `sw-${Date.now()}-${Math.random()}`,
              x: pr.x,
              y: pr.y,
              radius: 10,
              maxRadius: blastRadius,
              life: 0.35,
              maxLife: 0.35,
              color: '#f43f5e',
            });
            
            enemies.forEach((e, eIdx) => {
              if (pr.z !== (e.z || 0)) return;
              const dx = e.x - pr.x;
              const dy = e.y - pr.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist <= blastRadius) {
                const finalDmg = pr.damage * blastDamageMultiplier * (hyperchargeTimeRef.current > 0 ? 2.0 : 1.0);
                e.hp -= finalDmg;
                e.flashDuration = 120;
                spawnDamageText(e.x, e.y - e.radius, Math.round(finalDmg).toString(), '#f43f5e');
                
                // ga_3: Cráter de vacío draws vacuum or standard knockback
                if (purchasedSkills['ga_3']) {
                  const pullForce = 35 * (1.0 - dist / blastRadius);
                  e.x -= Math.cos(Math.atan2(dy, dx)) * pullForce;
                  e.y -= Math.sin(Math.atan2(dy, dx)) * pullForce;
                } else {
                  const force = 14;
                  const angle = Math.atan2(dy, dx);
                  e.x += Math.cos(angle) * force;
                  e.y += Math.sin(angle) * force;
                }
                
                if (e.hp <= 0) {
                  defeatEnemy(e, eIdx);
                }
              }
            });

            // ga_2: Carga de fisión outputs 3 mini nuclear cluster bombs on burst
            if (purchasedSkills['ga_2']) {
              for (let k = 0; k < 3; k++) {
                const angle = (k * Math.PI * 2) / 3 + (Math.random() - 0.5) * 0.25;
                projectiles.push({
                  id: `fission-${Date.now()}-${Math.random()}-${k}`,
                  x: pr.x,
                  y: pr.y,
                  vx: Math.cos(angle),
                  vy: Math.sin(angle),
                  radius: pr.radius * 0.55,
                  speed: 4.5,
                  damage: pr.damage * 0.65,
                  color: '#fb7185',
                  type: 'fission_bomb',
                  maxDistance: 90,
                  distanceTraveled: 0,
                });
              }
            }
            
            playHitSound();
            projectiles.splice(i, 1);
          }
        }
        
        else if (pr.type === 'micro_singularidad_projectile' || pr.type === 'black_hole_projectile') {
          pr.x += pr.vx * pr.speed;
          pr.y += pr.vy * pr.speed;
          
          pr.distanceTraveled = (pr.distanceTraveled || 0) + pr.speed;
          const maxDist = pr.maxDistance || 180;
          
          let forceExplode = false;
          // Check collision to trigger explosion
          for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (pr.z !== (e.z || 0)) continue;
            const eDx = pr.x - e.x;
            const eDy = pr.y - e.y;
            const eDist = Math.sqrt(eDx * eDx + eDy * eDy);
            if (eDist < pr.radius + e.radius) {
              forceExplode = true;
              break;
            }
          }
          
          if (forceExplode || pr.distanceTraveled >= maxDist) {
            playHitSound();
            const level = pr.level || 1;
            const isMega = pr.type === 'black_hole_projectile';
            
            // Spawn stationary vortex
            projectiles.push({
              id: `vortex-${Date.now()}-${Math.random()}`,
              x: pr.x,
              y: pr.y,
              vx: 0,
              vy: 0,
              radius: isMega ? (190 + level * 15) : (115 + level * 10),
              speed: 0,
              damage: isMega ? ((28 + level * 4) * p.damageMultiplier) : ((16 + level * 3) * p.damageMultiplier),
              color: pr.color,
              type: 'black_hole_vortex',
              life: isMega ? 5.0 : 3.0,
              element: 'VOID',
              z: pr.z,
            });
            
            // Visual pulse on vortex creation
            visualShockwavesRef.current.push({
              id: `vsw-${Date.now()}-${Math.random()}`,
              x: pr.x,
              y: pr.y,
              radius: 10,
              maxRadius: isMega ? (190 + level * 15) : (115 + level * 10),
              life: 0.3,
              maxLife: 0.3,
              color: pr.color,
            });
            
            projectiles.splice(i, 1);
            continue;
          }
        }
        
        else if (pr.type === 'black_hole_vortex') {
          pr.life = (pr.life || 3.0) - dt;
          if (pr.life <= 0) {
            projectiles.splice(i, 1);
            continue;
          }
          
          // Visual swirl effect inside the black hole
          if (Math.random() < 0.35) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.random() * pr.radius;
            spawnParticles(pr.x + Math.cos(angle) * dist, pr.y + Math.sin(angle) * dist, pr.color, 1, 'flame');
          }
          
          enemies.forEach((e, eIdx) => {
            if (pr.z !== (e.z || 0)) return;
            const dx = e.x - pr.x;
            const dy = e.y - pr.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist <= pr.radius) {
              const angle = Math.atan2(dy, dx);
              // Pulled inward to the center of the vortex (NOT towards player)
              // Pull force increases near the singularity
              const pullForce = 3.8 * (1.1 - dist / pr.radius);
              e.x -= Math.cos(angle) * pullForce;
              e.y -= Math.sin(angle) * pullForce;
              
              // Over-time damage
              const frameDmg = pr.damage * dt * (hyperchargeTimeRef.current > 0 ? 2.0 : 1.0);
              e.hp -= frameDmg;
              if (Math.random() < 0.08) {
                e.flashDuration = 50;
              }
              
              if (e.hp <= 0) {
                defeatEnemy(e, eIdx);
              }
            }
          });
        }
        
        else if (pr.type === 'fission_bomb') {
          pr.x += pr.vx * pr.speed;
          pr.y += pr.vy * pr.speed;
          
          pr.distanceTraveled = (pr.distanceTraveled || 0) + pr.speed;
          const maxDist = pr.maxDistance || 90;
          
          let forceExplode = false;
          for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (pr.z !== (e.z || 0)) continue;
            const eDx = pr.x - e.x;
            const eDy = pr.y - e.y;
            const eDist = Math.sqrt(eDx * eDx + eDy * eDy);
            if (eDist < pr.radius + e.radius) {
              forceExplode = true;
              break;
            }
          }
          
          if (forceExplode || pr.distanceTraveled >= maxDist) {
            // Explode fission!
            visualShockwavesRef.current.push({
              id: `sw-fis-${Date.now()}-${Math.random()}`,
              x: pr.x,
              y: pr.y,
              radius: 6,
              maxRadius: 75,
              life: 0.25,
              maxLife: 0.25,
              color: '#fb7185',
            });
            
            enemies.forEach((e, eIdx) => {
              if (pr.z !== (e.z || 0)) return;
              const dx = e.x - pr.x;
              const dy = e.y - pr.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist <= 75) {
                const finalDmg = pr.damage * 1.25 * (hyperchargeTimeRef.current > 0 ? 2.0 : 1.0);
                e.hp -= finalDmg;
                 e.flashDuration = 100;
                spawnDamageText(e.x, e.y - e.radius, Math.round(finalDmg).toString(), '#fb7185');
                
                const force = 8;
                let angle = Math.atan2(dy, dx);
                if (purchasedSkills['ga_3']) {
                  angle = Math.atan2(-dy, -dx); // Pull towards vacuum center!
                }
                e.x += Math.cos(angle) * force;
                e.y += Math.sin(angle) * force;
                
                if (e.hp <= 0) {
                  defeatEnemy(e, eIdx);
                }
              }
            });
            
            playHitSound();
            projectiles.splice(i, 1);
          }
        }
        
        else if (pr.type === 'poison') {
          pr.x += pr.vx * pr.speed;
          pr.y += pr.vy * pr.speed;
          
          const dX = pr.x - p.x;
          const dY = pr.y - p.y;
          if (Math.sqrt(dX * dX + dY * dY) > 800) {
            projectiles.splice(i, 1);
            continue;
          }
          
          let hit = false;
          for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (pr.z !== (e.z || 0)) continue;
            const eDx = pr.x - e.x;
            const eDy = pr.y - e.y;
            const eDist = Math.sqrt(eDx * eDx + eDy * eDy);
            
            if (eDist < pr.radius + e.radius) {
              const finalDmg = pr.damage * (hyperchargeTimeRef.current > 0 ? 2.0 : 1.0);
              e.hp -= finalDmg;
              e.flashDuration = 120;
              hit = true;
              
              spawnDamageText(e.x, e.y - e.radius, Math.round(finalDmg).toString(), '#a3e635');
              playHitSound();
              
              if (e.hp <= 0) {
                defeatEnemy(e, j);
              }
              break;
            }
          }
          
          if (hit || Math.random() < 0.02) {
            // Spawn field poison puddle on collision (vt_2 size increase, vt_1 corridor)
            let puddleRad = 65;
            if (purchasedSkills['vt_2']) {
              puddleRad *= 1.50; // +50% puddle size
            }

            projectiles.push({
              id: `puddle-${Date.now()}-${Math.random()}`,
              x: pr.x,
              y: pr.y,
              vx: 0,
              vy: 0,
              radius: puddleRad,
              speed: 0,
              damage: pr.damage * 0.35,
              color: '#a3e635',
              type: 'puddle',
              life: 4.0,
              z: pr.z,
            });
            projectiles.splice(i, 1);
          }
        }
        
        else if (pr.type === 'puddle') {
          pr.life = (pr.life || 4.0) - dt;
          if (pr.life <= 0) {
            projectiles.splice(i, 1);
            continue;
          }
          
          // vt_3: Espora Volátil has a continuous chance to spawn homing spores targeting nearby enemies
          if (purchasedSkills['vt_3']) {
            if (Math.random() < 0.12 * dt) {
              // Find adjacent enemy
              let closest: Enemy | null = null;
              let closestD = 230;
              enemies.forEach(e => {
                if (pr.z !== (e.z || 0)) return;
                const edx = e.x - pr.x;
                const edy = e.y - pr.y;
                const d = Math.sqrt(edx*edx + edy*edy);
                if (d < closestD && e.hp > 0) {
                  closest = e;
                  closestD = d;
                }
              });

              if (closest) {
                const target = closest as Enemy;
                const angle = Math.atan2(target.y - pr.y, target.x - pr.x);
                projectiles.push({
                  id: `spore-${Date.now()}-${Math.random()}`,
                  x: pr.x,
                  y: pr.y,
                  vx: Math.cos(angle),
                  vy: Math.sin(angle),
                  radius: 5,
                  speed: 4.8,
                  damage: pr.damage * 0.50, // 50% relative damage
                  color: '#bef264',
                  type: 'spore',
                  z: pr.z,
                });
              }
            }
          }

          enemies.forEach((e, eIdx) => {
            if (pr.z !== (e.z || 0)) return;
            const dx = e.x - pr.x;
            const dy = e.y - pr.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist <= pr.radius) {
              let puddleDmg = pr.damage * dt * 2.5;
              if (purchasedSkills['vt_1']) {
                puddleDmg *= 1.40; // +40% bonus damage
              }

              e.hp -= puddleDmg;
              e.slowDuration = 1.0;
              e.slowMultiplier = 0.55;
              if (e.hp <= 0) {
                defeatEnemy(e, eIdx);
              }
            }
          });
        }

        else if (pr.type === 'ice_shard') {
          pr.x += pr.vx * pr.speed;
          pr.y += pr.vy * pr.speed;

          if (Math.random() < 0.25) {
            spawnParticles(pr.x, pr.y, '#bae6fd', 1, 'ice');
          }

          const dX = pr.x - p.x;
          const dY = pr.y - p.y;
          if (Math.sqrt(dX * dX + dY * dY) > 800) {
            projectiles.splice(i, 1);
            continue;
          }

          let hit = false;
          for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (pr.z !== (e.z || 0)) continue;
            const eDx = pr.x - e.x;
            const eDy = pr.y - e.y;
            const eDist = Math.sqrt(eDx * eDx + eDy * eDy);

            if (eDist < pr.radius + e.radius) {
              const finalDmg = pr.damage * (hyperchargeTimeRef.current > 0 ? 2.0 : 1.0);
              e.hp -= finalDmg;
              e.flashDuration = 90;
              hit = true;

              spawnParticles(pr.x, pr.y, '#bae6fd', 4, 'ice');

              e.slowDuration = 1.5;
              e.slowMultiplier = 0.5;

              e.x += pr.vx * 4;
              e.y += pr.vy * 4;

              spawnDamageText(e.x, e.y - e.radius, Math.round(finalDmg).toString(), '#e0f2fe');
              playHitSound();

              if (e.hp <= 0) {
                defeatEnemy(e, j);
              }
              break;
            }
          }

          if (hit) {
            projectiles.splice(i, 1);
          }
        }

        else if (pr.type === 'spore') {
          pr.x += pr.vx * pr.speed;
          pr.y += pr.vy * pr.speed;

          const dX = pr.x - p.x;
          const dY = pr.y - p.y;
          if (Math.sqrt(dX * dX + dY * dY) > 800) {
            projectiles.splice(i, 1);
            continue;
          }

          let hit = false;
          for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (pr.z !== (e.z || 0)) continue;
            const eDx = pr.x - e.x;
            const eDy = pr.y - e.y;
            const eDist = Math.sqrt(eDx * eDx + eDy * eDy);

            if (eDist < pr.radius + e.radius) {
              const finalDmg = pr.damage * (hyperchargeTimeRef.current > 0 ? 2.0 : 1.0);
              e.hp -= finalDmg;
              e.flashDuration = 90;
              hit = true;

              spawnParticles(pr.x, pr.y, '#bef264', 3, 'poison');

              e.slowDuration = 1.0;
              e.slowMultiplier = 0.6;

              spawnDamageText(e.x, e.y - e.radius, Math.round(finalDmg).toString(), '#d9f99d');
              playHitSound();

              if (e.hp <= 0) {
                defeatEnemy(e, j);
              }
              break;
            }
          }

          if (hit) {
            projectiles.splice(i, 1);
          }
        }
      }

      // 10. Pull Gems to Player with Magnetic Force
      const gems = xpGemsRef.current;
      for (let i = gems.length - 1; i >= 0; i--) {
        const gem = gems[i];
        const dx = p.x - gem.x;
        const dy = p.y - gem.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Turn magnet target activated
        if (dist <= p.magnetRadius) {
          gem.isAttracted = true;
        }

        if (gem.isAttracted) {
          // Accelerating speed towards player
          const pullSpeed = Math.max(4.0, (p.magnetRadius - dist) * 0.15 + 3.0);
          gem.x += (dx / dist) * pullSpeed;
          gem.y += (dy / dist) * pullSpeed;
        }

        // Pickup collection boundary
        if (dist < p.radius + gem.radius) {
          // Collected!
          p.xp += gem.xpValue;
          playXpSound();
          gems.splice(i, 1);

          // Level up transition check
          if (p.xp >= p.xpNextLevel) {
            p.xp -= p.xpNextLevel;
            p.level += 1;
            p.xpNextLevel = Math.round(p.xpNextLevel * 1.4) + 6; // exponential level curve
            
            triggerLevelUp();
          }
        }
      }

      // Screen shake decay 
      if (screenShakeRef.current > 0) {
        screenShakeRef.current -= dt * 10.0;
      }
      if (landingSquashRef.current > 0) {
        landingSquashRef.current -= dt * 4.0; // quick decay over ~0.12 seconds
        if (landingSquashRef.current < 0) landingSquashRef.current = 0;
      }
    };

    // Helper to spawn dynamic Shrines/Santuarios
    const spawnRandomShrine = () => {
      const p = playerRef.current;
      const types: Array<'shockwave' | 'gems' | 'hypercharge' | 'healing' | 'shuffle_altar'> = ['shockwave', 'gems', 'hypercharge', 'healing', 'shuffle_altar'];
      const chosenType = types[Math.floor(Math.random() * types.length)];
      
      let label = 'Onda de Choque';
      let emoji = '💥';
      let color = '#22d3ee'; // cyan

      if (chosenType === 'gems') {
        label = 'Lluvia de Gemas';
        emoji = '🌟';
        color = '#ec4899'; // pink
      } else if (chosenType === 'hypercharge') {
        label = 'Modo Sobrecarga';
        emoji = '🔋';
        color = '#eab308'; // yellow
      } else if (chosenType === 'healing') {
        label = 'Santuario de Curación';
        emoji = '❤️';
        color = '#22c55e'; // vibrant curation emerald green
      } else if (chosenType === 'shuffle_altar') {
        label = 'Altar de Rebarajado';
        emoji = '🔮';
        color = '#a855f7'; // purple
      }

      // Spawn at a moderate distance from the player
      const angle = Math.random() * Math.PI * 2;
      const dist = 320 + Math.random() * 450;
      let sx = p.x + Math.cos(angle) * dist;
      let sy = p.y + Math.sin(angle) * dist;

      // Keep inside map bounds
      // Map is infinite, so no strict clamp is required, but we can keep it reasonable
      sx = Math.max(120, sx);
      sy = Math.max(120, sy);

      const randRadius = Math.round(52 + Math.random() * 88);
      const maxCharge = 1.3 + (randRadius / 90) * 1.6;

      shrinesRef.current.push({
        id: `shrine-${Date.now()}-${Math.random()}`,
        x: sx,
        y: sy,
        radius: randRadius, // Capture boundary radius
        charge: 0,
        maxCharge, // more radius = slower capture
        activated: false,
        type: chosenType,
        color,
        emoji,
        label,
      });
    };

    // Helper to spawn a temporary God Altar post
    const spawnGodAltar = () => {
      const p = playerRef.current;
      const angle = Math.random() * Math.PI * 2;
      const dist = 320 + Math.random() * 200;
      const sx = p.x + Math.cos(angle) * dist;
      const sy = p.y + Math.sin(angle) * dist;

      const sprId = `shrine-altar-${Date.now()}-${Math.random()}`;
      
      shrinesRef.current.push({
        id: sprId,
        x: sx,
        y: sy,
        radius: 68,
        charge: 0,
        maxCharge: 2.2, // seconds required standing
        activated: false,
        type: 'god_altar',
        color: '#f59e0b', // amber yellow
        emoji: '⛩️',
        label: 'Altar de los Dioses',
        remainingDuration: 40.0, // stays active for 40 seconds before disappearing
      });

      spawnDamageText(sx, sy - 35, '⛩️ ALTAR DE LOS DIOSES APARECIDO!', '#f59e0b');
    };

    // Helper to resolve captured Shrines
    const triggerShrineActivation = (sh: PowerShrine) => {
      const p = playerRef.current;
      screenShakeRef.current = 20.0; // Mega camera shake
      playThunderSound(); // explosive crash

      // Floating title payout
      spawnDamageText(sh.x, sh.y - 45, `${sh.label.toUpperCase()} COMPLETO!`, sh.color);

      if (sh.type === 'shockwave') {
        // Trigger visual shockwave ring
        visualShockwavesRef.current.push({
          id: `wave-${Date.now()}-${Math.random()}`,
          x: sh.x,
          y: sh.y,
          radius: 20,
          maxRadius: 420,
          life: 0.6,
          maxLife: 0.6,
          color: sh.color,
        });

        // Obliterate enemies in area
        const blastRadius = 420;
        const damage = 350 * p.damageMultiplier * (hyperchargeTimeRef.current > 0 ? 2.0 : 1.0);
        const enemies = enemiesRef.current;

        for (let j = enemies.length - 1; j >= 0; j--) {
          const e = enemies[j];
          const dx = e.x - sh.x;
          const dy = e.y - sh.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist <= blastRadius) {
            e.hp -= damage;
            e.flashDuration = 250;
            
            // PUSH enemies away with massive force!
            if (dist > 1) {
              const pushFactor = 45;
              const px = (e.x - sh.x) / dist;
              const py = (e.y - sh.y) / dist;
              e.x += px * pushFactor;
              e.y += py * pushFactor;
            }

            spawnDamageText(e.x, e.y - e.radius, `💥 ${Math.round(damage)}`, '#22d3ee');

            if (e.hp <= 0) {
              defeatEnemy(e, j);
            }
          }
        }
      }

      else if (sh.type === 'gems') {
        // Spark crystal cluster around the shrine (luxury multiplier points)
        const gemCount = 12;
        for (let j = 0; j < gemCount; j++) {
          const a = (j * Math.PI * 2) / gemCount;
          const gx = sh.x + Math.cos(a) * (30 + Math.random() * 60);
          const gy = sh.y + Math.sin(a) * (30 + Math.random() * 60);
          
          const diceVal = Math.random();
          let gemEmoji = '🔵';
          let xpValue = 2;

          if (diceVal > 0.8) {
            gemEmoji = '🔴';
            xpValue = 4;
          } else if (diceVal > 0.45) {
            gemEmoji = '🔵';
            xpValue = 2;
          } else {
            gemEmoji = '🟢';
            xpValue = 1;
          }

          xpGemsRef.current.push({
            id: `gem-shrine-${Date.now()}-${Math.random()}-${j}`,
            x: gx,
            y: gy,
            radius: 6,
            emoji: gemEmoji,
            xpValue,
            isAttracted: false,
          });
        }
      }

      else if (sh.type === 'hypercharge') {
        // Activate double-damage mode!
        hyperchargeTimeRef.current = 10.0; // 10 seconds of raw hyper speed/power
        p.speed += 1.5; // temporary super speed
        spawnDamageText(p.x, p.y - 25, '🔋 SOBRECARGA ACTIVA: CODIGO ULTRA DAÑO!', '#eab308');
      }

      else if (sh.type === 'healing') {
        // Restore player HP! Heal 50% of maxHp
        const healAmt = Math.round(p.maxHp * 0.50);
        p.hp = Math.min(p.maxHp, p.hp + healAmt);
        spawnDamageText(p.x, p.y - 25, `💚 ¡CURADO +${healAmt} HP!`, '#22c55e');
        
        // Spawn green healing particles
        for (let j = 0; j < 25; j++) {
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.random() * 50;
          spawnParticles(p.x + Math.cos(angle) * dist, p.y + Math.sin(angle) * dist, '#22c55e', 2, 'ice');
        }
      }

      else if (sh.type === 'god_altar') {
        // Open God Altar Skill Tree selection!
        const ownedWeapons: UpgradeAction[] = [];
        Object.entries(ownedCardCounts).forEach(([key, val]) => {
          if ((val || 0) > 0) {
            ownedWeapons.push(key as UpgradeAction);
          }
        });
        
        onOpenGodAltar(p.xp, p.level, ownedWeapons);
      }

      else if (sh.type === 'shuffle_altar') {
        // Open Shuffle Altar Modal!
        onOpenShuffleAltar();
      }
    };

    // Helper to render lightning lines
    const generateLightningSegments = (x1: number, y1: number, x2: number, y2: number, segmentsCount: number) => {
      const segments = [];
      let currX = x1;
      let currY = y1;
      const dx = x2 - x1;
      const dy = y2 - y1;
      
      for (let i = 1; i <= segmentsCount; i++) {
        const t = i / segmentsCount;
        let targetX = x1 + dx * t;
        let targetY = y1 + dy * t;
        
        if (i < segmentsCount) {
          // add random jagged factor for voltage simulation
          targetX += (Math.random() - 0.5) * 45;
        }
        
        segments.push({ x1: currX, y1: currY, x2: targetX, y2: targetY });
        currX = targetX;
        currY = targetY;
      }
      return segments;
    };

    // Actual visual bolts strike execution
    const executeLightningStrikeAt = (tx: number, ty: number, level: number) => {
      const p = playerRef.current;
      const enemies = enemiesRef.current;
      
      let baseDmg = [0, 100, 150, 220, 310, 450][level] || 150;
      if (purchasedSkills['rl_1']) {
        baseDmg *= 1.45;
      }
      const damage = baseDmg * p.damageMultiplier * (hyperchargeTimeRef.current > 0 ? 2.0 : 1.0);

      playThunderSound();
      screenShakeRef.current = 10.0; // Strong screen rumble

      // Spawn physical lightning lines drawing
      visualLightningsRef.current.push({
        id: `bolt-${Date.now()}-${Math.random()}`,
        sx: tx,
        sy: ty - 600, // strike from the heavens
        tx,
        ty,
        life: 0.25,
        maxLife: 0.25,
        segments: generateLightningSegments(tx, ty - 650, tx, ty, 6)
      });

      let hitAny = false;
      let hitEnemyId = '';
      let hitEnemyX = 0;
      let hitEnemyY = 0;

      // Find any enemy within a radius (or closest) to take damage
      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];
        if (e.hp <= 0) continue;
        const dx = e.x - tx;
        const dy = e.y - ty;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= e.radius + 20) {
          e.hp -= damage;
          e.flashDuration = 220;
          hitAny = true;
          hitEnemyId = e.id;
          hitEnemyX = e.x;
          hitEnemyY = e.y;
          
          // Apply some nice thunder knockback away from center of strike!
          if (dist > 1) {
            const pushX = (e.x - tx) / dist;
            const pushY = (e.y - ty) / dist;
            e.x += pushX * 24; // powerful blast pushback
            e.y += pushY * 24;
          }

          spawnDamageText(e.x, e.y - e.radius, `⚡ ${Math.round(damage)}`, '#facc15');

          if (e.hp <= 0) {
            defeatEnemy(e, j);
          }
          break; // Strike targets one primarily inside boundaries
        }
      }

      // rl_2: Rayo Bifurcado (spark to another extra rival close nearby)
      if (hitAny && purchasedSkills['rl_2']) {
        let closestOther: Enemy | null = null;
        let cDist = Infinity;
        enemies.forEach(other => {
          if (other.id !== hitEnemyId && other.hp > 0) {
            const odx = other.x - hitEnemyX;
            const ody = other.y - hitEnemyY;
            const odist = Math.sqrt(odx * odx + ody * ody);
            if (odist < cDist && odist < 350) {
              closestOther = other;
              cDist = odist;
            }
          }
        });

        if (closestOther) {
          const sparkDmg = damage * 0.75;
          const target = closestOther as Enemy;
          target.hp -= sparkDmg;
          target.flashDuration = 180;
          spawnDamageText(target.x, target.y - target.radius, `⚡ ${Math.round(sparkDmg)}`, '#facc15');

          // visual spark lightning bolt from hit enemy to closestOther
          visualLightningsRef.current.push({
            id: `spark-${Date.now()}-${Math.random()}`,
            sx: hitEnemyX,
            sy: hitEnemyY,
            tx: target.x,
            ty: target.y,
            life: 0.15,
            maxLife: 0.15,
            segments: generateLightningSegments(hitEnemyX, hitEnemyY, target.x, target.y, 4)
          });

          if (target.hp <= 0) {
            const idx = enemies.findIndex(enemy => enemy.id === target.id);
            if (idx !== -1) defeatEnemy(target, idx);
          }
        }
      }

      // Shock neighboring enemies (splash damage at Level 4+)
      if (level >= 4) {
        const splashDist = 75;
        enemies.forEach(e => {
          const dx = e.x - tx;
          const dy = e.y - ty;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d <= splashDist && d > 20) {
            e.hp -= damage * 0.5; // 50% splash
            e.flashDuration = 180;
            
            if (d > 1) {
              const pushX = (e.x - tx) / d;
              const pushY = (e.y - ty) / d;
              e.x += pushX * 15;
              e.y += pushY * 15;
            }

            spawnDamageText(e.x, e.y - e.radius, `${Math.round(damage * 0.5)}`, '#eab308');
            
            if (e.hp <= 0) {
              const idx = enemies.findIndex(enemy => enemy.id === e.id);
              if (idx !== -1) defeatEnemy(e, idx);
            }
          }
        });
      }
    };

    // Spawn an individual wave pack of enemies out of sight bounds
    const spawnEnemyPack = () => {
      const p = playerRef.current;
      const t = gameTimeRef.current;

      // Group spawning: 1 to 5 enemies depending on standard game minutes elapse
      const waveCount = 1 + Math.floor(t / 40);
      
      // Select appropriate enemy archetype based on survived game duration
      let emoji = '👾';
      let color = '#a855f7';
      let name = 'Invasor';
      let hp = 15;
      let speed = 1.6;
      let damage = 2.0;
      let xpValue = 1;
      let radius = 15;

      const dice = Math.random();

      if (t < 40) {
        // Wave 1: Slime 🟢 and Bats 🦇
        if (dice < 0.5) {
          emoji = '🟢'; color = '#22c55e'; name = 'Slime'; hp = 12; speed = 1.3; damage = 1.5; radius = 14;
        } else {
          emoji = '🦇'; color = '#64748b'; name = 'Murciélago'; hp = 10; speed = 1.45; damage = 1.2; radius = 12;
        }
      } else if (t < 100) {
        // Wave 2: Ghost 👻 and zombie 🧟
        if (dice < 0.4) {
          emoji = '👻'; color = '#cbd5e1'; name = 'Espectro'; hp = 24; speed = 1.35; damage = 2.5; radius = 18;
        } else {
          emoji = '🧟'; color = '#84cc16'; name = 'Zombi'; hp = 32; speed = 1.0; damage = 3.5; radius = 19;
        }
        xpValue = 2;
      } else if (t < 170) {
        // Wave 3: Vampires 🧛 and Demons 😈
        if (dice < 0.4) {
          emoji = '🧛'; color = '#ec4899'; name = 'Vampiro'; hp = 65; speed = 1.55; damage = 4.5; radius = 24;
        } else {
          emoji = '👿'; color = '#ef4444'; name = 'Demonio'; hp = 55; speed = 1.35; damage = 5.0; radius = 22;
        }
        xpValue = 3;
      } else {
        // Wave 4: Dragon 🐲 and Skull Elite 💀
        if (dice < 0.45) {
          emoji = '🐲'; color = '#0284c7'; name = 'Dragón'; hp = 210; speed = 1.75; damage = 9.0; radius = 32;
        } else {
          emoji = '💀'; color = '#f8fafc'; name = 'Cráneo Gigante'; hp = 130; speed = 1.45; damage = 7.0; radius = 28;
        }
        xpValue = 5;
      }

      for (let i = 0; i < waveCount; i++) {
        // Spawn angle around the player
        const angle = Math.random() * Math.PI * 2;
        // View size padding (offset coordinates so they enter viewport from offsite boundary)
        const spawnDistance = 450 + Math.random() * 150;
        const eX = p.x + Math.cos(angle) * spawnDistance;
        const eY = p.y + Math.sin(angle) * spawnDistance;

        // Skip spawning outside safe boundaries of world map
        if (eX < 0 || eX > MAP_SIZE || eY < 0 || eY > MAP_SIZE) continue;

        const isElite = Math.random() < (0.05 + Math.min(0.15, t / 400));
        const finalHp = Math.round(hp * (isElite ? 2.5 : 1.0));
        const finalRadius = Math.round(radius * (isElite ? 1.5 : 1.0));

        const flies = emoji === '🦇' || emoji === '👻' || emoji === '🐲' || emoji === '🧛';

        enemiesRef.current.push({
          id: `enemy-${Date.now()}-${Math.random()}`,
          x: eX,
          y: eY,
          radius: finalRadius,
          emoji: isElite ? '👹' : emoji,
          color: isElite ? '#ea580c' : color,
          hp: finalHp,
          maxHp: finalHp,
          speed: speed * (isElite ? 1.15 : 1.0),
          damage: damage * (isElite ? 1.8 : 1.0),
          xpValue: xpValue * (isElite ? 3 : 1),
          isElite,
          name: isElite ? `Élite ${name}` : name,
          flashDuration: 0,
          volar: flies,
        });
      }
    };

    // Actions when an individual enemy dies
    const defeatEnemy = (e: Enemy, index: number) => {
      const p = playerRef.current;
      p.kills += 1;

      // Select XP gems emoji type depending on reward value
      let gemEmoji = '🟢'; // Tiny XP gem
      if (e.xpValue >= 2) gemEmoji = '🔵'; // Medium
      if (e.xpValue >= 4) gemEmoji = '🔴'; // Super Gold/Demon XP
      if (e.isElite) gemEmoji = '💎'; // Boss elite gem

      // Spawn Gems
      xpGemsRef.current.push({
        id: `gem-${Date.now()}-${Math.random()}`,
        x: e.x,
        y: e.y,
        radius: 6,
        emoji: gemEmoji,
        xpValue: e.xpValue,
        isAttracted: false,
      });

      // Erase defeated enemy
      enemiesRef.current.splice(index, 1);
    };

    // Trigger Floating Text
    const spawnDamageText = (x: number, y: number, text: string, color: string) => {
      damageTextsRef.current.push({
        id: `dmg-${Date.now()}-${Math.random()}`,
        x,
        y: y,
        text,
        color,
        alpha: 1.0,
        life: 0.82,
      });
    };

    // Calculate options upon Level-Up and trigger UI callback pause
    const triggerLevelUp = () => {
      playLevelUpSound();
      const p = playerRef.current;

      // Heal 10% of maximum HP on every level up!
      const healAmt = Math.round(p.maxHp * 0.10);
      p.hp = Math.min(p.maxHp, p.hp + healAmt);
      spawnDamageText(p.x, p.y - 18, `+${healAmt} HP (BOND NIVEL)`, '#10b981');

      const candidates: UpgradeOption[] = [];

      // Assemble candidates: weapons & stats from UPGRADE_POOL
      const currentUpgrades = { ...p.upgrades };
      UPGRADE_POOL.forEach(item => {
        const lvl = currentUpgrades[item.id as UpgradeAction] || 0;
        if (lvl < item.maxLevel) {
          candidates.push({
            ...item,
            level: lvl,
          });
        }
      });

      // Assemble candidates: passive items from RELIC_POOL
      const currentRelics = { ...p.relics };
      RELIC_POOL.forEach(item => {
        const lvl = currentRelics[item.id as RelicId] || 0;
        if (lvl < item.maxLevel) {
          candidates.push({
            ...item,
            level: lvl,
          });
        }
      });

      // If all candidates are empty, fallback to basic heal/stat options to avoid softlock
      if (candidates.length === 0) {
        UPGRADE_POOL.forEach(item => {
          if (item.type === 'stat') {
            candidates.push({
              ...item,
              level: p.upgrades[item.id as UpgradeAction] || 0,
            });
          }
        });
      }

      // Shuffle first
      const shuffled = candidates.sort(() => 0.5 - Math.random());
      const selectedOptions = shuffled.slice(0, 3);

      // Trigger pause & call up parent React state
      setGameState('LEVEL_UP');
      onLevelUp(selectedOptions);
    };

    // Shoot standard direct bullet nearest target
    const fireAutomatedProjectiles = () => {
      const p = playerRef.current;
      const fireLvl = p.upgrades.fuego_rapido;
      if (fireLvl === 0) return;

      const enemies = enemiesRef.current;
      if (enemies.length === 0) return;

      // Find closest enemy
      let closest: Enemy | null = null;
      let minDist = 99999;
      enemies.forEach(e => {
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minDist) {
          minDist = dist;
          closest = e;
        }
      });

      if (!closest) return;

      playShootSound();

      // Fire settings based on level
      const dmg = [0, 25, 32, 40, 52, 70][fireLvl] * p.damageMultiplier;
      const count = [0, 1, 1, 2, 3, 4][fireLvl];
      const speed = [0, 6.0, 7.0, 8.5, 9.5, 11][fireLvl];

      const radX = (closest as Enemy).x - p.x;
      const radY = (closest as Enemy).y - p.y;
      const baseAngle = Math.atan2(radY, radX);

      // Fan out multi projectiles if count > 1
      for (let i = 0; i < count; i++) {
        const spreadAngle = baseAngle + (i - (count - 1) / 2) * 0.15;
        const vx = Math.cos(spreadAngle);
        const vy = Math.sin(spreadAngle);

        projectilesRef.current.push({
          id: `proj-fire-${Date.now()}-${Math.random()}`,
          x: p.x,
          y: p.y,
          vx,
          vy,
          radius: 6,
          speed,
          damage: dmg,
          color: '#f97316', // Orange glow bullet
          type: 'bullet',
        });
      }
    };

    // Legacy strikeLightning is removed in favor of executeLightningStrikeAt scheduler

    // Throw circular Boomerangs
    const fireBoomerangs = () => {
      const p = playerRef.current;
      const boomLvl = p.upgrades.boomerang;
      if (boomLvl === 0) return;

      // Direction vector helper
      const keys = keysPressedRef.current;
      let dx = 0;
      let dy = 0;
      if (keys['w'] || keys['arrowup']) dy -= 1;
      if (keys['s'] || keys['arrowdown']) dy += 1;
      if (keys['a'] || keys['arrowleft']) dx -= 1;
      if (keys['d'] || keys['arrowright']) dx += 1;

      if (dx === 0 && dy === 0) {
        dx = 1; dy = 0; // Default front direction
      } else {
        const l = Math.sqrt(dx*dx + dy*dy);
        dx /= l; dy /= l;
      }

      playShootSound();

      const dmg = [0, 35, 48, 62, 85, 120][boomLvl] * p.damageMultiplier;
      const count = [0, 1, 2, 2, 3, 4][boomLvl];
      const speed = 4.5;
      
      // Fan out launching boomerangs
      for (let i = 0; i < count; i++) {
        const relativeAngle = (i - (count - 1) / 2) * 0.35;
        const baseAngle = Math.atan2(dy, dx) + relativeAngle;
        const vx = Math.cos(baseAngle);
        const vy = Math.sin(baseAngle);

        projectilesRef.current.push({
          id: `boomerang-${Date.now()}-${Math.random()}-${i}`,
          x: p.x,
          y: p.y,
          vx,
          vy,
          radius: 12 + boomLvl * 2, // Grows larger
          speed,
          damage: dmg,
          color: '#22d3ee', // Cyan glowing disc
          type: 'boomerang',
          returning: false,
          maxDistance: 200 + boomLvl * 35,
          distanceTraveled: 0,
        });
      }
    };

    // Shoot ice needle glaciar projectile targeting dynamic enemies
    const fireIceProjectiles = () => {
      const p = playerRef.current;
      const iceLvl = p.upgrades.proyectiles_hielo;
      if (iceLvl === 0) return;

      const enemies = enemiesRef.current;
      if (enemies.length === 0) return;

      // Pick any active enemy on screen
      const target = enemies[Math.floor(Math.random() * enemies.length)];
      if (!target) return;

      playShootSound();

      const isHyper = hyperchargeTimeRef.current > 0;
      const dmg = [0, 20, 28, 38, 50, 68][iceLvl] * p.damageMultiplier * (isHyper ? 2.0 : 1.0);
      const count = [0, 1, 1, 2, 3, 4][iceLvl];
      const speed = [0, 6.5, 7.5, 8.5, 9.5, 11][iceLvl] * (isHyper ? 1.5 : 1.0);
      const radSize = (isHyper ? 14 : 7);

      const dx = target.x - p.x;
      const dy = target.y - p.y;
      const baseAngle = Math.atan2(dy, dx);

      for (let i = 0; i < count; i++) {
        const spreadAngle = baseAngle + (i - (count - 1) / 2) * 0.12;
        const vx = Math.cos(spreadAngle);
        const vy = Math.sin(spreadAngle);

        projectilesRef.current.push({
          id: `proj-ice-${Date.now()}-${Math.random()}`,
          x: p.x,
          y: p.y,
          vx,
          vy,
          radius: radSize,
          speed,
          damage: dmg,
          color: '#38bdf8', // Ice blue bullet
          type: 'ice',
        });
      }
    };

    // Spawn an epic boss sequence
    const spawnPoopBoss = () => {
      const p = playerRef.current;
      playThunderSound();
      screenShakeRef.current = 18.0;

      // Spawn at moderate distance
      const angle = Math.random() * Math.PI * 2;
      const dist = 550;
      const bX = p.x + Math.cos(angle) * dist;
      const bY = p.y + Math.sin(angle) * dist;

      const bossHp = 1000 + p.level * 450;

      enemiesRef.current.push({
        id: `boss-${Date.now()}-${Math.random()}`,
        x: bX,
        y: bY,
        radius: 55,
        emoji: '💩',
        color: '#78350f',
        hp: bossHp,
        maxHp: bossHp,
        speed: 1.15,
        damage: 16.5,
        xpValue: 45,
        isPoopBoss: true,
      });

      spawnDamageText(p.x, p.y - 75, '🚨 ¡JEFE CREADO! 💩', '#f43f5e');
    };

    // RENDER EVERYTHING
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const baseScale = 1.72; // Scale up the entire arena and icons by 72% for legibility

      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      const p = playerRef.current;

      // Center viewport offset based on player coordinate
      const camX = p.x - (width / baseScale) / 2;
      const camY = p.y - (height / baseScale) / 2;

      // Draw background space dark deck
      ctx.fillStyle = '#04040a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw grid aligned to scrolling cam position
      ctx.save();
      ctx.scale(baseScale, baseScale);
      if (screenShakeRef.current > 0) {
        const shakeX = (Math.random() - 0.5) * screenShakeRef.current;
        const shakeY = (Math.random() - 0.5) * screenShakeRef.current;
        ctx.translate(shakeX, shakeY);
      }

      ctx.strokeStyle = '#121625';
      ctx.lineWidth = 1;
      const gridSize = 80;
      
      const viewW = width / baseScale;
      const viewH = height / baseScale;
      
      const startX = Math.floor(camX / gridSize) * gridSize;
      const startY = Math.floor(camY / gridSize) * gridSize;

      for (let x = startX; x < startX + viewW + gridSize; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x - camX, 0);
        ctx.lineTo(x - camX, viewH);
        ctx.stroke();
      }

      for (let y = startY; y < startY + viewH + gridSize; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y - camY);
        ctx.lineTo(viewW, y - camY);
        ctx.stroke();
      }

      // --- DRAW 2.5D ELEVATED PLATFORMS ---
      ctx.save();
      const sortedPlatforms = [...PLATFORMS].sort((a, b) => a.z - b.z);

      sortedPlatforms.forEach(plat => {
        const pZ = plat.z;
        const wallHeight = pZ === 1 ? 16 : 14;

        // Cast gorgeous ambient drop shadow based on level height
        if (pZ === 1) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
          ctx.fillRect(plat.x - camX + 16, plat.y - camY + 16, plat.width, plat.height);
        } else if (pZ === 2) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
          ctx.fillRect(plat.x - camX + 26, plat.y - camY + 26, plat.width, plat.height);
        }

        // Draw 3D vertical extruded wall at the bottom edge (segmented/omitted at ramp zones)
        const wallGrad = ctx.createLinearGradient(plat.x - camX, plat.y - camY + plat.height, plat.x - camX, plat.y - camY + plat.height + wallHeight);
        if (pZ === 1) {
          wallGrad.addColorStop(0, '#0a0d16');
          wallGrad.addColorStop(1, '#1e1b4b');
        } else {
          const parentColor = getZColor(1, plat.x + plat.width / 2, plat.y + plat.height / 2);
          wallGrad.addColorStop(0, '#150a1a');
          wallGrad.addColorStop(1, parentColor);
        }

        drawSegmentedLine(ctx, plat.x, plat.y + plat.height, plat.x + plat.width, plat.y + plat.height, plat.z, camX, camY, (sx, sy, ex, ey) => {
          ctx.fillStyle = wallGrad;
          ctx.fillRect(sx, sy, ex - sx, wallHeight);
        });

        // Draw glowing accent foot rail at the bottom wall edge (segmented)
        drawSegmentedLine(ctx, plat.x, plat.y + plat.height, plat.x + plat.width, plat.y + plat.height, plat.z, camX, camY, (sx, sy, ex, ey) => {
          ctx.strokeStyle = plat.color;
          ctx.lineWidth = pZ === 1 ? 2.5 : 3.5;
          ctx.beginPath();
          ctx.moveTo(sx, sy + wallHeight);
          ctx.lineTo(ex, sy + wallHeight);
          ctx.stroke();
        });

        // Draw elevated floor deck (uniquely sector-hued with high-tech beveled corner clipping)
        ctx.save();
        const b = plat.bevelSize || 28;
        const px = plat.x - camX;
        const py = plat.y - camY;
        const pw = plat.width;
        const ph = plat.height;

        ctx.beginPath();
        ctx.moveTo(px + b, py);
        ctx.lineTo(px + pw - b, py);
        ctx.lineTo(px + pw, py + b);
        ctx.lineTo(px + pw, py + ph - b);
        ctx.lineTo(px + pw - b, py + ph);
        ctx.lineTo(px + b, py + ph);
        ctx.lineTo(px, py + ph - b);
        ctx.lineTo(px, py + b);
        ctx.closePath();
        ctx.clip();

        ctx.fillStyle = getDeckColor(pZ, plat.color);
        ctx.fill();

        // High-tech outline along the bevels inside the clip
        ctx.strokeStyle = `${plat.color}3f`;
        ctx.lineWidth = 2.0;
        ctx.stroke();

        // Highly stylized large background tech watermark inside floors
        ctx.save();
        if (pZ === 2) {
          ctx.fillStyle = `${plat.color}08`;
          ctx.font = '900 32px "JetBrains Mono", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('CORE NVL 3', plat.x + plat.width / 2 - camX, plat.y + plat.height / 2 - camY);
        } else if (pZ === 1) {
          ctx.fillStyle = `${plat.color}06`;
          ctx.font = '900 40px "JetBrains Mono", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('SECTOR NVL 2', plat.x + plat.width / 2 - camX, plat.y + plat.height / 2 - camY);
        }
        ctx.restore();

        // Inset border for level 3 CORE platforms to look extra high-tech!
        if (pZ === 2) {
          ctx.strokeStyle = `${plat.color}33`;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(plat.x - camX + 8, plat.y - camY + 8, plat.width - 16, plat.height - 16);
        }

        // Draw stylish floor grid pattern
        ctx.strokeStyle = `${plat.color}1e`; // subtle grid
        ctx.lineWidth = 1;
        const spacing = 50;
        for (let gx = plat.x; gx < plat.x + plat.width; gx += spacing) {
          ctx.beginPath();
          ctx.moveTo(gx - camX, plat.y - camY);
          ctx.lineTo(gx - camX, plat.y - camY + plat.height);
          ctx.stroke();
        }
        for (let gy = plat.y; gy < plat.y + plat.height; gy += spacing) {
          ctx.beginPath();
          ctx.moveTo(plat.x - camX, gy - camY);
          ctx.lineTo(plat.x - camX + plat.width, gy - camY);
          ctx.stroke();
        }

        ctx.restore(); // Restore clipboard clip but keep outer borders aligned

        // Glowing structural boundaries clipped at ramp entrances/exits for flawless layout integration
        ctx.strokeStyle = plat.color;
        ctx.lineWidth = pZ === 1 ? 2.5 : 3.5;

        // North Border (with clipping)
        drawSegmentedLine(ctx, plat.x, plat.y, plat.x + plat.width, plat.y, plat.z, camX, camY, (sx, sy, ex, ey) => {
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
        });
        // South Border (with clipping)
        drawSegmentedLine(ctx, plat.x, plat.y + plat.height, plat.x + plat.width, plat.y + plat.height, plat.z, camX, camY, (sx, sy, ex, ey) => {
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
        });
        // West Border (with clipping)
        drawSegmentedLine(ctx, plat.x, plat.y, plat.x, plat.y + plat.height, plat.z, camX, camY, (sx, sy, ex, ey) => {
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
        });
        // East Border (with clipping)
        drawSegmentedLine(ctx, plat.x + plat.width, plat.y, plat.x + plat.width, plat.y + plat.height, plat.z, camX, camY, (sx, sy, ex, ey) => {
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
        });

        // Sector identifier text
        ctx.fillStyle = plat.color;
        ctx.font = '900 11px "JetBrains Mono", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`⌁ ${plat.name.toUpperCase()}`, plat.x + 15 - camX, plat.y + 24 - camY);
      });
      ctx.restore();

      // --- DRAW RAMPS (STAIRS) ---
      ctx.save();
      RAMPS.forEach(ramp => {
        const rX = ramp.x - camX;
        const rY = ramp.y - camY;

        const startColor = getZColor(ramp.fromZ, ramp.x, ramp.y);
        const endColor = getZColor(ramp.toZ, ramp.x, ramp.y);

        let grad: CanvasGradient;
        let dir: 'left' | 'right' | 'up' | 'down' = 'right';

        if (ramp.id === 'ramp_center_east' || ramp.id === 'ramp_west_ent' || ramp.id === 'ramp_center_top_e') {
          dir = 'left';
        } else if (ramp.id === 'ramp_center_west' || ramp.id === 'ramp_east_ent' || ramp.id === 'ramp_center_top_w') {
          dir = 'right';
        } else if (ramp.id === 'ramp_center_north' || ramp.id === 'ramp_center_top_n' || ramp.id === 'ramp_east_top') {
          dir = 'down';
        } else if (ramp.id === 'ramp_center_south' || ramp.id === 'ramp_center_top_s' || ramp.id === 'ramp_west_top') {
          dir = 'up';
        }

        if (dir === 'right') {
          grad = ctx.createLinearGradient(rX, rY, rX + ramp.width, rY);
        } else if (dir === 'left') {
          grad = ctx.createLinearGradient(rX + ramp.width, rY, rX, rY);
        } else if (dir === 'down') {
          grad = ctx.createLinearGradient(rX, rY, rX, rY + ramp.height);
        } else {
          grad = ctx.createLinearGradient(rX, rY + ramp.height, rX, rY);
        }

        grad.addColorStop(0, startColor);
        grad.addColorStop(1, endColor);

        // Fill seamless gradient ramp
        ctx.fillStyle = grad;
        ctx.fillRect(rX, rY, ramp.width, ramp.height);

        // Retrieve the corresponding destination platform color
        const destPlatOfRamp = PLATFORMS.find(plat => plat.z === ramp.toZ && 
          ramp.x >= plat.x - 400 && ramp.x <= plat.x + plat.width + 400 && 
          ramp.y >= plat.y - 400 && ramp.y <= plat.y + plat.height + 400
        );
        const accentColor = destPlatOfRamp ? destPlatOfRamp.color : '#8b5cf6';

        // Draw clean extremely subtle step lines (so they don't stand out sharply)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1.0;
        if (ramp.width > ramp.height) {
          const stepsCount = Math.floor(ramp.width / 14);
          for (let s = 1; s < stepsCount; s++) {
            const stepX = rX + (s / stepsCount) * ramp.width;
            ctx.beginPath();
            ctx.moveTo(stepX, rY + 1);
            ctx.lineTo(stepX, rY + ramp.height - 1);
            ctx.stroke();
          }
        } else {
          const stepsCount = Math.floor(ramp.height / 14);
          for (let s = 1; s < stepsCount; s++) {
            const stepY = rY + (s / stepsCount) * ramp.height;
            ctx.beginPath();
            ctx.moveTo(rX + 1, stepY);
            ctx.lineTo(rX + ramp.width - 1, stepY);
            ctx.stroke();
          }
        }

        // Draw handrails on adjacent boundaries ONLY (no lines on entrance/exit to avoid dividing lines)
        ctx.strokeStyle = `${accentColor}44`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (ramp.width > ramp.height) {
          // Horizontal ramp (climbs left/right). Railings on top & bottom sides.
          ctx.moveTo(rX, rY);
          ctx.lineTo(rX + ramp.width, rY);
          ctx.moveTo(rX, rY + ramp.height);
          ctx.lineTo(rX + ramp.width, rY + ramp.height);
        } else {
          // Vertical ramp (climbs up/down). Railings on left & right sides.
          ctx.moveTo(rX, rY);
          ctx.lineTo(rX, rY + ramp.height);
          ctx.moveTo(rX + ramp.width, rY);
          ctx.lineTo(rX + ramp.width, rY + ramp.height);
        }
        ctx.stroke();

        // Draw subtle climb arrow level indicator text nestled elegantly inside
        ctx.fillStyle = `${accentColor}88`;
        ctx.font = '500 8px "JetBrains Mono", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`↑ L${ramp.toZ + 1}`, rX + ramp.width / 2, rY + ramp.height / 2);
      });
      ctx.restore();

      // --- DRAW GEOMETRIC CYBER OBSTACLES ---
      ctx.save();
      ALL_OBSTACLES.forEach(obs => {
        const oX = obs.x - camX;
        const oY = obs.y - camY;

        // Draw shadow depending on shape
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        if (obs.isSquare) {
          ctx.fillRect(oX - obs.radius + 4, oY - obs.radius + 4, obs.radius * 2, obs.radius * 2);
        } else {
          ctx.beginPath();
          ctx.arc(oX + 3, oY + 3, obs.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw actual obstacle
        ctx.save();
        if (obs.isSquare) {
          // Square Box / Hex Core / Crate
          const side = obs.radius * 2;
          // Metallic dark face
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(oX - obs.radius, oY - obs.radius, side, side);

          // Glowing laser warning boundary
          ctx.strokeStyle = obs.color;
          ctx.lineWidth = 2;
          ctx.strokeRect(oX - obs.radius, oY - obs.radius, side, side);

          // Technical Cross lines pattern
          ctx.strokeStyle = `${obs.color}bb`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(oX - obs.radius + 4, oY - obs.radius + 4);
          ctx.lineTo(oX + obs.radius - 4, oY + obs.radius - 4);
          ctx.moveTo(oX + obs.radius - 4, oY - obs.radius + 4);
          ctx.lineTo(oX - obs.radius + 4, oY + obs.radius - 4);
          ctx.stroke();

          // Small center light core
          ctx.fillStyle = obs.color;
          ctx.fillRect(oX - 3, oY - 3, 6, 6);
        } else {
          // Rounded Energy Pillar / Shield generator
          ctx.fillStyle = '#1e293b';
          ctx.strokeStyle = obs.color;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(oX, oY, obs.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Inner energy orb with sin pulsations
          const pulsate = 4 + Math.sin(gameTimeRef.current * 5) * 2;
          ctx.fillStyle = obs.color;
          ctx.shadowColor = obs.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(oX, oY, obs.radius / 2.5 + pulsate / 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;

          // Technical radial tick marks on the border
          ctx.strokeStyle = `${obs.color}aa`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(oX, oY, obs.radius - 4, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        // Technical overlay/label below obstacle (cleaner text)
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 8px "JetBrains Mono", sans-serif';
        ctx.textAlign = 'center';
        const levelTag = obs.z === -1 ? '∞' : `L${obs.z + 1}`;
        ctx.fillText(`${levelTag} ▪ ${obs.name.toUpperCase()}`, oX, oY + obs.radius + 12);
      });
      ctx.restore();

      // Draw safe map borders (disabled: map is infinite!)

      // --- DRAW POWER SHRINES (SANTUARIOS DE PODER) ---
      ctx.save();
      const currentShrines = shrinesRef.current;
      currentShrines.forEach(sh => {
        const dX = sh.x - camX;
        const dY = sh.y - camY;

        if (dX < -sh.radius * 2 || dX > width + sh.radius * 2 || dY < -sh.radius * 2 || dY > height + sh.radius * 2) return;

        // Activation floor area
        ctx.strokeStyle = sh.color;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(dX, dY, sh.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = `${sh.color}0b`; // Faint background floor fill
        ctx.beginPath();
        ctx.arc(dX, dY, sh.radius, 0, Math.PI * 2);
        ctx.fill();

        // Progressive solid line for capture charge
        if (sh.charge > 0) {
          ctx.strokeStyle = sh.color;
          ctx.lineWidth = 4.5;
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(dX, dY, sh.radius, -Math.PI / 2, -Math.PI / 2 + (sh.charge / sh.maxCharge) * Math.PI * 2);
          ctx.stroke();
        }

        // Monolith beautiful sci-fi pedestal base
        ctx.shadowColor = sh.color;
        ctx.shadowBlur = 12;

        // Concentric portal circle
        ctx.strokeStyle = sh.color;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(dX, dY, 24, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(dX, dY, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Inner core light
        ctx.font = '20px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sh.emoji, dX, dY);

        // Header floating title
        ctx.fillStyle = '#94a3b8';
        ctx.font = '900 11px "Space Grotesk", sans-serif';
        ctx.fillText(sh.label.toUpperCase(), dX, dY - 34);

        // Capture percentage helper text
        if (sh.charge > 0) {
          const capturePct = Math.round((sh.charge / sh.maxCharge) * 100);
          ctx.fillStyle = sh.color;
          ctx.font = 'bold 10px "JetBrains Mono", sans-serif';
          ctx.fillText(`${capturePct}%`, dX, dY + 34);
        }

        // Duration decay bar for temporary God Altars
        if (sh.type === 'god_altar' && sh.remainingDuration !== undefined) {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.5)';
          ctx.fillRect(dX - 25, dY - 44, 50, 3);
          ctx.fillStyle = '#f59e0b';
          const durPct = Math.max(0, sh.remainingDuration / 40.0);
          ctx.fillRect(dX - 25, dY - 44, 50 * durPct, 3);
        }
      });
      ctx.restore();

      // --- DRAW LIGHTNING PRE-STRIKE TARGET WARNING CIRCLES ---
      ctx.save();
      const activeWarnings = lightningWarningsRef.current;
      activeWarnings.forEach(w => {
        const dX = w.x - camX;
        const dY = w.y - camY;

        // Outer contract reticle
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(dX, dY, w.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Inner solid shrinking core
        const agePct = w.life / w.maxLife; // 1.0 down to 0
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(dX, dY, w.radius * agePct, 0, Math.PI * 2);
        ctx.stroke();

        // Central hazard pulsing aura
        ctx.fillStyle = 'rgba(239, 68, 68, 0.12)';
        ctx.beginPath();
        ctx.arc(dX, dY, w.radius, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // --- DRAW SHOCKWAVES EXPANSION ---
      ctx.save();
      const currentWaves = visualShockwavesRef.current;
      currentWaves.forEach(sw => {
        const dX = sw.x - camX;
        const dY = sw.y - camY;

        const ageFactor = sw.life / sw.maxLife; // 1.0 down to 0
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 5 * ageFactor;
        ctx.shadowColor = sw.color;
        ctx.shadowBlur = 24 * ageFactor;

        ctx.beginPath();
        ctx.arc(dX, dY, sw.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = `rgba(34, 211, 238, ${0.15 * ageFactor})`;
        ctx.beginPath();
        ctx.arc(dX, dY, sw.radius, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // --- DRAW TRANSIENT PARTICLES ---
      ctx.save();
      const ptList = particlesRef.current;
      ptList.forEach(pt => {
        const dX = pt.x - camX;
        const dY = pt.y - camY;

        if (dX < -20 || dX > width + 20 || dY < -20 || dY > height + 20) return;

        const ageFactor = pt.life / pt.maxLife; // 1 down to 0
        ctx.fillStyle = pt.color;
        
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = 10 * ageFactor;
        ctx.globalAlpha = Math.max(0, ageFactor);
        
        ctx.beginPath();
        ctx.arc(dX, dY, pt.size * ageFactor, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // Draw XP Gems
      const gems = xpGemsRef.current;
      gems.forEach(gem => {
        // Draw glow aura first
        const devX = gem.x - camX;
        const devY = gem.y - camY;

        // Skip rendering off screen components to boost FPS
        if (devX < -20 || devX > width + 20 || devY < -20 || devY > height + 20) return;

        // Shiny radial aura glow
        const radialGradient = ctx.createRadialGradient(devX, devY, 1, devX, devY, 12);
        radialGradient.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
        radialGradient.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = radialGradient;
        ctx.beginPath();
        ctx.arc(devX, devY, 12, 0, Math.PI * 2);
        ctx.fill();

        // Render emoji
        ctx.font = '14px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(gem.emoji, devX, devY);
      });

      // Draw Projectiles
      const projectiles = projectilesRef.current;
      projectiles.forEach(pr => {
        const dX = pr.x - camX;
        const dY = pr.y - camY;

        if (dX < -80 || dX > width + 80 || dY < -80 || dY > height + 80) return;

        if (pr.type === 'bullet') {
          // Glowing electric/plasma pulse
          const grad = ctx.createRadialGradient(dX, dY, 1, dX, dY, pr.radius * 2);
          grad.addColorStop(0, pr.color || '#38bdf8');
          grad.addColorStop(0.4, pr.color || '#0284c7');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(dX, dY, pr.radius * 2, 0, Math.PI * 2);
          ctx.fill();

          // Core
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(dX, dY, pr.radius, 0, Math.PI * 2);
          ctx.fill();
        } 
        
        else if (pr.type === 'boomerang') {
          // Rotating buzz blades
          ctx.save();
          ctx.translate(dX, dY);
          ctx.rotate(gameTimeRef.current * 14.0);

          // Draw visual cross saw
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = 'rgba(34, 211, 238, 0.15)';
          ctx.fill();

          // Spikes
          ctx.fillStyle = '#ffffff';
          for (let s = 0; s < 4; s++) {
            ctx.rotate(Math.PI / 2);
            ctx.beginPath();
            ctx.moveTo(0, -pr.radius - 4);
            ctx.lineTo(4, -pr.radius + 2);
            ctx.lineTo(-4, -pr.radius + 2);
            ctx.fill();
          }

          ctx.restore();
        }

        else if (pr.type === 'ice') {
          ctx.save();
          ctx.translate(dX, dY);
          ctx.rotate(Math.atan2(pr.vy || 0, pr.vx || 1));
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.moveTo(pr.radius * 2, 0);
          ctx.lineTo(-pr.radius, pr.radius);
          ctx.lineTo(-pr.radius, -pr.radius);
          ctx.closePath();
          ctx.fill();
          
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }

        else if (pr.type === 'micro_singularidad_projectile' || pr.type === 'black_hole_projectile') {
          ctx.save();
          ctx.translate(dX, dY);
          ctx.rotate(-gameTimeRef.current * 12.0);
          
          // Outer spiral orbits
          ctx.strokeStyle = pr.color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, pr.radius + 4, 0, Math.PI * 2);
          ctx.stroke();
          
          // Core
          ctx.fillStyle = pr.color;
          ctx.beginPath();
          ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
          ctx.fill();
          
          // White hot inner core
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, pr.radius / 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        else if (pr.type === 'black_hole_vortex') {
          ctx.save();
          ctx.translate(dX, dY);
          
          const maxDur = pr.life || 3.0;
          // Fade out based on remaining life
          const opacity = Math.min(1.0, maxDur * 1.5);
          
          // Inner core singularity
          const pulseR = 12 + Math.abs(Math.sin(gameTimeRef.current * 8)) * 6;
          
          // Main gravity suction field drawing
          const grad = ctx.createRadialGradient(0, 0, pulseR, 0, 0, pr.radius);
          grad.addColorStop(0, '#090514'); // Very dark center
          grad.addColorStop(0.15, 'rgba(126, 34, 206, 0.4)'); // Deep purple pull
          grad.addColorStop(0.5, 'rgba(192, 132, 252, 0.15)'); // Light purple edge
          grad.addColorStop(1.0, 'rgba(0,0,0,0)'); // Transparent outside
          
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
          ctx.fill();
          
          // Spiral drawing details
          ctx.rotate(gameTimeRef.current * 6.5);
          ctx.strokeStyle = pr.color;
          ctx.lineWidth = 1.5;
          ctx.globalAlpha = 0.35 * opacity;
          
          ctx.beginPath();
          for (let theta = 0; theta < Math.PI * 4; theta += 0.1) {
            const r = (theta / (Math.PI * 4)) * pr.radius;
            const sx = Math.cos(theta) * r;
            const sy = Math.sin(theta) * r;
            if (theta === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
          
          // Core black center drawing
          ctx.globalAlpha = 1.0 * opacity;
          ctx.fillStyle = '#030008';
          ctx.beginPath();
          ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
          ctx.fill();
          
          // Core bright boundary ring
          ctx.strokeStyle = pr.color;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
          ctx.stroke();
          
          ctx.restore();
        }

        else if (pr.type === 'area_bomb') {
          ctx.save();
          ctx.translate(dX, dY);
          ctx.rotate(gameTimeRef.current * 8.0);
          
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
          ctx.stroke();
          
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.arc(0, 0, pr.radius - 2, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(0, 0, (pr.radius / 2) * (1 + Math.sin(gameTimeRef.current * 16) * 0.2), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        else if (pr.type === 'poison') {
          ctx.save();
          ctx.translate(dX, dY);
          ctx.rotate(gameTimeRef.current * 5.0);
          
          ctx.fillStyle = '#a3e635';
          ctx.beginPath();
          ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.strokeStyle = '#84cc16';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();
        }

        else if (pr.type === 'puddle') {
          ctx.save();
          ctx.strokeStyle = 'rgba(132, 204, 22, 0.25)';
          ctx.lineWidth = 2.0;
          ctx.fillStyle = 'rgba(163, 230, 53, 0.12)';
          ctx.beginPath();
          ctx.arc(dX, dY, pr.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          
          ctx.fillStyle = 'rgba(132, 204, 22, 0.2)';
          for (let b = 0; b < 3; b++) {
            const bx = dX + Math.sin(gameTimeRef.current * 2 + b * 2) * (pr.radius * 0.4);
            const by = dY + Math.cos(gameTimeRef.current * 1.5 - b * 3) * (pr.radius * 0.4);
            const bubbleRadius = 5 + Math.sin(gameTimeRef.current * 4 + b) * 2;
            ctx.beginPath();
            ctx.arc(bx, by, Math.max(2, bubbleRadius), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        else if (pr.type === 'ice_shard') {
          ctx.save();
          ctx.translate(dX, dY);
          ctx.rotate(Math.atan2(pr.vy || 0, pr.vx || 1));
          ctx.fillStyle = '#bae6fd';
          ctx.beginPath();
          ctx.moveTo(pr.radius * 2, 0);
          ctx.lineTo(-pr.radius, pr.radius);
          ctx.lineTo(-pr.radius, -pr.radius);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        else if (pr.type === 'spore') {
          ctx.save();
          ctx.translate(dX, dY);
          ctx.fillStyle = '#bef264';
          ctx.beginPath();
          ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        else if (pr.type === 'fission_bomb') {
          ctx.save();
          ctx.translate(dX, dY);
          ctx.rotate(gameTimeRef.current * 10.0);
          
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
          ctx.stroke();
          
          ctx.fillStyle = '#fda4af';
          ctx.beginPath();
          ctx.arc(0, 0, pr.radius - 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      // Calculate depth scaling factor based on the player's 3D z layer platform elevation
      const pZ = p.z || 0;
      const pScale = 1.0 + pZ * 0.25; // Z=0 -> 1.0 (ground), Z=1 -> 1.25 (Level 2), Z=2 -> 1.50 (Level 3 core)

      // Draw Garlic shield protection aura on player (Only if garlic card is active in deck effects!)
      const activeGarlicCard = deckRef.current.activeEffects.find(ae => ae.card.actionId === 'garlic_shield');
      const garlicLvl = activeGarlicCard ? activeGarlicCard.card.level : 0;
      if (garlicLvl > 0) {
        const radius = (50 + garlicLvl * 18) * pScale;
        const pX = p.x - camX;
        const pY = p.y - camY;

        ctx.save();
        ctx.translate(pX, pY);
        ctx.rotate(gameTimeRef.current * 0.85);

        // Draw ring boundary
        ctx.strokeStyle = [
          'rgba(52, 211, 153, 0.15)',
          'rgba(52, 211, 153, 0.22)',
          'rgba(52, 211, 153, 0.32)',
          'rgba(52, 211, 153, 0.40)',
          'rgba(16, 185, 129, 0.50)',
          'rgba(234, 179, 8, 0.65)' // Golden shield at level 5!
        ][garlicLvl];
        
        ctx.lineWidth = garlicLvl >= 5 ? 4.5 : 2.0;
        
        // Multi layered rings
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = garlicLvl >= 5 ? 'rgba(234, 179, 8, 0.05)' : 'rgba(52, 211, 153, 0.03)';
        ctx.fill();

        // Draw rotating runic particles on ring surface
        ctx.fillStyle = garlicLvl >= 5 ? '#facc15' : '#34d399';
        const particleCount = 2 + garlicLvl;
        for (let j = 0; j < particleCount; j++) {
          const spinA = (j * Math.PI * 2) / particleCount;
          const sx = Math.cos(spinA) * radius;
          const sy = Math.sin(spinA) * radius;
          ctx.beginPath();
          ctx.arc(sx, sy, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      // Draw Repulsion Shield aura on player (Only if escudo_repulsivo card is active in deck effects!)
      const activeRepulsionCard = deckRef.current.activeEffects.find(ae => ae.card.actionId === 'escudo_repulsivo');
      const repulsionLvl = activeRepulsionCard ? activeRepulsionCard.card.level : 0;
      if (repulsionLvl > 0) {
        const maxRadius = 125 * pScale; // Matching physical push distance and scaling beautifully
        const pX = p.x - camX;
        const pY = p.y - camY;

        ctx.save();
        ctx.translate(pX, pY);

        // Glowing forcefield setup
        ctx.shadowColor = '#06b6d4';
        ctx.shadowBlur = 12;

        // Draw outer boundary dotted circle
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
        ctx.lineWidth = 2.0;
        ctx.setLineDash([4, 4]); // futuristic dotted border
        ctx.beginPath();
        ctx.arc(0, 0, maxRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]); // clear dash pattern

        // Render expanding waves pulsing from player center to outer ring
        const t = gameTimeRef.current * 1.5; // expansion velocity
        const waveCount = 3;
        for (let w = 0; w < waveCount; w++) {
          const progress = ((t + w / waveCount) % 1.0); // wrap progress (0-1)
          const currentRad = progress * maxRadius;
          const alpha = (1.0 - progress) * 0.55; // fade-out on boundary collision

          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, currentRad, 0, Math.PI * 2);
          ctx.stroke();

          // Wave field glow fill
          ctx.fillStyle = `rgba(34, 211, 238, ${alpha * 0.12})`;
          ctx.fill();
        }

        ctx.restore();
      }

      // Draw Adrenalina aura
      const activeAdrenalina = deckRef.current.activeEffects.find(ae => ae.card.actionId === 'adrenalina');
      if (activeAdrenalina) {
        const pX = p.x - camX;
        const pY = p.y - camY;
        ctx.save();
        ctx.translate(pX, pY);
        ctx.rotate(gameTimeRef.current * 2.0);
        
        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 12]);
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 1.8 * pScale, 0, Math.PI * 2);
        ctx.stroke();
        
        // Chevron indicators pulsing out
        const pCount = 3;
        for (let i = 0; i < pCount; i++) {
          const shift = ((gameTimeRef.current * 1.2 + i / pCount) % 1.0);
          const rad = p.radius * (1.1 + shift * 0.9) * pScale;
          ctx.strokeStyle = `rgba(236, 72, 153, ${1.0 - shift})`;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.arc(0, 0, rad, -0.2, 0.17);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, rad, Math.PI - 0.17, Math.PI + 0.17);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw Sobrecarga de Batería aura
      const activeSobrecarga = deckRef.current.activeEffects.find(ae => ae.card.actionId === 'sobrecarga_bateria');
      if (activeSobrecarga) {
        const pX = p.x - camX;
        const pY = p.y - camY;
        ctx.save();
        ctx.translate(pX, pY);
        ctx.rotate(-gameTimeRef.current * 1.5);
        
        // Draw green circuit halo
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.65)';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 2.1 * pScale, 0, Math.PI * 2);
        ctx.stroke();
        
        // Inner spinning tech dots
        ctx.fillStyle = '#10b981';
        for (let i = 0; i < 4; i++) {
          const angle = (i * Math.PI) / 2;
          ctx.beginPath();
          ctx.arc(Math.cos(angle) * p.radius * 2.1 * pScale, Math.sin(angle) * p.radius * 2.1 * pScale, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Draw Catalizador de Toxinas bubbling halo
      const activeCatalizador = deckRef.current.activeEffects.find(ae => ae.card.actionId === 'catalizador_toxinas');
      if (activeCatalizador) {
        const pX = p.x - camX;
        const pY = p.y - camY;
        ctx.save();
        ctx.translate(pX, pY);
        ctx.rotate(gameTimeRef.current * 0.5);
        
        ctx.strokeStyle = '#a3e635';
        ctx.lineWidth = 1.0;
        ctx.setLineDash([2, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 1.6 * pScale, 0, Math.PI * 2);
        ctx.stroke();
        
        // Bubbles rising/rotating
        ctx.fillStyle = 'rgba(163, 230, 53, 0.7)';
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI * 2) / 6 + gameTimeRef.current * 1.1;
          const radiusShift = 10 * Math.sin(gameTimeRef.current * 5 + i) * pScale;
          ctx.beginPath();
          ctx.arc(Math.cos(angle) * (p.radius * 1.6 * pScale + radiusShift), Math.sin(angle) * (p.radius * 1.6 * pScale + radiusShift), 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Draw Festín del Más Allá spectral wisps
      const activeFestin = deckRef.current.activeEffects.find(ae => ae.card.actionId === 'festin_alla');
      if (activeFestin) {
        const pX = p.x - camX;
        const pY = p.y - camY;
        ctx.save();
        ctx.translate(pX, pY);
        
        ctx.fillStyle = 'rgba(168, 85, 247, 0.25)';
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 1.2;
        
        // Draw rotating spiritual symbols (little ghost particles)
        for (let i = 0; i < 4; i++) {
          const angle = (i * Math.PI * 2) / 4 + gameTimeRef.current * 1.2;
          const sx = Math.cos(angle) * (p.radius * 1.7 * pScale);
          const sy = Math.sin(angle) * (p.radius * 1.7 * pScale);
          
          ctx.beginPath();
          ctx.arc(sx, sy, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          
          // Tail
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - Math.cos(angle)*8 * pScale, sy - Math.sin(angle)*8 * pScale);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw Crio-Escudo hexagonal barrier
      const activeCrioEscudo = deckRef.current.activeEffects.find(ae => ae.card.actionId === 'crio_escudo');
      if (activeCrioEscudo) {
        const pX = p.x - camX;
        const pY = p.y - camY;
        ctx.save();
        ctx.translate(pX, pY);
        ctx.rotate(gameTimeRef.current * 0.35);
        
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
        ctx.lineWidth = 2.5;
        
        // Draw a solid elegant hexagon
        ctx.beginPath();
        const hexRadius = p.radius * 1.9 * pScale;
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3;
          const hX = Math.cos(angle) * hexRadius;
          const hY = Math.sin(angle) * hexRadius;
          if (i === 0) ctx.moveTo(hX, hY);
          else ctx.lineTo(hX, hY);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Draw ice snowflakes on vertices
        ctx.fillStyle = '#bae6fd';
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3;
          const hX = Math.cos(angle) * hexRadius;
          const hY = Math.sin(angle) * hexRadius;
          ctx.font = '10px serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('❄️', hX, hY);
        }
        ctx.restore();
      }

      // Draw Aura de Inducción electrical sparks
      const activeInduccion = deckRef.current.activeEffects.find(ae => ae.card.actionId === 'aura_induccion');
      if (activeInduccion) {
        const pX = p.x - camX;
        const pY = p.y - camY;
        ctx.save();
        ctx.translate(pX, pY);
        ctx.rotate(gameTimeRef.current * 2.5);
        
        // Draw spinning gold induction arcs
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 2.2, 0, Math.PI / 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 2.2, Math.PI, Math.PI * 1.5);
        ctx.stroke();
        
        // Random electric sparks snapping inwards
        if (Math.random() < 0.25) {
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          const startAngle = Math.random() * Math.PI * 2;
          const outerX = Math.cos(startAngle) * p.radius * 2.2;
          const outerY = Math.sin(startAngle) * p.radius * 2.2;
          ctx.moveTo(outerX, outerY);
          const midX = Math.cos(startAngle) * p.radius * 1.7 + (Math.random() - 0.5) * 10;
          const midY = Math.sin(startAngle) * p.radius * 1.7 + (Math.random() - 0.5) * 10;
          const endX = Math.cos(startAngle) * p.radius * 1.1;
          const endY = Math.sin(startAngle) * p.radius * 1.1;
          ctx.lineTo(midX, midY);
          ctx.lineTo(endX, endY);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw Tormenta de Granizo blizzard ring hovering
      const activeGranizo = deckRef.current.activeEffects.find(ae => ae.card.actionId === 'tormenta_granizo');
      if (activeGranizo) {
        const pX = p.x - camX;
        const pY = p.y - camY;
        ctx.save();
        ctx.translate(pX, pY);
        
        // Swirling light blue blizzard wind layer
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.25)';
        ctx.lineWidth = 15.0; // thick vapor trail
        ctx.beginPath();
        ctx.arc(0, 0, 100, 0, Math.PI * 2);
        ctx.stroke();
        
        // Drawing rotating ice chips
        ctx.fillStyle = '#bae6fd';
        const chipCount = 6;
        for (let i = 0; i < chipCount; i++) {
          const angle = (i * Math.PI * 2) / chipCount - gameTimeRef.current * 1.8;
          ctx.font = '10px serif';
          ctx.fillText('❄️', Math.cos(angle) * 100, Math.sin(angle) * 100);
        }
        ctx.restore();
      }

      // Draw Muro de Llamas flame trails active indicator
      const activeMuroLlamas = deckRef.current.activeEffects.find(ae => ae.card.actionId === 'muro_llamas');
      if (activeMuroLlamas) {
        const pX = p.x - camX;
        const pY = p.y - camY;
        ctx.save();
        ctx.translate(pX, pY);
        
        // Pulsate small fires at character feet
        ctx.font = '12px serif';
        ctx.fillText('🔥', -14, p.radius + 2);
        ctx.fillText('🔥', 14, p.radius + 2);
        ctx.restore();
      }

      // Draw Enemies
      const enemies = enemiesRef.current;
      enemies.forEach(e => {
        const dX = e.x - camX;
        const dY = e.y - camY;

        if (dX < -50 || dX > width + 50 || dY < -50 || dY > height + 50) return;

        const eZ = e.z || 0;
        const eScale = 1.0 + eZ * 0.25; // Z=0 -> 1.0 (ground), Z=1 -> 1.25, Z=2 -> 1.50
        const currentRadius = e.radius * eScale;

        ctx.save();
        ctx.translate(dX, dY);

        // Custom elite aura glow
        if (e.isElite) {
          const auraRad = currentRadius * 1.6;
          const auraGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, auraRad);
          auraGrad.addColorStop(0, 'rgba(239, 68, 68, 0.35)');
          auraGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
          ctx.fillStyle = auraGrad;
          ctx.beginPath();
          ctx.arc(0, 0, auraRad, 0, Math.PI * 2);
          ctx.fill();
        }

        // Flash white feedback when hit
        if (e.flashDuration > 0) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, currentRadius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Draw standard circular body backing
          ctx.fillStyle = '#1e1b4b';
          ctx.beginPath();
          ctx.arc(0, 0, currentRadius, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = e.color;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Draw inner emoji aligned
        ctx.font = `${Math.round(currentRadius * 1.25)}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(e.emoji, 0, 0);

        // Draw ice-aura/flakes overlay if slow active
        if (e.slowDuration && e.slowDuration > 0) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.arc(0, 0, currentRadius + 3, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
          ctx.beginPath();
          ctx.arc(0, 0, currentRadius + 3, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#38bdf8';
          ctx.font = '10px serif';
          ctx.fillText('❄️', currentRadius - 3, -currentRadius + 3);
        }

        // Draw identifying label above Poop Boss head
        if (e.isPoopBoss) {
          ctx.fillStyle = '#f43f5e';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText('💩 JEFE MUTANTE', 0, -currentRadius - 14);
        }

        // Simple Enemy health indicators for Elite/Boss
        if (e.hp < e.maxHp) {
          const barW = currentRadius * 1.6;
          const barH = 4.0;
          const barX = - barW / 2;
          const barY = - currentRadius - 8;

          ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
          ctx.fillRect(barX, barY, barW, barH);

          const hpPct = Math.max(0, e.hp / e.maxHp);
          ctx.fillStyle = e.isPoopBoss ? '#f43f5e' : '#dc2626';
          ctx.fillRect(barX, barY, barW * hpPct, barH);
        }

        ctx.restore();
      });

      // Draw Player Character
      const dX = p.x - camX;
      const dY = p.y - camY;

      const isHyper = hyperchargeTimeRef.current > 0;
      const drawRadius = p.radius * (isHyper ? 2.2 : 1.4) * pScale;
      const emojiSize = (isHyper ? 54 : 34) * pScale;

      ctx.save();
      ctx.translate(dX, dY);

      // Apply landing squash effect
      const squashVal = landingSquashRef.current || 0;
      const scaleX = 1.0 + squashVal * 0.35;
      const scaleY = 1.0 - squashVal * 0.45;
      ctx.scale(scaleX, scaleY);

      // Draw glowing aura underneath
      const playerGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, drawRadius * 2.2);
      playerGrad.addColorStop(0, isHyper ? 'rgba(234, 179, 8, 0.65)' : 'rgba(14, 165, 233, 0.45)');
      playerGrad.addColorStop(1, isHyper ? 'rgba(234, 179, 8, 0)' : 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = playerGrad;
      ctx.beginPath();
      ctx.arc(0, 0, drawRadius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Outer boundary stroke
      ctx.fillStyle = isHyper ? '#422006' : '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, drawRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isHyper ? '#fbbf24' : (selectedCharacter?.color || '#38bdf8');
      ctx.lineWidth = isHyper ? 4.5 : 2.5;
      ctx.stroke();

      // Draw main hero emoji from Selected Character!
      ctx.font = `${emojiSize}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(selectedCharacter?.emoji || '🤠', 0, 0);

      // Draw player extra visual if hypercharged
      if (isHyper) {
        const hyperPct = (gameTimeRef.current * 3) % 1; // oscillate glow ring
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, drawRadius + 6 + hyperPct * 14, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(234, 179, 8, 0.08)';
        ctx.beginPath();
        ctx.arc(0, 0, drawRadius + 6 + hyperPct * 14, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw active effect duration bars stacked above player cowboys' head on canvas
      const activeEffs = deckRef.current.activeEffects;
      if (activeEffs.length > 0) {
        activeEffs.forEach((ae, idx) => {
          const barW = drawRadius * 2.8;
          const barH = 5.0;
          const barX = - barW / 2;
          const barY = - drawRadius - 16 - (idx * 8);
          
          ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(barX, barY, barW, barH, 2.5);
          } else {
            ctx.rect(barX, barY, barW, barH);
          }
          ctx.fill();
          
          const pct = Math.max(0, ae.remainingTime / (ae.card.duration || 5.0));
          ctx.fillStyle = ae.card.color;
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(barX, barY, barW * pct, barH, 2.5);
          } else {
            ctx.rect(barX, barY, barW * pct, barH);
          }
          ctx.fill();
          
          // Tiny icon next to bar
          ctx.font = '8px sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          ctx.fillText(ae.card.emoji, barX - 4, barY + barH / 2);
        });
      }

      // Draw casting progress bar
      if (deckRef.current.currentCard) {
        const curCard = deckRef.current.currentCard;
        const pct = Math.min(1.0, deckRef.current.castProgress / curCard.castTime);
        const barW = drawRadius * 2.8;
        const barH = 6.0;
        const barX = - barW / 2;
        const barY = drawRadius + 10;
        
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(barX, barY, barW, barH, 3);
        } else {
          ctx.rect(barX, barY, barW, barH);
        }
        ctx.fill();
        ctx.stroke();
        
        ctx.fillStyle = '#facc15'; // gold
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(barX, barY, barW * pct, barH, 3);
        } else {
          ctx.rect(barX, barY, barW * pct, barH);
        }
        ctx.fill();
        
        ctx.fillStyle = '#f8fafc';
        ctx.font = '900 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(`casteando ${curCard.emoji}`.toUpperCase(), 0, barY + 8);
      }

      ctx.restore();

      // Draw active orbiting flying swords with elements (fire 🔥, ice ❄️, lightning ⚡)
      const activeSwordCard = deckRef.current.activeEffects.find(ae => ae.card.actionId === 'espadas_voladoras');
      const swordLvl = activeSwordCard ? activeSwordCard.card.level : 0;
      if (swordLvl > 0) {
        const swordCount = [0, 1, 2, 3, 4, 6][swordLvl];
        const orbitRadius = (82 + swordLvl * 10) * (isHyper ? 1.6 : 1.0);
        
        // Color/emoji representation based on level elements
        let sEmoji = '🗡️'; // metallic silver sword
        let glowColor = 'rgba(226, 232, 240, 0.45)';
        if (swordLvl === 3) {
          sEmoji = '🔥'; // Fire element
          glowColor = 'rgba(249, 115, 22, 0.7)';
        } else if (swordLvl === 4) {
          sEmoji = '❄️'; // Ice element
          glowColor = 'rgba(56, 189, 248, 0.7)';
        } else if (swordLvl === 5) {
          sEmoji = '⚡'; // Lightning element
          glowColor = 'rgba(251, 191, 36, 0.8)';
        }

        for (let sIdx = 0; sIdx < swordCount; sIdx++) {
          const angle = swordAngleRef.current + (sIdx * Math.PI * 2) / swordCount;
          const sx = dX + Math.cos(angle) * orbitRadius;
          const sy = dY + Math.sin(angle) * orbitRadius;

          // Draw neon particle trail for sword
          const trailGrad = ctx.createRadialGradient(sx, sy, 1, sx, sy, 18);
          trailGrad.addColorStop(0, glowColor);
          trailGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = trailGrad;
          ctx.beginPath();
          ctx.arc(sx, sy, 18, 0, Math.PI * 2);
          ctx.fill();

          // Draw individual sword/element icon
          ctx.font = '20px serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(sEmoji, sx, sy);
          
          // Draw standard steel blade underneath elements for lvl >= 3
          if (swordLvl >= 3) {
            ctx.font = '12px serif';
            ctx.fillText('🗡️', sx + 6, sy + 6);
          }
        }
      }

      // --- DRAW GLOWING TACTICAL LIGHTNING BOLTS ---
      ctx.save();
      const lightnings = visualLightningsRef.current;
      lightnings.forEach(bl => {
        // Broad neon glowing backstroke
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.85)'; // Beautiful high-voltage bright yellow/gold
        ctx.lineWidth = 6;
        ctx.shadowColor = '#eab308';
        ctx.shadowBlur = 18;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        bl.segments.forEach((seg, sIdx) => {
          if (sIdx === 0) ctx.moveTo(seg.x1 - camX, seg.y1 - camY);
          ctx.lineTo(seg.x2 - camX, seg.y2 - camY);
        });
        ctx.stroke();

        // Intense hot-white center core stroke
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.shadowBlur = 0; // reset blur for clean core focus
        ctx.beginPath();
        bl.segments.forEach((seg, sIdx) => {
          if (sIdx === 0) ctx.moveTo(seg.x1 - camX, seg.y1 - camY);
          ctx.lineTo(seg.x2 - camX, seg.y2 - camY);
        });
        ctx.stroke();
      });
      ctx.restore();

      // Draw Floating Damage and Strike labels
      const texts = damageTextsRef.current;
      texts.forEach(t => {
        ctx.save();
        ctx.globalAlpha = t.alpha;
        ctx.fillStyle = t.color;
        ctx.font = 'bold 15px "JetBrains Mono", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t.text, t.x - camX, t.y - camY);
        ctx.restore();
      });

      ctx.restore();
    };

    // Canvas size responsiveness
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      // Set dense resolution sizing
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    // Fire actual game Loop
    animFrameId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [gameState, playerUpgrades, moveDirection]);

  // Clean-up and format UI time
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${rSecs.toString().padStart(2, '0')}`;
  };

  const xpPct = (hudStats.xp / hudStats.xpNextLevel) * 100;
  const hpPct = (hudStats.hp / hudStats.maxHp) * 100;

  return (
    <div id="game-stage-container" className="relative w-full h-full select-none overflow-hidden flex flex-col">
      {/* Top HUD Row: XP Bar & Level Indicators */}
      <div 
        id="top-hud" 
        className="absolute top-0 inset-x-0 bg-[#020617]/95 backdrop-blur-md border-b-2 border-slate-900 z-30 flex flex-col relative pointer-events-none"
      >
        {/* Experience Matrix (Progress Bar inline with Theme styling) */}
        <div className="w-full h-4 bg-slate-900 relative">
          <div 
            style={{ width: `${Math.min(100, xpPct)}%` }}
            className="h-full bg-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.7)] transition-all duration-300"
          />
          <span className="absolute right-4 top-0 text-[9px] font-black uppercase tracking-wider text-cyan-400 font-mono leading-none flex items-center h-full">
            EXPERIENCE MATRIX • {hudStats.xp}/{hudStats.xpNextLevel} XP
          </span>
        </div>

        {/* Dashboard Grid using massive Bold layout styles */}
        <div className="flex flex-row justify-between items-center px-6 py-4 gap-4">
          <div className="flex items-center gap-6 sm:gap-14">
            {/* Vitality Matrix Box */}
            <div className="flex flex-col min-w-[120px] sm:min-w-[200px]">
              <div className="flex justify-between items-end mb-1">
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                  Vitality Matrix
                </span>
                <span className="text-[11px] sm:text-sm font-black tabular-nums tracking-tight text-red-500 italic">
                  {Math.ceil(hudStats.hp)} / {hudStats.maxHp} HP
                </span>
              </div>
              <div className="h-5 w-full bg-slate-950 border border-slate-800 p-0.5">
                <div 
                  style={{ width: `${Math.max(0, hpPct)}%` }}
                  className="h-full bg-gradient-to-r from-red-600 to-red-400 shadow-[0_0_15px_rgba(220,38,38,0.6)] transition-all duration-200"
                />
              </div>
            </div>

            {/* Time Elapsed Column */}
            <div className="flex flex-col">
              <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-0.5">
                ELAPSED
              </span>
              <span className="text-xl sm:text-3xl font-black tabular-nums tracking-tighter text-white leading-none">
                {formatTime(hudStats.time)}
              </span>
            </div>

            {/* Shards destroyed Column */}
            <div className="flex flex-col">
              <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-0.5">
                ELIMINADOS
              </span>
              <span className="text-xl sm:text-3xl font-black tabular-nums tracking-tighter text-red-500 leading-none">
                {hudStats.kills}
              </span>
            </div>
          </div>

          {/* Survivor Tier / Level indicator on the right */}
          <div className="text-right flex flex-col items-end justify-center">
            <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-1">
              SURVIVOR TIER
            </span>
            <div className="relative">
              <span className="text-3xl sm:text-5xl font-black text-cyan-400 italic leading-none pr-1">
                LV.{hudStats.level}
              </span>
              <div className="absolute -right-2 top-0 w-0.5 h-full bg-cyan-400/20"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Active upgrades icon rows on Left side of HUD */}
      <div 
        id="active-abilities-tray"
        className="absolute top-16 left-4 z-25 flex gap-2 pointer-events-none"
      >
        {Object.entries(playerUpgrades)
          .filter(([upgradeId, lvl]) => lvl > 0 && !['iman', 'regen', 'speed_up', 'high_damage', 'max_hp'].includes(upgradeId))
          .map(([upgradeId, lvl]) => {
            let colorClass = "bg-slate-900/60 text-indigo-400 border border-indigo-900/40";
            if (upgradeId === 'garlic_shield') colorClass = "bg-emerald-950/30 text-emerald-400 border border-emerald-500/20";
            if (upgradeId === 'fuego_rapido') colorClass = "bg-orange-950/30 text-orange-400 border border-orange-500/20";
            if (upgradeId === 'relampago') colorClass = "bg-yellow-950/30 text-yellow-400 border border-yellow-500/20";
            if (upgradeId === 'boomerang') colorClass = "bg-cyan-950/30 text-cyan-400 border border-cyan-500/20";
            if (upgradeId === 'espadas_voladoras') colorClass = "bg-slate-900/80 text-amber-400 border border-amber-500/20";
            if (upgradeId === 'proyectiles_hielo') colorClass = "bg-sky-950/40 text-sky-400 border border-sky-400/30";
            if (upgradeId === 'veneno_toxico') colorClass = "bg-lime-950/40 text-lime-400 border border-lime-400/30";
            if (upgradeId === 'granada_area') colorClass = "bg-rose-950/40 text-rose-400 border border-rose-400/30";

            return (
              <div 
                key={upgradeId}
                className={`p-1.5 rounded-lg flex items-center justify-center relative shadow-xs ${colorClass}`}
              >
                {upgradeId === 'garlic_shield' && <Shield className="w-4 h-4" />}
                {upgradeId === 'fuego_rapido' && <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '8s' }} />}
                {upgradeId === 'relampago' && <Zap className="w-4 h-4" />}
                {upgradeId === 'boomerang' && <RotateCw className="w-4 h-4" />}
                {upgradeId === 'espadas_voladoras' && <Swords className="w-4 h-4" />}
                {upgradeId === 'proyectiles_hielo' && <Snowflake className="w-4 h-4" />}
                {upgradeId === 'veneno_toxico' && <Skull className="w-4 h-4" />}
                {upgradeId === 'granada_area' && <Flame className="w-4 h-4" />}
                {!(['garlic_shield', 'fuego_rapido', 'relampago', 'boomerang', 'espadas_voladoras', 'proyectiles_hielo', 'veneno_toxico', 'granada_area'].includes(upgradeId)) && <Swords className="w-4 h-4" />}
                <span className="absolute -bottom-1.5 -right-1 text-[8px] font-mono font-bold bg-slate-950 border border-slate-800 text-slate-300 px-1 rounded-sm">
                  L{lvl}
                </span>
              </div>
            );
          })}
      </div>

      {/* Boss Health Bar Overlay */}
      {(() => {
        const boss = enemiesRef.current?.find(e => e.isPoopBoss);
        if (!boss) return null;
        const bossHpPct = (boss.hp / boss.maxHp) * 100;
        return (
          <div className="absolute top-[82px] left-1/2 -translate-x-1/2 w-[90%] max-w-[420px] bg-slate-950/90 border-2 border-red-500 p-2.5 rounded shadow-[0_0_25px_rgba(239,68,68,0.55)] z-20 flex flex-col pointer-events-none animate-pulse">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-black tracking-widest text-red-500 uppercase flex items-center gap-1.5 leading-none">
                🚨 JEFE: GRAN MOJÓN MUTANTE 💩
              </span>
              <span className="text-[11px] font-mono font-black text-white leading-none">
                {Math.ceil(boss.hp)} / {boss.maxHp} HP
              </span>
            </div>
            <div className="h-4 w-full bg-slate-900 border border-slate-800 p-0.5 rounded overflow-hidden">
              <div
                style={{ width: `${Math.max(0, bossHpPct)}%` }}
                className="h-full bg-gradient-to-r from-red-600 via-rose-500 to-red-600 shadow-[0_0_15px_rgba(244,63,94,0.8)] transition-all duration-100"
              />
            </div>
          </div>
        );
      })()}

      {/* 🗺️ RADAR MINI-MAP OVERLAY */}
      <div 
        id="radar-minimap"
        className="absolute bottom-36 right-6 z-25 flex flex-col items-center p-4 bg-slate-950/90 border-2 border-slate-800 rounded-2xl backdrop-blur-md shadow-[0_0_35px_rgba(0,0,0,0.9)] pointer-events-auto"
      >
        <span className="text-xs font-black tracking-[0.25em] text-slate-200 font-mono uppercase mb-2.5 ml-1">
          SENSORS RADAR 🛰️
        </span>
        <div 
          className="w-52 h-52 rounded-full border-2 border-cyan-500/40 bg-slate-950/75 relative overflow-hidden flex items-center justify-center"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(34,211,238,0.08) 1.5px, transparent 1.5px), radial-gradient(circle, rgba(34,211,238,0.04) 15%, transparent 15%)',
            backgroundSize: '16px 16px, 40px 40px',
          }}
        >
          {/* Radar concentric sweep grids */}
          <div className="absolute inset-3 rounded-full border border-cyan-500/10 pointer-events-none" />
          <div className="absolute inset-10 rounded-full border border-cyan-500/5 pointer-events-none" />
          <div className="absolute inset-20 rounded-full border border-cyan-500/12 pointer-events-none" />
          <div className="absolute inset-28 rounded-full border border-cyan-500/5 pointer-events-none" />
          <div className="absolute inset-36 rounded-full border border-cyan-500/8 pointer-events-none" />
          
          {/* Sweeper animation blade */}
          <div 
            className="absolute inset-0 origin-center bg-gradient-to-r from-transparent via-cyan-500/5 to-cyan-500/20 rounded-full pointer-events-none animate-spin"
            style={{ animationDuration: '4.0s' }}
          />
          <div 
            className="absolute inset-0 origin-center bg-gradient-to-r from-transparent via-cyan-500/2 to-cyan-500/10 rounded-full pointer-events-none animate-spin"
            style={{ animationDuration: '8.0s', animationDirection: 'reverse' }}
          />

          {/* Player marker locked at the center */}
          <div className="absolute w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-white shadow-[0_0_12px_#34d399] z-10" />
          <div className="absolute w-6 h-6 border border-emerald-400/20 rounded-full animate-ping pointer-events-none" style={{ animationDuration: '3s' }} />

          {/* Plotting shrines & God Altar markers */}
          {hudStats.shrines.map(sh => {
            const dx = sh.x - hudStats.playerX;
            const dy = sh.y - hudStats.playerY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            const maxRadarRange = 1000; // standard sonar radius (px)
            const scale = 96; // radar visual boundary radius scaled up for w-52 (208px wide, so < 104px half-width)
            
            // Coordinates relative to radar coordinate center
            let radarX = (dx / maxRadarRange) * scale;
            let radarY = (dy / maxRadarRange) * scale;
            
            const isClamped = dist > maxRadarRange;
            if (isClamped) {
              const angle = Math.atan2(dy, dx);
              radarX = Math.cos(angle) * scale;
              radarY = Math.sin(angle) * scale;
            }

            const colorStyle = sh.type === 'god_altar' 
              ? 'bg-amber-400 shadow-[0_0_12px_#f59e0b] border-amber-300 w-3 h-3' 
              : 'bg-cyan-400 shadow-[0_0_8px_#22d3ee] border-cyan-300 w-2.5 h-2.5';
            const sizeOffset = sh.type === 'god_altar' ? 6 : 5;
            return (
              <div 
                key={sh.id}
                className={`absolute rounded-full border transition-all duration-300 ${colorStyle} ${isClamped ? 'animate-pulse' : 'animate-ping'}`}
                style={{
                  left: `calc(50% + ${radarX}px - ${sizeOffset}px)`,
                  top: `calc(50% + ${radarY}px - ${sizeOffset}px)`,
                  animationDuration: isClamped ? '0.6s' : '1.5s',
                }}
                title={sh.label}
              />
            );
          })}
        </div>
        <div className="flex gap-4 mt-3 text-[10px] font-black text-slate-400 font-mono tracking-wider">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-cyan-400 border border-cyan-300 shadow-[0_0_6px_#22d3ee]" /> SNT</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-400 border border-amber-300 shadow-[0_0_8px_#f59e0b]" /> ALTAR</span>
        </div>
      </div>

      {/* 🛡️ STATE AND RELICS CORE HUD (ESTADO DEL NÚCLEO) */}
      <div 
        id="core-status-indicators"
        className="absolute top-16 right-4 z-25 flex flex-col items-end gap-2 pointer-events-none"
      >
        {/* Row 1: RELics obtained HUD row */}
        {Object.entries(playerRelics).some(([_, lvl]) => lvl > 0) && (
          <div 
            id="active-relics-tray"
            className="flex flex-row items-center gap-1.5 pointer-events-auto bg-slate-950/85 border border-amber-500/20 rounded-xl px-3 py-1.5 backdrop-blur-md shadow-lg text-white"
          >
            <span className="text-[8px] font-black tracking-[0.2em] text-[#facc15] uppercase mr-1 border-r border-slate-800 pr-2 flex items-center gap-1 font-mono">
              RELIQUIAS 💎
            </span>
            <div className="flex gap-1.5">
              {Object.entries(playerRelics)
                .filter(([_, lvl]) => lvl > 0)
                .map(([relicId, lvl]) => {
                  let borderCol = "border-slate-700 bg-slate-900";
                  if (lvl === 1) borderCol = "border-amber-700/60 bg-amber-950/20";
                  if (lvl === 2) borderCol = "border-slate-400/50 bg-slate-800/30";
                  if (lvl >= 3) borderCol = "border-[#facc15]/70 bg-yellow-950/20 shadow-[0_0_8px_#facc1530]";
                  
                  return (
                    <div 
                      key={relicId} 
                      className={`flex items-center gap-1 border ${borderCol} px-2 py-0.5 rounded-lg text-white text-[10px] relative group cursor-help transition-all hover:scale-105`}
                    >
                      {relicId === 'gema_magnetica' && <Compass className="w-3.5 h-3.5 text-cyan-400" />}
                      {relicId === 'ritual_rapido' && <Hourglass className="w-3.5 h-3.5 text-amber-400" />}
                      {relicId === 'corazon_dorado' && <Activity className="w-3.5 h-3.5 text-emerald-400" />}
                      {relicId === 'guantelete_fuerza' && <Award className="w-3.5 h-3.5 text-rose-400" />}
                      {relicId === 'botas_mercurio' && <Zap className="w-3.5 h-3.5 text-indigo-400" />}
                      <span className="font-bold font-mono text-slate-300">L{lvl}</span>
                      
                      {/* Tooltip on hover */}
                      <div className="absolute right-0 bottom-full mb-2 hidden group-hover:block z-50 w-52 bg-slate-950 border border-slate-850 text-slate-200 p-2.5 rounded-xl text-[9.5px] shadow-2xl text-left leading-relaxed pointer-events-none">
                        <span className="font-black block text-cyan-400 uppercase tracking-wider mb-0.5">
                          {relicId === 'gema_magnetica' && '🧭 Gema Radiante'}
                          {relicId === 'ritual_rapido' && '⏳ Canalizador Veloz'}
                          {relicId === 'corazon_dorado' && '🍺 Cáliz Dorado'}
                          {relicId === 'guantelete_fuerza' && '🏆 Guantelete Poder'}
                          {relicId === 'botas_mercurio' && '⚡ Botas de Mercurio'}
                        </span>
                        <span className="text-slate-300 block text-[9px]">
                          {relicId === 'gema_magnetica' && `Gran aumento del radio de recogida: imán +${lvl * 50}%`}
                          {relicId === 'ritual_rapido' && `Velocidad de carga de áreas y santuarios de batalla: +${lvl * 35}%`}
                          {relicId === 'corazon_dorado' && `Añade +${lvl * 2} HP/s de regeneración vital pasiva y +${lvl * 25} HP máx.`}
                          {relicId === 'guantelete_fuerza' && `Aumenta el daño total del arsenal: +${lvl * 15}% e incremento de repulsión.`}
                          {relicId === 'botas_mercurio' && `Aumenta la velocidad de movimiento: +${lvl * 15}%.`}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Row 2: CORE PASSIVE STATS UPGRADES */}
        {Object.entries(playerUpgrades).some(([uid, lvl]) => lvl > 0 && ['iman', 'regen', 'speed_up', 'high_damage', 'max_hp'].includes(uid)) && (
          <div 
            id="active-stats-tray"
            className="flex flex-row items-center gap-1.5 pointer-events-auto bg-slate-950/85 border border-cyan-500/25 rounded-xl px-3 py-1.5 backdrop-blur-md shadow-lg text-white"
          >
            <span className="text-[8px] font-black tracking-[0.2em] text-cyan-400 uppercase mr-1 border-r border-slate-800 pr-2 flex items-center gap-1 font-mono">
              MEJORAS ⚡
            </span>
            <div className="flex gap-1.5">
              {Object.entries(playerUpgrades)
                .filter(([uid, lvl]) => lvl > 0 && ['iman', 'regen', 'speed_up', 'high_damage', 'max_hp'].includes(uid))
                .map(([uid, lvl]) => {
                  let borderCol = "border-slate-800 bg-slate-900";
                  if (lvl === 1) borderCol = "border-cyan-900/60 bg-cyan-950/20";
                  if (lvl === 2) borderCol = "border-indigo-500/30 bg-indigo-950/10";
                  if (lvl >= 3) borderCol = "border-amber-400/55 bg-yellow-950/10 shadow-[0_0_8px_rgba(245,158,11,0.15)]";

                  return (
                    <div 
                      key={uid} 
                      className={`flex items-center gap-1 border ${borderCol} px-2 py-0.5 rounded-lg text-white text-[10px] relative group cursor-help transition-all hover:scale-105`}
                    >
                      {uid === 'iman' && <Compass className="w-3.5 h-3.5 text-pink-400" />}
                      {uid === 'regen' && <HeartPulse className="w-3.5 h-3.5 text-red-500" />}
                      {uid === 'speed_up' && <Footprints className="w-3.5 h-3.5 text-amber-500" />}
                      {uid === 'high_damage' && <Swords className="w-3.5 h-3.5 text-rose-500" />}
                      {uid === 'max_hp' && <Heart className="w-3.5 h-3.5 text-emerald-400" />}
                      <span className="font-bold font-mono text-slate-300 font-bold">L{lvl}</span>

                      {/* Tooltip on hover */}
                      <div className="absolute right-0 bottom-full mb-2 hidden group-hover:block z-50 w-52 bg-slate-950 border border-slate-800 text-slate-200 p-2.5 rounded-xl text-[9.5px] shadow-2xl text-left leading-relaxed pointer-events-none">
                        <span className="font-black block text-cyan-400 uppercase tracking-wider mb-0.5">
                          {uid === 'iman' && '🧲 Atractor Electrónico'}
                          {uid === 'regen' && '🧪 Regeneración Vital'}
                          {uid === 'speed_up' && '👟 Servo-Sistemas'}
                          {uid === 'high_damage' && '⚔️ Amplificación Dinámica'}
                          {uid === 'max_hp' && '💖 Blindaje del Núcleo'}
                        </span>
                        <span className="text-slate-300 block text-[9px] lowercase first-letter:uppercase">
                          {uid === 'iman' && `Radio de recogida de gemas y magnetismo de poder: +${lvl * 40}%`}
                          {uid === 'regen' && `Regenera +${(lvl * 0.5).toFixed(1)} HP por segundo de forma permanente.`}
                          {uid === 'speed_up' && `Incrementa velocidad de movimiento máxima: +${(lvl * 10).toFixed(0)}%`}
                          {uid === 'high_damage' && `Multiplicador de ataque de todo el armamento: +${lvl * 15}%`}
                          {uid === 'max_hp' && `Aumenta la Salud Máxima del superviviente: +${lvl * 20} HP.`}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>

      {/* 🌀 ACTIVE CARD EFFECTS HUD SECTION */}
      {deckUiState.activeEffects.length > 0 && (
        <div 
          id="active-effects-hud"
          className="absolute top-28 left-4 z-25 flex flex-col gap-2.5 w-[270px] pointer-events-auto bg-slate-950/90 border-2 border-slate-800 p-4 rounded-2xl backdrop-blur-md shadow-2xl text-white pointer-events-none"
        >
          <span className="text-[10px] font-black tracking-[0.2em] text-slate-400 uppercase border-b border-slate-800 pb-2 mb-2 block flex justify-between items-center">
            <span>EFECTOS EN CURSO ⏱️</span>
            <span className="bg-slate-900 text-cyan-400 text-[8px] font-mono px-2 py-0.5 rounded-md border border-slate-800">ACTIVO</span>
          </span>
          <AnimatePresence>
            {deckUiState.activeEffects.map((ae) => {
              const maxDuration = ae.card.actionId === 'espadas_voladoras' ? 6.0 : ae.card.actionId === 'relampago' ? 4.0 : 5.0;
              const pct = ae.remainingTime / maxDuration;
              return (
                <motion.div
                  key={ae.card.id}
                  initial={{ opacity: 0, x: -20, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col bg-[#05070f]/95 border border-slate-800/80 rounded-xl p-3 relative overflow-hidden shadow-lg"
                  style={{ borderLeft: `4px solid ${ae.card.color}` }}
                >
                  <div className="flex justify-between items-center mb-1.5 text-xs font-bold leading-none">
                    <span className="flex items-center gap-1.5">
                      <span className="text-lg filter drop-shadow-sm">{ae.card.emoji}</span>
                      <span className="truncate italic max-w-[130px] text-slate-100 font-black tracking-wide">
                        {ae.card.name.split(' Lvl')[0]}
                      </span>
                      {ae.stackCount && ae.stackCount > 1 && (
                        <span className="bg-amber-400 text-slate-950 text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-[0_0_8px_rgba(251,191,36,0.5)] animate-pulse">
                          x{ae.stackCount}
                        </span>
                      )}
                    </span>
                    <span className="text-xs font-mono font-black text-amber-400 bg-slate-950/80 px-2 py-0.5 rounded-md border border-slate-900">
                      {Math.max(0, ae.remainingTime).toFixed(1)}s
                    </span>
                  </div>
                  
                  {/* Countdown progress line */}
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden mt-1 p-0.5 border border-slate-900">
                    <div 
                      className="h-full rounded-full transition-all duration-75"
                      style={{ 
                        backgroundColor: ae.card.color,
                        width: `${Math.min(100, Math.max(0, pct * 100))}%`
                      }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* 🚀 PREMIUM COMBAT CARD DECK ROW (2X LARGER & ANIMATED) */}
      <div 
        id="combat-deck-panel-2x"
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 max-w-[98%] sm:min-w-[960px] bg-slate-950/98 border-2 border-slate-800 p-6 rounded-2xl shadow-[0_0_40px_rgba(2,6,23,0.95)] backdrop-blur-md flex flex-row items-center gap-6 text-white"
      >
        {deckUiState.shuffleTimer > 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-8 px-12">
            <span className="text-lg font-black tracking-widest text-[#f43f5e] animate-pulse flex items-center gap-2">
              🔄 RE-MEZCLANDO DECK ({Math.ceil(deckUiState.shuffleTimer * 10) / 10}s)
            </span>
            <div className="w-[420px] h-3 bg-slate-900 border border-slate-800 p-0.5 rounded-full mt-4 overflow-hidden">
              <div 
                style={{ width: `${(1.0 - (deckUiState.shuffleTimer / deckUiState.shuffleMaxTime)) * 100}%` }}
                className="h-full bg-rose-500 rounded-full shadow-[0_0_15px_#f43f5e] transition-all duration-75"
              />
            </div>
            <span className="text-xs text-slate-400 font-mono mt-2 uppercase font-bold tracking-wider">recargando tu arsenal de cartas estelar de ataque...</span>
          </div>
        ) : deckUiState.isDrawing ? (
          <div className="flex-1 flex flex-col items-center justify-center py-8 px-12">
            <span className="text-lg font-black tracking-widest text-[#06b6d4] animate-pulse flex items-center gap-2">
              🃏 ROBANDO MANO ({Math.ceil((deckUiState.drawTimer || 0) * 10) / 10}s)
            </span>
            <div className="w-[420px] h-3 bg-slate-900 border border-slate-800 p-0.5 rounded-full mt-4 overflow-hidden">
              <div 
                style={{ width: `${(1.0 - ((deckUiState.drawTimer || 0) / (deckUiState.drawMaxTime || 2.0))) * 100}%` }}
                className="h-full bg-cyan-400 rounded-full shadow-[0_0_15px_#06b6d4] transition-all duration-75"
              />
            </div>
            <span className="text-xs text-slate-400 font-mono mt-2 uppercase font-bold tracking-wider">repartiendo tu mano de hechizos de 5 en 5...</span>
          </div>
        ) : (
          <div className="flex flex-row items-center w-full gap-6">
            {/* Draw Pile info / Physical deck stack */}
            <div className="flex flex-col items-center border-r border-slate-800 pr-6 shrink-0">
              <span className="text-[10px] font-black tracking-[0.2em] text-cyan-400 uppercase mb-2">MAZO</span>
              
              <div className="relative w-20 h-28 mb-1.5">
                {deckUiState.drawCount > 2 && (
                  <div className="absolute inset-0 bg-slate-900 border border-slate-800 rounded-lg translate-x-1.5 translate-y-1.5 rotate-3 opacity-40 shadow-sm" />
                )}
                {deckUiState.drawCount > 1 && (
                  <div className="absolute inset-0 bg-slate-900/90 border border-slate-850 rounded-lg translate-x-0.5 translate-y-0.5 rotate-1.5 opacity-70 shadow-sm" />
                )}
                {deckUiState.drawCount > 0 ? (
                  <div 
                    className="absolute inset-0 bg-gradient-to-br from-[#1e1435] to-[#04060c] border-2 border-cyan-500/50 rounded-lg flex flex-col items-center justify-center shadow-lg hover:border-cyan-400 transition-all cursor-help"
                    title={`${deckUiState.drawCount} cartas en mazo`}
                  >
                    <div className="text-xl font-black text-white font-mono leading-none">
                      {deckUiState.drawCount}
                    </div>
                    <span className="text-[9px] text-cyan-400 uppercase font-black tracking-wider mt-1.5">CARTAS</span>
                    <div className="w-2 h-2 bg-cyan-450 rounded-full mt-2 animate-pulse" />
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-slate-950/40 border-2 border-dashed border-slate-800/30 rounded-lg flex items-center justify-center text-slate-600 font-mono text-[10px] tracking-wider uppercase">
                    VACÍO
                  </div>
                )}
              </div>
              <span className="text-[10px] text-slate-400 font-mono font-black">{deckUiState.drawCount} rst.</span>
            </div>

            {/* Current card under cast (2X BIGGER & ANIMATED) */}
            <div className="flex flex-col items-center shrink-0 min-w-[180px]">
              <span className="text-[11px] font-black tracking-[0.2em] text-amber-500 uppercase mb-2 flex items-center gap-1.5">
                ACTIVA <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
              </span>
              <AnimatePresence mode="popLayout">
                {deckUiState.currentCard ? (
                  <motion.div 
                    key={`cast-${deckUiState.currentCard.id}`}
                    initial={{ scale: 0.7, opacity: 0, y: 15 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.8, opacity: 0, y: -20, filter: "brightness(2)" }}
                    transition={{ type: "spring", stiffness: 220, damping: 18 }}
                    className="w-44 h-60 rounded-2xl border-2 flex flex-col justify-between p-5 relative overflow-hidden"
                    style={{ 
                      borderColor: `${deckUiState.currentCard.color}`,
                      background: `linear-gradient(135deg, #020617, ${deckUiState.currentCard.color}18)`,
                      boxShadow: `0 0 35px ${deckUiState.currentCard.color}60`
                    }}
                  >
                    {/* Header: Element indicator and Level */}
                    <div className="flex justify-between items-center text-xs font-black font-mono">
                      <span className="bg-slate-950/90 px-2.5 py-1 rounded-full text-slate-200 font-black border border-slate-800">
                        LV.{deckUiState.currentCard.level}
                      </span>
                      <span className="text-xl">{deckUiState.currentCard.emoji}</span>
                    </div>

                    {/* Middle: Emojis and visual indicators of Remaining multi-shots */}
                    <div className="flex flex-col items-center justify-center my-1.5">
                      <span className="text-5xl filter drop-shadow-[0_0_12px_rgba(255,255,255,0.35)] animate-bounce" style={{ animationDuration: '3.2s' }}>
                        {deckUiState.currentCard.emoji}
                      </span>
                      
                      {/* Shot counters for multi-shots */}
                      {deckUiState.currentCard.maxShots && deckUiState.currentCard.maxShots > 1 && (
                        <div className="flex gap-1 items-center mt-3 bg-slate-950/95 border border-slate-800 px-2.5 py-1 rounded-full">
                          {Array.from({ length: deckUiState.currentCard.maxShots }).map((_, idx) => {
                            const bulletFired = idx < (deckUiState.currentCard?.shotsFired || 1);
                            return (
                              <div 
                                key={idx}
                                className={`w-2.5 h-2.5 rounded-full transition-all duration-150 ${bulletFired ? 'bg-orange-500 shadow-[0_0_6px_#f97316]' : 'bg-slate-800'}`}
                              />
                            );
                          })}
                          <span className="text-[10px] text-orange-400 font-mono font-black ml-1.5">
                            {(deckUiState.currentCard.shotsFired || 1)}/3
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Footer: Name and cast progressive bar */}
                    <div className="flex flex-col w-full">
                      <div className="text-[13px] font-black text-center truncate italic leading-none text-white tracking-wide mb-2">
                        {deckUiState.currentCard.name.split(' Lvl')[0]}
                      </div>
                      <div className="w-full h-2.5 bg-slate-950 border border-slate-900 rounded p-0.5 overflow-hidden">
                        <div 
                           style={{ width: `${deckUiState.castProgress * 100}%` }}
                           className="h-full bg-[#f43f5e] rounded-sm shadow-[0_0_8px_#f43f5e] transition-all duration-75"
                        />
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="cast-empty"
                    className="w-44 h-60 bg-[#030712]/50 border-2 border-dashed border-slate-805 rounded-2xl flex flex-col items-center justify-center p-5 text-center text-slate-500"
                  >
                    <span className="text-4xl animate-pulse">⏳</span>
                    <span className="text-xs font-black tracking-widest uppercase mt-4 text-slate-600">ESPERA</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {deckUiState.upcoming.length > 0 && (
              <div className="text-slate-600 font-bold text-3xl shrink-0 animate-pulse">➡️</div>
            )}

            {/* Upcoming queue (2X BIGGER & SLIDING) */}
            <div className="flex-1 flex flex-col justify-start overflow-hidden">
              <span className="text-[11px] font-black tracking-[0.2em] text-[#38bdf8] uppercase mb-1.5">COLA DE HECHIZOS 👇</span>
              <div className="flex flex-row items-center gap-3.5 overflow-x-auto py-2.0 scrollbar-none">
                <AnimatePresence mode="popLayout">
                  {deckUiState.upcoming.map((card, index) => (
                    <motion.div 
                      key={`queued-${card.id}`}
                      initial={{ opacity: 0, x: 25, scale: 0.8 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -30, scale: 0.8 }}
                      transition={{ type: "spring", stiffness: 200, damping: 20 }}
                      className="w-32 h-44 rounded-xl border border-slate-800 bg-[#060a13]/95 flex flex-col justify-between p-3.5 shadow-md shrink-0 relative hover:border-slate-700 hover:bg-[#0a1222] transition-colors"
                      style={{ borderTop: `4px solid ${card.color}` }}
                    >
                      <div className="flex justify-between items-center text-[10px] font-black font-mono text-slate-400 leading-none">
                        <span>L.{card.level}</span>
                        <span>{card.emoji}</span>
                      </div>
                      
                      <div className="text-3xl text-center my-1 filter drop-shadow-sm leading-none flex justify-center items-center">
                        {card.emoji}
                      </div>

                      <div className="text-[11px] font-black text-center truncate leading-tight text-slate-200">
                        {card.name.split(' Lvl')[0]}
                      </div>
                      
                      <span className="text-[8px] text-cyan-400 uppercase font-black tracking-wider leading-none text-right font-mono block">
                        {card.type === 'projectile' ? 'PROYECTIL' : 'EFECTO'}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Discard Pile info / Physical pile slot */}
            <div className="flex flex-col items-center border-l border-slate-800 pl-6 shrink-0">
              <span className="text-[10px] font-black tracking-[0.2em] text-slate-400 uppercase mb-2">DESCARTE</span>
              <div className="relative w-20 h-28 mb-1.5">
                {deckUiState.discardCount > 2 && (
                  <div className="absolute inset-0 bg-[#160b0d] border border-red-950 rounded-lg -translate-x-1.5 translate-y-1.5 -rotate-3 opacity-40 shadow-sm" />
                )}
                {deckUiState.discardCount > 1 && (
                  <div className="absolute inset-0 bg-[#0d0708] border border-red-950 rounded-lg -translate-x-0.5 translate-y-0.5 -rotate-1.5 opacity-70 shadow-sm" />
                )}
                {deckUiState.discardCount > 0 ? (
                  <div 
                    className="absolute inset-0 bg-gradient-to-br from-[#120508] to-[#040102] border-2 border-red-500/40 rounded-lg flex flex-col items-center justify-center shadow-lg"
                    title={`${deckUiState.discardCount} descartes`}
                  >
                    <div className="text-xl font-black text-red-505 font-mono leading-none">
                      {deckUiState.discardCount}
                    </div>
                    <span className="text-[9px] text-red-400 uppercase font-black tracking-wider mt-1.5">GASTADAS</span>
                    <div className="w-2 h-2 bg-red-500 rounded-full mt-2 animate-pulse" />
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-slate-950/40 border-2 border-dashed border-slate-800/30 rounded-lg flex items-center justify-center text-slate-700 font-mono text-[10px] tracking-wider uppercase">
                    VACÍO
                  </div>
                )}
              </div>
              <span className="text-[10px] text-slate-500 font-mono font-black">{deckUiState.discardCount} gst.</span>
            </div>
          </div>
        )}
      </div>

      {/* Main Canvas Node */}
      <canvas 
        ref={canvasRef} 
        className="flex-1 w-full h-full cursor-none block absolute inset-0 z-10"
      />
    </div>
  );
}
