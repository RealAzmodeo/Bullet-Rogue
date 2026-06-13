export type GameState = 'MENU' | 'PLAYING' | 'LEVEL_UP' | 'GAME_OVER' | 'WIN' | 'PAUSE' | 'GOD_ALTAR' | 'ENCYCLOPEDIA' | 'META_SHOP' | 'CHARACTER_SELECT' | 'SHUFFLE_ALTAR';

export type UpgradeAction = 
  | 'filo_basico'
  | 'fuego_rapido'
  | 'adrenalina'
  | 'vendaje'
  | 'escudo_repulsivo'
  | 'daga_contrabando'
  | 'pergamino_reciclaje'
  | 'chispa_inicial'
  | 'nova_incineradora'
  | 'muro_llamas'
  | 'esquirla_gelida'
  | 'tormenta_granizo'
  | 'crio_escudo'
  | 'chispazo_encadenado'
  | 'aura_induccion'
  | 'sobrecarga_bateria'
  | 'dardo_toxico'
  | 'gas_miasmatico'
  | 'catalizador_toxinas'
  | 'micro_singularidad'
  | 'agujero_negro'
  | 'fisura_inestable'
  | 'saeta_almica'
  | 'segador_almas'
  | 'festin_alla'
  | 'fuego_abrasador'    // for compatibility
  | 'garlic_shield'      // for compatibility (renamed to Energy Shield/Campo de Fuerza)
  | 'relampago'          // for compatibility
  | 'boomerang'          // for compatibility
  | 'espadas_voladoras'  // for compatibility
  | 'proyectiles_hielo'  // for compatibility
  | 'veneno_toxico'      // for compatibility
  | 'granada_area'       // for compatibility
  | 'iman'               // for stats
  | 'regen'
  | 'speed_up'
  | 'high_damage'
  | 'max_hp';

export type RelicId = 'gema_magnetica' | 'ritual_rapido' | 'corazon_dorado' | 'guantelete_fuerza' | 'botas_mercurio';

export interface Card {
  id: string;
  actionId: UpgradeAction;
  name: string;
  emoji: string;
  color: string;
  description: string;
  type: 'projectile' | 'effect'; // keeping for backward compatibility if any
  behaviorType?: 'ATTACK' | 'CONTINUOUS_EFFECT';
  element: 'NONE' | 'FIRE' | 'ICE' | 'LIGHTNING' | 'POISON' | 'VOID' | 'SPECTRAL';
  duration?: number;     // Total time in seconds the card is active
  castTime?: number;     // Optional cast time mapping for slots resolution
  cadence?: number;      // Trigger frequency during duration (for attack projectile cards)
  level: number;         // Card level
  hasFrame?: boolean;    // Flag indicating unique frame upgrade
  frameEffectId?: string; // ID of unique modifier of the frame
  exileAfterUses?: number; // 0 if infinite, > 0 exiles after X uses
  usesCount?: number;     // track how many times used
  maxShots?: number;
  
  // Combat stats payload
  damage?: number;
  pierceCount?: number;
  attackRange?: number;
  aoeRadius?: number;
  targetType?: 'NEAREST_ENEMY' | 'PLAYER_DIRECTION' | 'RANDOM_DIRECTION' | 'AOE_CENTERED_ON_PLAYER';
  attackPattern?: 'PROJECTILE' | 'AOE_BURST' | 'VORTEX_AURA';
  
  // Internal timers
  shotsFired?: number;   // Number of shots fired in the current slot execution
  nextShotTimer?: number; // Timer tracking next cadence bullet
}

export interface DeckState {
  drawPile: Card[];
  discardPile: Card[];
  executionQueue: (Card | null)[]; // Fixed size 5 represents the slots
  currentSlotIndex: number;        // Tracking which slot (0..4) is running
  activeEffects: { card: Card; remainingTime: number; cards?: Card[]; stackCount?: number }[];
  shuffleTimer: number;            // Timer for the reshuffle phase
  shuffleMaxTime: number;          // Total shuffle animation/cooldown
  isReshuffling: boolean;
  drawTimer?: number;              // NEW: 2s delay when drawing next 5 cards
  drawMaxTime?: number;            // NEW: max time for drawing next 5 cards
  isDrawing?: boolean;             // NEW: flag if currently drawing cards
  castProgress?: number;
  currentCard?: Card | null;
}

export interface RelicOption {
  id: RelicId;
  name: string;
  description: string;
  icon: string;
}

export interface UpgradeOption {
  id: UpgradeAction | RelicId;
  name: string;
  description: string;
  level: number;
  maxLevel: number;
  icon: string;
  type: 'active' | 'passive' | 'stat' | 'relic';
}

export interface Player {
  x: number;
  y: number;
  radius: number;
  speed: number;
  hp: number;
  maxHp: number;
  level: number;
  xp: number;
  xpNextLevel: number;
  magnetRadius: number;
  damageMultiplier: number;
  cooldownMultiplier: number;
  upgrades: Record<UpgradeAction, number>; // Maps upgrade IDs to their current level (0 if not owned)
  relics: Record<RelicId, number>;         // Track owned relic count/level
  kills: number;
  z?: number; // Height level (0 = ground, 1 = platform)
}

export interface Enemy {
  id: string;
  x: number;
  y: number;
  radius: number;
  emoji: string;
  color: string;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  xpValue: number;
  isElite: boolean;
  isPoopBoss?: boolean; // NEW: identifies poop emoji boss
  name: string;
  flashDuration: number; // For taking damage feedback
  slowDuration?: number;  // NEW: ice slowing duration
  slowMultiplier?: number; // NEW: ice speed slow factor (e.g., 0.5)
  activeStatuses?: Record<string, { duration: number; damagePerSec?: number; tickTimer?: number; count?: number }>;
  z?: number; // Height level (0 = ground, 1 = platform)
  volar?: boolean; // Can fly over platform walls
  isAlerted?: boolean; // AI chase state
  wanderAngle?: number; // Current wandering angle
  wanderTimer?: number; // Wandering time remaining
  visionRange?: number; // custom vision range
}

export interface Projectile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  speed: number;
  damage: number;
  color: string;
  type: 'bullet' | 'boomerang' | 'lightning' | 'ice' | 'area_bomb' | 'poison' | 'puddle' | 'fire_blast' | 'fire_trail_tile' | 'ice_shard' | 'spore' | 'fission_bomb' | 'micro_singularidad_projectile' | 'black_hole_projectile' | 'black_hole_vortex';
  returning?: boolean; // For boomerang
  maxDistance?: number;
  distanceTraveled?: number;
  life?: number;       // For poison puddle duration
  element?: 'NONE' | 'FIRE' | 'ICE' | 'LIGHTNING' | 'POISON' | 'VOID' | 'SPECTRAL';
  z?: number; // Projectile height level
}

export interface XPItem {
  id: string;
  x: number;
  y: number;
  radius: number;
  emoji: string;
  xpValue: number;
  isAttracted: boolean;
}

export interface DamageText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
  life: number; // Lifespan counting down
}

export interface PowerShrine {
  id: string;
  x: number;
  y: number;
  radius: number;
  charge: number;        // goes from 0 to 3.0 seconds
  maxCharge: number;     // e.g., 3.0 seconds
  activated: boolean;
  type: 'shockwave' | 'gems' | 'hypercharge' | 'god_altar' | 'healing' | 'shuffle_altar';
  color: string;
  emoji: string;
  label: string;
  remainingDuration?: number; // Timing/duration decay for temporary god posts
}

export interface LightningWarning {
  id: string;
  x: number;
  y: number;
  radius: number;
  life: number;          // duration of warning before strike
  maxLife: number;
}

export interface VisualLightning {
  id: string;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  life: number;
  maxLife: number;
  segments: Array<{ x1: number; y1: number; x2: number; y2: number }>;
}

export interface VisualShockwave {
  id: string;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface MetaUpgrades {
  extra_health_level: number;
  base_damage_level: number;
  magnet_level: number;
}

export interface Character {
  id: string;
  name: string;
  emoji: string;
  description: string;
  color: string;
  startingDeckList: UpgradeAction[];
  startingStats: {
    maxHp: number;
    speed: number;
    damageMultiplier: number;
  };
  unlockRequirement?: string;
}
