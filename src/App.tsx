import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  HelpCircle, 
  Flame, 
  Zap, 
  Shield, 
  Trophy, 
  Skull, 
  Award,
  Pause,
  Key,
  BookOpen
} from 'lucide-react';
import { GameState, UpgradeAction, UpgradeOption, RelicId, MetaUpgrades, Character } from './types';
import { CHARACTERS } from './characters';
import { ACHIEVEMENTS } from './achievements';
import GameCanvas from './components/GameCanvas';
import Joystick from './components/Joystick';
import AbilitySelector from './components/AbilitySelector';
import GodAltarModal, { CARD_SKILL_TREES } from './components/GodAltarModal';
import ShuffleAltarModal from './components/ShuffleAltarModal';
import EncyclopediaOverlay from './components/EncyclopediaOverlay';
import { setMute as setAudioMute, getMute, playLevelUpSound, playGameOverSound, playWinSound } from './utils/audio';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [isMuted, setIsMuted] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [selectedCharacter, setSelectedCharacter] = useState<Character>(CHARACTERS[0]);

  // Active player card counts in deck (starts with 4 fuego_rapido cards and 1 granada_area as a starting deck)
  const [ownedCardCounts, setOwnedCardCounts] = useState<Record<UpgradeAction, number>>({
    fuego_rapido: 4,
    garlic_shield: 0,
    relampago: 0,
    boomerang: 0,
    espadas_voladoras: 0,
    proyectiles_hielo: 0,
    veneno_toxico: 0,
    granada_area: 1,
    iman: 0,
    regen: 0,
    speed_up: 0,
    high_damage: 0,
    max_hp: 0,
  });

  // Active player general skill traits/upgrades from skill trees
  const [purchasedSkills, setPurchasedSkills] = useState<Record<string, boolean>>({});

  // Active Altar states
  const [altarXp, setAltarXp] = useState(0);
  const [altarLevel, setAltarLevel] = useState(1);
  const [altarOwnedCards, setAltarOwnedCards] = useState<UpgradeAction[]>([]);
  const [canvasXpToSync, setCanvasXpToSync] = useState<number>(-1);

  // Active player general level stats (relics are linear upgrades)
  const [playerUpgrades, setPlayerUpgrades] = useState<Record<UpgradeAction, number>>({
    fuego_rapido: 1, 
    garlic_shield: 0,
    relampago: 0,
    boomerang: 0,
    espadas_voladoras: 0,
    proyectiles_hielo: 0,
    veneno_toxico: 0,
    granada_area: 1,
    iman: 0,
    regen: 0,
    speed_up: 0,
    high_damage: 0,
    max_hp: 0,
  });

  // Track acquired relics
  const [playerRelics, setPlayerRelics] = useState<Record<RelicId, number>>({
    gema_magnetica: 0,
    ritual_rapido: 0,
    corazon_dorado: 0,
    guantelete_fuerza: 0,
  });

  // Dynamic Level Up Choice Storage
  const [levelUpOptions, setLevelUpOptions] = useState<UpgradeOption[]>([]);

  // touch movement coordinates
  const [moveDirection, setMoveDirection] = useState({ dx: 0, dy: 0 });

  // Shuffle altar active passives
  const [activeShuffleSkills, setActiveShuffleSkills] = useState<string[]>([]);

  // Post game scoreboard stats
  const [gameStats, setGameStats] = useState({
    kills: 0,
    level: 1,
    time: 0,
  });

  // Metaprogression & achievements states
  const [totalGold, setTotalGold] = useState<number>(0);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const [achCategory, setAchCategory] = useState<string>('TODOS');
  const [metaUpgrades, setMetaUpgrades] = useState<MetaUpgrades>({
    extra_health_level: 0,
    base_damage_level: 0,
    magnet_level: 0,
  });

  // Recent run rewards
  const [recentGoldEarned, setRecentGoldEarned] = useState<number>(0);
  const [recentAchievementsUnlocked, setRecentAchievementsUnlocked] = useState<string[]>([]);
  const [activeToasts, setActiveToasts] = useState<Array<{ id: string; message: string; emoji: string }>>([]);

  // Local Storage High Scores
  const [highScores, setHighScores] = useState({
    kills: 0,
    level: 1,
    time: 0,
  });

  // Load high scores and profile on mount
  useEffect(() => {
    const savedKills = localStorage.getItem('emoji_surv_kills');
    const savedLevel = localStorage.getItem('emoji_surv_level');
    const savedTime = localStorage.getItem('emoji_surv_time');

    setHighScores({
      kills: savedKills ? parseInt(savedKills) : 0,
      level: savedLevel ? parseInt(savedLevel) : 1,
      time: savedTime ? parseInt(savedTime) : 0,
    });

    const profileJson = localStorage.getItem('emoji_survivors_profile');
    if (profileJson) {
      try {
        const data = JSON.parse(profileJson);
        if (data.totalGold !== undefined) setTotalGold(data.totalGold);
        if (data.unlockedAchievements !== undefined) setUnlockedAchievements(data.unlockedAchievements);
        if (data.metaUpgrades !== undefined) setMetaUpgrades(data.metaUpgrades);
      } catch (e) {
        console.error("Corrupted profile, using defaults.");
      }
    }
  }, []);

  const saveUserProfileState = (gold: number, achs: string[], upgs: MetaUpgrades) => {
    const data = {
      totalGold: gold,
      unlockedAchievements: achs,
      metaUpgrades: upgs,
    };
    localStorage.setItem('emoji_survivors_profile', JSON.stringify(data));
  };

  const getAchievementProgress = (achId: string) => {
    if (unlockedAchievements.includes(achId)) {
      return { value: 100, max: 100, current: 100, text: '100% (Completado) 🎉' };
    }

    switch (achId) {
      case 'ACH_FIRST_BLOOD':
        return { value: 0, max: 1, current: 0, text: '0/1 derrotados' };
      case 'ACH_ELEMENTAL_MASTER':
        return { value: 0, max: 10, current: 0, text: '0/10 reacciones' };
      case 'ACH_TURRET_MODE':
        return { value: 0, max: 30, current: 0, text: '0s/30s cargados' };
      case 'ACH_KILLS_10':
        return { value: Math.min(100, (highScores.kills / 10) * 100), max: 10, current: highScores.kills, text: `${Math.min(10, highScores.kills)}/10 derrotados` };
      case 'ACH_KILLS_100':
        return { value: Math.min(100, (highScores.kills / 100) * 100), max: 100, current: highScores.kills, text: `${Math.min(100, highScores.kills)}/100 derrotados` };
      case 'ACH_KILLS_500':
        return { value: Math.min(100, (highScores.kills / 500) * 100), max: 500, current: highScores.kills, text: `${Math.min(500, highScores.kills)}/500 derrotados` };
      case 'ACH_KILLS_1000':
        return { value: Math.min(100, (highScores.kills / 1000) * 100), max: 1000, current: highScores.kills, text: `${Math.min(1000, highScores.kills)}/1,000 derrotados` };
      case 'ACH_KILLS_2000':
        return { value: Math.min(100, (highScores.kills / 2000) * 100), max: 2000, current: highScores.kills, text: `${Math.min(2000, highScores.kills)}/2,000 derrotados` };
      case 'ACH_KILLS_5000':
        return { value: Math.min(100, (highScores.kills / 5000) * 100), max: 5000, current: highScores.kills, text: `${Math.min(5000, highScores.kills)}/5,000 derrotados` };
      
      case 'ACH_TIME_1M':
        return { value: Math.min(100, (highScores.time / 60) * 100), max: 60, current: highScores.time, text: `${Math.min(60, highScores.time)}s/60s récord` };
      case 'ACH_TIME_3M':
        return { value: Math.min(100, (highScores.time / 180) * 100), max: 180, current: highScores.time, text: `${Math.min(180, highScores.time)}s/180s récord` };
      case 'ACH_TIME_5M':
        return { value: Math.min(100, (highScores.time / 300) * 100), max: 300, current: highScores.time, text: `${Math.min(300, highScores.time)}s/300s récord` };
      case 'ACH_TIME_10M':
        return { value: Math.min(100, (highScores.time / 600) * 100), max: 600, current: highScores.time, text: `${Math.min(600, highScores.time)}s/600s récord` };

      case 'ACH_META_GOLD_5000':
        return { value: Math.min(100, (totalGold / 5000) * 100), max: 5000, current: totalGold, text: `${Math.min(5000, totalGold)}/5,000 monedas totales` };
      
      case 'ACH_LEVEL_5':
        return { value: Math.min(100, (highScores.level / 5) * 100), max: 5, current: highScores.level, text: `Lvl ${Math.min(5, highScores.level)}/5 alcanzado` };
      case 'ACH_LEVEL_10':
        return { value: Math.min(100, (highScores.level / 10) * 100), max: 10, current: highScores.level, text: `Lvl ${Math.min(10, highScores.level)}/10 alcanzado` };
      case 'ACH_LEVEL_20':
        return { value: Math.min(100, (highScores.level / 20) * 100), max: 20, current: highScores.level, text: `Lvl ${Math.min(20, highScores.level)}/20 alcanzado` };
      case 'ACH_LEVEL_30':
        return { value: Math.min(100, (highScores.level / 30) * 100), max: 30, current: highScores.level, text: `Lvl ${Math.min(30, highScores.level)}/30 alcanzado` };
      case 'ACH_LEVEL_40':
        return { value: Math.min(100, (highScores.level / 40) * 100), max: 40, current: highScores.level, text: `Lvl ${Math.min(40, highScores.level)}/40 alcanzado` };
      case 'ACH_LEVEL_50':
        return { value: Math.min(100, (highScores.level / 50) * 100), max: 50, current: highScores.level, text: `Lvl ${Math.min(50, highScores.level)}/50 alcanzado` };

      case 'ACH_RECOLECTOR_100':
        return { value: Math.min(100, (totalGold / 100) * 100), max: 100, current: totalGold, text: `${Math.min(100, totalGold)}/100 monedas` };
      case 'ACH_RECOLECTOR_500':
        return { value: Math.min(100, (totalGold / 500) * 100), max: 500, current: totalGold, text: `${Math.min(500, totalGold)}/500 monedas` };
      case 'ACH_RECOLECTOR_1000':
        return { value: Math.min(100, (totalGold / 1000) * 100), max: 1000, current: totalGold, text: `${Math.min(1000, totalGold)}/1,000 monedas` };

      case 'ACH_CHAMPION_10':
        const len = unlockedAchievements.length;
        return { value: Math.min(100, (len / 10) * 100), max: 10, current: len, text: `${Math.min(10, len)}/10 logros` };

      case 'ACH_MAX_HP':
        return { value: 0, max: 5, current: 0, text: '0/5 Lvl (Mejora HP al máximo en combate)' };

      default:
        return { value: 0, max: 1, current: 0, text: 'No completado' };
    }
  };

  const handleAchievementTriggered = (achId: string) => {
    if (unlockedAchievements.includes(achId)) return;

    // Add to run accomplishments list
    setRecentAchievementsUnlocked(prev => {
      if (!prev.includes(achId)) return [...prev, achId];
      return prev;
    });

    setUnlockedAchievements(prev => {
      if (prev.includes(achId)) return prev;
      const nextAchs = [...prev, achId];

      const foundAch = ACHIEVEMENTS.find(a => a.id === achId);
      const reward = foundAch ? foundAch.reward : 100;
      const name = foundAch ? foundAch.name : 'Logro Especial';
      const emoji = foundAch ? foundAch.emoji : '🏆';

      setTotalGold(currentGold => {
        const nextGold = currentGold + reward;
        saveUserProfileState(nextGold, nextAchs, metaUpgrades);
        return nextGold;
      });

      // Show floating toast notifier with casino styling
      const toastId = `toast-${Date.now()}-${Math.random()}`;
      
      let unlockMsg = '';
      if (foundAch?.unlocksCharacterId) {
        const unlockedChar = CHARACTERS.find(c => c.id === foundAch.unlocksCharacterId);
        unlockMsg = `\n🔓 ¡HÉROE DESBLOQUEADO: ${unlockedChar?.name.split(',')[0]}!`;
      }
      if (foundAch?.unlocksCardId) {
        unlockMsg = `\n🔓 ¡CARTA DESBLOQUEADA: ${foundAch.unlocksCardId}!`;
      }

      const nextToast = {
        id: toastId,
        message: `¡LOGRO DESBLOQUEADO!\n"${name}" (+${reward} Or)\n${unlockMsg}`,
        emoji,
      };
      
      setActiveToasts(t => [...t, nextToast]);
      setTimeout(() => {
        setActiveToasts(t => t.filter(x => x.id !== toastId));
      }, 5500);

      try {
        playLevelUpSound();
      } catch (e) {}

      return nextAchs;
    });
  };

  // Metagame/Persistent Achievements Auto-Unlock Evaluator
  useEffect(() => {
    // 1. ACH_META_GOLD_5000: Acumula 5,000 monedas totales
    if (totalGold >= 5000 && !unlockedAchievements.includes('ACH_META_GOLD_5000')) {
      handleAchievementTriggered('ACH_META_GOLD_5000');
    }

    // 2. ACH_CHAMPION_10: Desbloquear 10 logros diferentes del juego
    const countOthers = unlockedAchievements.filter(id => id !== 'ACH_CHAMPION_10').length;
    if (countOthers >= 10 && !unlockedAchievements.includes('ACH_CHAMPION_10')) {
      handleAchievementTriggered('ACH_CHAMPION_10');
    }
  }, [totalGold, unlockedAchievements]);

  const buyMetaUpgrade = (key: keyof MetaUpgrades) => {
    const currentLevel = metaUpgrades[key] || 0;
    if (currentLevel >= 10) return; // cap at level 10

    let baseCost = 100;
    if (key === 'base_damage_level') baseCost = 120;
    if (key === 'magnet_level') baseCost = 80;

    const cost = baseCost * Math.pow(currentLevel + 1, 2);
    if (totalGold < cost) return;

    const nextGold = totalGold - cost;
    const nextUpgrades = {
      ...metaUpgrades,
      [key]: currentLevel + 1,
    };

    setTotalGold(nextGold);
    setMetaUpgrades(nextUpgrades);
    saveUserProfileState(nextGold, unlockedAchievements, nextUpgrades);

    try {
      playLevelUpSound();
    } catch(e) {}
  };

  // Update high scores on finish
  const updateHighScores = (kills: number, level: number, time: number) => {
    const pkills = Math.max(highScores.kills, kills);
    const plevel = Math.max(highScores.level, level);
    const ptime = Math.max(highScores.time, time);

    localStorage.setItem('emoji_surv_kills', pkills.toString());
    localStorage.setItem('emoji_surv_level', plevel.toString());
    localStorage.setItem('emoji_surv_time', ptime.toString());

    setHighScores({ kills: pkills, level: plevel, time: ptime });
  };

  const handleMuteToggle = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    setAudioMute(nextMute);
  };

  const startGame = (charToStart: Character) => {
    setSelectedCharacter(charToStart);

    const allKeys: UpgradeAction[] = [
      'filo_basico', 'fuego_rapido', 'garlic_shield', 'relampago', 'boomerang',
      'espadas_voladoras', 'proyectiles_hielo', 'veneno_toxico', 'granada_area',
      'chispa_inicial', 'nova_incineradora', 'muro_llamas', 'esquirla_gelida',
      'tormenta_granizo', 'crio_escudo', 'chispazo_encadenado', 'aura_induccion',
      'sobrecarga_bateria', 'dardo_toxico', 'gas_miasmatico', 'catalizador_toxinas',
      'micro_singularidad', 'agujero_negro', 'fisura_inestable', 'saeta_almica',
      'segador_almas', 'festin_alla', 'adrenalina', 'vendaje', 'escudo_repulsivo',
      'daga_contrabando', 'pergamino_reciclaje', 'iman', 'regen', 'speed_up',
      'high_damage', 'max_hp'
    ];

    const initialCounts: Record<UpgradeAction, number> = {} as any;
    const initialUpgrades: Record<UpgradeAction, number> = {} as any;

    allKeys.forEach(key => {
      initialCounts[key] = 0;
      initialUpgrades[key] = 0;
    });

    charToStart.startingDeckList.forEach(actionId => {
      initialCounts[actionId] = (initialCounts[actionId] || 0) + 1;
      initialUpgrades[actionId] = 1;
    });

    setOwnedCardCounts(initialCounts);
    setPlayerUpgrades(initialUpgrades);

    // Reset purchased skill nodes
    setPurchasedSkills({});
    setCanvasXpToSync(-1);
    setActiveShuffleSkills([]);

    // Reset player relics
    setPlayerRelics({
      gema_magnetica: 0,
      ritual_rapido: 0,
      corazon_dorado: 0,
      guantelete_fuerza: 0,
      botas_mercurio: 0,
    } as any);

    setMoveDirection({ dx: 0, dy: 0 });
    setRecentGoldEarned(0);
    setRecentAchievementsUnlocked([]);
    setGameState('PLAYING');
  };

  const handleLevelUpRequested = (options: UpgradeOption[]) => {
    setLevelUpOptions(options);
    setGameState('LEVEL_UP');
  };

  const handleOpenGodAltar = (xp: number, level: number, activeWeapons: UpgradeAction[]) => {
    setAltarXp(xp);
    setAltarLevel(level);
    setAltarOwnedCards(activeWeapons);
    setGameState('GOD_ALTAR');
  };

  const handleOpenShuffleAltar = () => {
    setGameState('SHUFFLE_ALTAR');
  };

  const handleSelectShuffleSkill = (skillId: string) => {
    if (!activeShuffleSkills.includes(skillId)) {
      setActiveShuffleSkills(prev => [...prev, skillId]);
    }
    setGameState('PLAYING');
    try {
      playLevelUpSound();
    } catch (e) {}
  };

  const handleBuySkill = (nodeId: string, cost: number) => {
    setAltarXp(prev => {
      const nextXp = prev - cost;
      setCanvasXpToSync(nextXp);
      return nextXp;
    });
    setPurchasedSkills(prev => ({
      ...prev,
      [nodeId]: true,
    }));

    // Find which card this node belongs to and increment its playerUpgrades level!
    let foundActionId: UpgradeAction | null = null;
    for (const [actionId, nodes] of Object.entries(CARD_SKILL_TREES)) {
      if (nodes.some(n => n.id === nodeId)) {
        foundActionId = actionId as UpgradeAction;
        break;
      }
    }

    if (foundActionId) {
      setPlayerUpgrades(prev => {
        const currentLvl = prev[foundActionId!] || 1;
        return {
          ...prev,
          [foundActionId!]: Math.min(5, currentLvl + 1), // Raise level (cap at 5)
        };
      });
    }
  };

  const handleCloseGodAltar = () => {
    setGameState('PLAYING');
    // Clear sync variable after closing
    setCanvasXpToSync(-1);
  };

  const handleUpgradeSelected = (id: UpgradeAction | RelicId) => {
    if (id === 'gema_magnetica' || id === 'ritual_rapido' || id === 'corazon_dorado' || id === 'guantelete_fuerza' || id === 'botas_mercurio') {
      setPlayerRelics(prev => ({
        ...prev,
        [id]: (prev[id] || 0) + 1,
      }));
    } else {
      // Adding/acquiring a weapon card increases its duplicate count in deck
      setOwnedCardCounts(prev => ({
        ...prev,
        [id]: (prev[id] || 0) + 1,
      }));
      // Only set to level 1 if player does not have any level yet
      setPlayerUpgrades(prev => {
        const currentLvl = prev[id] || 0;
        if (currentLvl === 0) {
          return {
            ...prev,
            [id]: 1,
          };
        }
        return prev;
      });
    }
    // Return back to gameplay
    setGameState('PLAYING');
  };

  const handleGameOver = (kills: number, level: number, time: number) => {
    playGameOverSound();
    setGameStats({ kills, level, time });
    updateHighScores(kills, level, time);
    
    // Compute reward gold: 1 gold per kill (no win bonus)
    const runGold = kills * 1;
    setRecentGoldEarned(runGold);
    setTotalGold(prev => {
      const nextGold = prev + runGold;
      saveUserProfileState(nextGold, unlockedAchievements, metaUpgrades);
      return nextGold;
    });

    setGameState('GAME_OVER');
  };

  const handleWin = (kills: number, level: number, time: number) => {
    playWinSound();
    setGameStats({ kills, level, time });
    updateHighScores(kills, level, time);

    // Compute reward gold: 1 gold per kill + 200 victory gold bonus
    const runGold = kills * 1 + 200;
    setRecentGoldEarned(runGold);
    setTotalGold(prev => {
      const nextGold = prev + runGold;
      saveUserProfileState(nextGold, unlockedAchievements, metaUpgrades);
      return nextGold;
    });

    setGameState('WIN');
  };

  const formatSecs = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}m ${remaining}s`;
  };

  return (
    <div id="game-container" className="w-[100vw] h-[100vh] relative select-none flex flex-col justify-between overflow-hidden bg-[#020617] text-[#f8fafc] font-sans">
      
      {/* Background Ambience particles */}
      <div className="absolute inset-0 bg-radial from-cyan-950/15 via-transparent to-transparent pointer-events-none z-0"></div>

      {/* STAGE MAIN ROUTER */}

      {gameState === 'MENU' && (
        <div id="menu-screen" className="flex-1 flex flex-col items-center justify-center p-6 relative z-10 select-none max-w-xl mx-auto w-full text-center">
          
          {/* Main Title Badge */}
          <div className="mb-6 select-none animate-float">
            <span className="text-[10px] font-mono tracking-widest text-cyan-400 font-bold uppercase bg-cyan-950/40 border-2 border-cyan-400/20 px-4 py-1.5 rounded-none">
              MVP • SOBREVIVIENTES DE EMOJIS
            </span>
            <h1 className="text-4xl md:text-6xl lg:text-[76px] font-display font-black tracking-tighter mt-6 text-white uppercase leading-[0.9] select-none">
              EMOJI <span className="text-transparent" style={{ WebkitTextStroke: '2px #22d3ee' }}>SURVIVORS</span>
            </h1>
          </div>

          <p className="text-slate-400 text-xs sm:text-sm max-w-sm mb-8 leading-relaxed font-semibold">
            Consigue cristalitos de poder, sube de rango y desbloquea mutaciones cibernéticas letales para sobrevivir a emojis rebeldes.
          </p>

          <div className="w-full flex flex-col gap-3 mb-10 max-w-md">
            <button
              id="btn-play-game"
              onClick={() => setGameState('CHARACTER_SELECT')}
              className="w-full py-4 px-6 rounded-none bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-bold text-sm uppercase tracking-[0.25em] flex items-center justify-center gap-2.5 transition-all duration-200 border-2 border-cyan-200 cursor-pointer shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:shadow-[0_0_35px_rgba(34,211,238,0.6)]"
            >
              <Play className="w-4 h-4 fill-slate-950 stroke-none animate-pulse" />
              Comenzar Supervivencia
            </button>

            <button
              id="btn-open-meta-shop"
              onClick={() => setGameState('META_SHOP')}
              className="w-full py-3.5 px-6 rounded-none bg-indigo-950/40 border-2 border-indigo-500/40 hover:border-indigo-400 hover:bg-indigo-950/60 text-indigo-200 hover:text-white font-mono font-bold text-xs uppercase tracking-[0.15em] flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Award className="w-4 h-4 text-indigo-400 animate-pulse" />
              Tienda Cibernética ({totalGold} 🪙)
            </button>

            <button
              id="btn-open-encyclopedia"
              onClick={() => setGameState('ENCYCLOPEDIA')}
              className="w-full py-3.5 px-6 rounded-none bg-slate-900 border-2 border-slate-800 hover:border-yellow-500 hover:bg-slate-850 text-slate-300 hover:text-white font-mono font-bold text-xs uppercase tracking-[0.15em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-yellow-400" />
              Ver Enciclopedia [Misiones]
            </button>

            <button
              id="btn-toggle-instructions"
              onClick={() => setShowInstructions(!showInstructions)}
              className="w-full py-3.5 px-6 rounded-none bg-slate-900 border-2 border-slate-800 hover:border-slate-700 hover:bg-slate-850 text-slate-300 hover:text-white font-mono font-bold text-xs uppercase tracking-[0.15em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-cyan-400" />
              ¿Cómo Jugar?
            </button>
          </div>

          {/* Guidelines info drawer */}
          {showInstructions && (
            <div id="instructions-box" className="w-full max-w-md mb-8 rounded-none bg-slate-950 border-2 border-slate-900 p-6 text-left text-xs text-slate-400 space-y-4 animate-float">
              <div className="flex gap-3 items-start">
                <div className="p-1 px-2.5 border border-cyan-500/20 bg-cyan-950/25 text-cyan-400 font-black font-mono shrink-0">1</div>
                <p>
                  <strong className="text-white font-black uppercase tracking-wider block mb-0.5">Controles de Movimiento</strong>
                  Usa las teclas <strong className="text-cyan-400 font-mono">W-A-S-D</strong> o las <strong className="text-cyan-400 font-mono">Flechas</strong>. En móviles, arrastra en la <strong className="text-cyan-400 font-mono">zona izquierda</strong> para controlar el joystick virtual.
                </p>
              </div>

              <div className="flex gap-3 items-start">
                <div className="p-1 px-2.5 border border-yellow-500/20 bg-yellow-950/25 text-yellow-400 font-black font-mono shrink-0">2</div>
                <p>
                  <strong className="text-white font-black uppercase tracking-wider block mb-0.5">Armas Automáticas</strong>
                  Todo tu arsenal ataca y dispara <strong className="text-yellow-400">automáticamente</strong>. Concéntrate rigurosamente en la evasión estratégica.
                </p>
              </div>

              <div className="flex gap-3 items-start">
                <div className="p-1 px-2.5 border border-emerald-500/20 bg-emerald-950/25 text-emerald-400 font-black font-mono shrink-0">3</div>
                <p>
                  <strong className="text-white font-black uppercase tracking-wider block mb-0.5">Evolución de Mutaciones</strong>
                  Recoge las gemas del suelo (🟢, 🔵, 🔴) para subir de rango. Al progresar el nivel, desbloqueas 3 mutaciones cibernéticas avanzadas en las cartas.
                </p>
              </div>

              <div className="flex gap-3 items-start">
                <div className="p-1 px-2.5 border border-purple-500/20 bg-purple-950/25 text-purple-400 font-black font-mono shrink-0">4</div>
                <p>
                  <strong className="text-white font-black uppercase tracking-wider block mb-0.5">Mazo Cuántico y Recargas</strong>
                  Tus armas se ejecutan de forma secuencial en una cola de <strong className="text-purple-400">5 slots</strong>. Cuando se agotan, tu pila de descarte se mezcla automáticamente. Esto produce una recarga tecnológica breve.
                </p>
              </div>

              <div className="flex gap-3 items-start">
                <div className="p-1 px-2.5 border border-amber-500/20 bg-amber-950/25 text-amber-400 font-black font-mono shrink-0">5</div>
                <p>
                  <strong className="text-white font-black uppercase tracking-wider block mb-0.5">Santuarios y Altar de Habilidades</strong>
                  Domina los <strong className="text-amber-400">Santuarios Activos</strong> permaneciendo dentro de ellos para liberar ráfagas, imanes de gemas o abrir portales cuánticos directos al legendario <strong className="text-amber-400">Altar de Habilidades</strong> permanente.
                </p>
              </div>

              <div className="flex gap-3 items-start">
                <div className="p-1 px-2.5 border border-red-500/20 bg-red-950/25 text-red-400 font-black font-mono shrink-0">6</div>
                <p>
                  <strong className="text-white font-black uppercase tracking-wider block mb-0.5">Reacciones Elementales</strong>
                  Combina elementos (<strong className="text-orange-400">Fuego</strong>, <strong className="text-sky-400">Hielo</strong>, <strong className="text-yellow-400">Rayo</strong>, <strong className="text-lime-400">Veneno</strong>, <strong className="text-violet-400">Vacío</strong>, <strong className="text-indigo-300">Espectral</strong>) sobre un mismo enemigo para causar brutales combos de daño como la <em className="text-white not-italic font-bold">Mitigación Térmica</em> o la <em className="text-white not-italic font-bold">Combustión Química</em>.
                </p>
              </div>
            </div>
          )}

          {/* High Score Panel */}
          {highScores.kills > 0 && (
            <div id="record-panel" className="w-full max-w-md bg-slate-950/60 border-2 border-slate-900 p-5 rounded-none">
              <div className="flex items-center justify-center gap-2 text-amber-500 font-black text-[10px] uppercase tracking-[0.2em] mb-4">
                <Trophy className="w-4 h-4 text-amber-500" />
                Récord Personal Actual
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-slate-900 border border-slate-850 py-3 rounded-none">
                  <span className="block text-[8.5px] text-slate-500 font-black uppercase tracking-wider mb-1">Tiempo</span>
                  <strong className="text-slate-200 font-mono text-sm">{formatSecs(highScores.time)}</strong>
                </div>
                <div className="bg-slate-900 border border-slate-850 py-3 rounded-none">
                  <span className="block text-[8.5px] text-slate-500 font-black uppercase tracking-wider mb-1">Eliminados</span>
                  <strong className="text-slate-200 font-mono text-sm">{highScores.kills}</strong>
                </div>
                <div className="bg-slate-900 border border-slate-850 py-3 rounded-none">
                  <span className="block text-[8.5px] text-slate-500 font-black uppercase tracking-wider mb-1 font-mono">Nivel</span>
                  <strong className="text-slate-200 font-mono text-sm">LV.{highScores.level}</strong>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* CHARACTER SELECTION SCREEN */}
      {gameState === 'CHARACTER_SELECT' && (
        <div id="character-select-screen" className="flex-1 flex flex-col justify-start overflow-y-auto p-4 sm:p-8 z-10 select-none max-w-4xl mx-auto w-full">
          {/* Header */}
          <div className="text-center mb-8 mt-2 animate-feed border-b-2 border-slate-900 pb-5">
            <span className="text-[10px] font-mono tracking-widest text-[#22d3ee] font-bold uppercase bg-cyan-950/40 border border-cyan-500/20 px-3 py-1">
              ORBE DEL DESTINO • ELIGE TU SUPERVIVIENTE
            </span>
            <h2 className="text-3xl sm:text-5xl font-display font-black tracking-tighter mt-4 text-white uppercase leading-none">
              SELECCIÓN DE HÉROE
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-3 font-semibold max-w-lg mx-auto">
              Cada personaje comienza con su propio conjunto de armas iniciales calibradas y multiplicadores de atributos únicos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Left Col: Hero Cards Selection (Span 5) */}
            <div className="md:col-span-5 flex flex-col gap-3">
              <span className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest block mb-1">supervivientes disponibles:</span>
              {CHARACTERS.map(char => {
                const isCurrent = selectedCharacter.id === char.id;
                const isLocked = char.unlockRequirement && !unlockedAchievements.includes(char.unlockRequirement);
                return (
                  <button
                    key={char.id}
                    onClick={() => setSelectedCharacter(char)}
                    className={`w-full text-left p-4 rounded-none border-2 transition-all duration-200 cursor-pointer ${
                      isCurrent 
                        ? 'bg-slate-900 border-2 text-white shadow-[0_0_15px_rgba(34,211,238,0.2)]' 
                        : isLocked
                        ? 'bg-slate-950/20 border-slate-950/80 text-slate-600 hover:text-slate-500 opacity-60'
                        : 'bg-slate-950/50 border-slate-900 text-slate-400 hover:border-slate-800 hover:bg-slate-950/80'
                    }`}
                    style={{ borderLeftColor: isCurrent ? char.color : undefined, borderLeftWidth: isCurrent ? '6px' : undefined }}
                  >
                    <div className="flex items-center gap-3.5">
                      <div 
                        className="w-11 h-11 flex items-center justify-center text-xl rounded-none border"
                        style={{ 
                          backgroundColor: isLocked ? '#1e293b10' : `${char.color}15`, 
                          borderColor: isLocked ? '#33415540' : `${char.color}35`, 
                          color: isLocked ? '#64748b' : char.color 
                        }}
                      >
                        {isLocked ? '🔒' : char.emoji}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center">
                          <h3 className="font-display font-black text-xs uppercase tracking-wider leading-tight">
                            {isLocked ? 'Clase Bloqueada' : char.name.split(',')[0]}
                          </h3>
                          {isLocked && <span className="text-[8px] font-mono font-bold bg-red-950/60 text-red-400 px-1.5 py-0.5 border border-red-900/30">BLOQUEADO</span>}
                        </div>
                        <span className="text-[10px] text-slate-500 block font-mono font-bold mt-1 uppercase" style={{ color: isCurrent && !isLocked ? char.color : undefined }}>
                          {isLocked ? 'Completa logro para revelar' : char.name.split(',')[1]}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Col: Character Sheet Details (Span 7) */}
            <div className="md:col-span-7 bg-slate-950 border-2 border-slate-900 p-5 sm:p-6 rounded-none flex flex-col h-full justify-between">
              <div>
                <div className="flex justify-between items-center border-b border-slate-900 pb-4 mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl animate-float">{selectedCharacter.emoji}</span>
                    <div>
                      <h3 className="text-lg font-display font-black tracking-tight text-white uppercase leading-none text-transparent bg-clip-text bg-gradient-to-r from-white" style={{ backgroundImage: `linear-gradient(to right, #ffffff, ${selectedCharacter.color})` }}>
                        {selectedCharacter.name}
                      </h3>
                      <p className="text-[10px] font-mono text-slate-500 font-bold mt-1.5 uppercase">CLASE CLASIFICADA PARA SELECCIÓN</p>
                    </div>
                  </div>
                </div>

                <p className="text-slate-400 text-xs leading-relaxed mb-6 font-semibold bg-slate-900/40 p-3.5 border border-slate-900">
                  {selectedCharacter.description}
                </p>

                {/* Attributes Radar Bars */}
                <div className="space-y-3.5 mb-6">
                  <span className="text-[9.5px] font-mono text-[#22d3ee] font-black uppercase tracking-widest block mb-1">Atributos de Combate Iniciales:</span>
                  
                  {/* hp bar */}
                  <div>
                    <div className="flex justify-between text-[11px] font-mono mb-1 font-bold">
                      <span className="text-slate-400">PUNTOS DE SALUD (HP):</span>
                      <strong className="text-slate-200">{selectedCharacter.startingStats.maxHp} HP</strong>
                    </div>
                    <div className="w-full h-2 bg-slate-900 border border-slate-800">
                      <div 
                        className="h-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${Math.min(100, (selectedCharacter.startingStats.maxHp / 200) * 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* speed bar */}
                  <div>
                    <div className="flex justify-between text-[11px] font-mono mb-1 font-bold">
                      <span className="text-slate-400">VELOCIDAD TÁCTICA:</span>
                      <strong className="text-slate-200">LV.{selectedCharacter.startingStats.speed.toFixed(1)}</strong>
                    </div>
                    <div className="w-full h-2 bg-slate-900 border border-slate-800">
                      <div 
                        className="h-full bg-cyan-400 transition-all duration-300"
                        style={{ width: `${(selectedCharacter.startingStats.speed / 4.0) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* damage bar */}
                  <div>
                    <div className="flex justify-between text-[11px] font-mono mb-1 font-bold">
                      <span className="text-slate-400">MULTIPLICADOR DE IMPACTO:</span>
                      <strong className="text-slate-200">x{(selectedCharacter.startingStats.damageMultiplier).toFixed(2)}</strong>
                    </div>
                    <div className="w-full h-2 bg-slate-900 border border-slate-800">
                      <div 
                        className="h-full bg-rose-500 transition-all duration-300"
                        style={{ width: `${((selectedCharacter.startingStats.damageMultiplier - 0.70) / 0.8) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Starting Deck List */}
                <div className="mb-6">
                  <span className="text-[9.5px] font-mono text-[#22d3ee] font-black uppercase tracking-widest block mb-2">Mazo Inicial (5 Cartas Clave):</span>
                  <div className="flex flex-wrap gap-2">
                    {selectedCharacter.startingDeckList.map((actionId, index) => {
                      // Lookup readable details
                      const details = {
                        fuego_basico: { name: 'Fisura Ígnea', emoji: '🔥', b: 'bg-red-950/40 text-red-400 border-red-900/50' },
                        fuego_rapido: { name: 'Fuego Rápido', emoji: '🔫', b: 'bg-orange-950/40 text-orange-400 border-orange-900/50' },
                        garlic_shield: { name: 'Escudo de Ajo', emoji: '🧄', b: 'bg-slate-950/40 text-slate-400 border-slate-900/50' },
                        relampago: { name: 'Tormenta de Rayos', emoji: '⚡', b: 'bg-yellow-950/40 text-yellow-400 border-yellow-900/50' },
                        boomerang: { name: 'Búmeran Astral', emoji: '🪃', b: 'bg-cyan-950/40 text-cyan-400 border-cyan-900/50' },
                        espadas_voladoras: { name: 'Hojas Danzantes', emoji: '⚔️', b: 'bg-slate-900 text-amber-500 border-slate-800/50' },
                        proyectiles_hielo: { name: 'Proyectiles Hielo', emoji: '❄️', b: 'bg-sky-950/40 text-sky-400 border-sky-400/30' },
                        veneno_toxico: { name: 'Hongo Miasmático', emoji: '🧪', b: 'bg-lime-950/40 text-lime-400 border-lime-400/30' },
                        granada_area: { name: 'Bomba Vacío', emoji: '💣', b: 'bg-rose-950/40 text-rose-400 border-rose-400/30' },
                        chispa_inicial: { name: 'Chispa Erática', emoji: '✨', b: 'bg-orange-950/40 text-orange-300 border-orange-900/50' },
                        nova_incineradora: { name: 'Detonación Calórica', emoji: '💥', b: 'bg-red-950 text-orange-400 border-red-500/20' },
                        muro_llamas: { name: 'Muro de Llamas', emoji: '🔥', b: 'bg-red-950/50 text-red-200 border-red-500/10' },
                        esquirla_gelida: { name: 'Esquirla Gélida', emoji: '💎', b: 'bg-sky-950 text-sky-300 border-sky-500/20' },
                        tormenta_granizo: { name: 'Tormenta Granizo', emoji: '🌨️', b: 'bg-blue-950 text-blue-305 border-blue-500/20' },
                        crio_escudo: { name: 'Crio Escudo', emoji: '🛡️', b: 'bg-teal-950 text-teal-300 border-teal-500/20' },
                        chispazo_encadenado: { name: 'Chispazo Rápido', emoji: '🔌', b: 'bg-yellow-950 text-yellow-300 border-yellow-500/20' },
                        aura_induccion: { name: 'Aura Inducción', emoji: '🔋', b: 'bg-yellow-950/60 text-yellow-400 border-yellow-500/30' },
                        sobrecarga_bateria: { name: 'Super Hipercarga', emoji: '⚙️', b: 'bg-amber-950 text-amber-300 border-amber-500/20' },
                        dardo_toxico: { name: 'Dardo Químico', emoji: '💉', b: 'bg-lime-950 text-lime-300 border-lime-500/20' },
                        gas_miasmatico: { name: 'Gas Miasmático', emoji: '💨', b: 'bg-green-950 text-green-300 border-green-900/20' },
                        catalizador_toxinas: { name: 'Saturación Ácida', emoji: '☣️', b: 'bg-green-950 text-emerald-400 border-emerald-500/20' },
                        micro_singularidad: { name: 'Lazo Gravedad', emoji: '🕳️', b: 'bg-purple-950 text-purple-300 border-purple-500/20' },
                        agujero_negro: { name: 'Agujero Negro', emoji: '🌑', b: 'bg-purple-900 text-purple-200 border-purple-800/20' },
                        fisura_inestable: { name: 'Fisura Inestable', emoji: '🌋', b: 'bg-purple-950 text-pink-400 border-pink-500/20' },
                        saeta_almica: { name: 'Saeta Espectral', emoji: '👻', b: 'bg-indigo-950 text-indigo-300 border-indigo-500/20' },
                        segador_almas: { name: 'Sable Segador', emoji: '💀', b: 'bg-slate-900 text-rose-300 border-rose-500/20' },
                        festin_alla: { name: 'Festín Espectral', emoji: '🔮', b: 'bg-fuchsia-950 text-fuchsia-300 border-fuchsia-500/20' },
                        filo_basico: { name: 'Corte Rúnico', emoji: '🗡️', b: 'bg-blue-950 text-sky-200 border-blue-900/50' },
                        adrenalina: { name: 'Inyección Adrenalina', emoji: '🚀', b: 'bg-pink-950 text-pink-300 border-pink-500/20' },
                        vendaje: { name: 'Vendaje de Campo', emoji: '🩹', b: 'bg-emerald-950 text-emerald-300 border-emerald-500/20' },
                        escudo_repulsivo: { name: 'Escudo Repulsor', emoji: '🛡️', b: 'bg-gray-950 text-gray-300 border-gray-800/20' },
                        daga_contrabando: { name: 'Daga Contrabando', emoji: '🗡️', b: 'bg-stone-900 text-stone-300 border-stone-800/20' },
                        pergamino_reciclaje: { name: 'Recompilación', emoji: '📜', b: 'bg-amber-950/20 text-amber-300 border-amber-900/20' },
                      }[actionId] || { name: actionId, emoji: '🃏', b: 'bg-slate-900 text-slate-300 border-slate-800' };

                      return (
                        <div 
                          key={`${actionId}-${index}`}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 border font-mono text-[10px] font-semibold tracking-wide uppercase ${details.b}`}
                        >
                          <span>{details.emoji}</span>
                          <span>{details.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Confirm Actions Row */}
              <div className="flex flex-col gap-3 mt-4 border-t border-slate-900 pt-4">
                {(() => {
                  const isLocked = selectedCharacter.unlockRequirement && !unlockedAchievements.includes(selectedCharacter.unlockRequirement);
                  if (isLocked) {
                    const reqAch = ACHIEVEMENTS.find(a => a.id === selectedCharacter.unlockRequirement);
                    const prog = selectedCharacter.unlockRequirement ? getAchievementProgress(selectedCharacter.unlockRequirement) : { value: 0, text: 'No disponible' };
                    return (
                      <div className="w-full text-center p-5 border-2 border-dashed border-red-900/60 bg-red-950/20 text-red-400 font-mono text-[11px] font-black tracking-wider uppercase">
                        <div className="flex items-center justify-center gap-1 text-red-500 mb-1 font-mono font-black animate-pulse">
                          <span>🔒</span> HÉROE BLOQUEADO: REQUIERE LOGRO
                        </div>
                        <div className="text-white text-[13px] font-sans mt-0.5 font-bold">
                          "{reqAch?.name || selectedCharacter.unlockRequirement}"
                        </div>
                        <div className="text-slate-400 text-[10.5px] lowercase normal-case font-medium mt-1 leading-normal">
                          ({reqAch?.description})
                        </div>

                        {/* Beautiful progress indicator */}
                        <div className="mt-4 p-3 bg-slate-950/40 border border-red-900/40 text-left">
                          <div className="flex justify-between items-center text-[9px] font-mono font-bold text-slate-400 mb-1.5">
                            <span>PROGRESO DEL RETO:</span>
                            <span className="text-red-400 font-mono font-black">{prog.text}</span>
                          </div>
                          <div className="w-full h-3 bg-slate-950 border border-slate-900 p-0.5 relative rounded-none">
                            <div 
                              className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 transition-all duration-500"
                              style={{ width: `${prog.value}%` }}
                            />
                            {/* Glass overlay shine lines */}
                            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
                          </div>
                          <div className="text-right text-[8.5px] font-mono text-slate-500 mt-1 uppercase font-semibold">
                            {Math.round(prog.value)}% para desbloquear
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <button
                      id="btn-confirm-character"
                      onClick={() => startGame(selectedCharacter)}
                      className="w-full py-4 text-center font-display font-black text-xs uppercase tracking-[0.2em] transition-all border-2 cursor-pointer text-slate-950 hover:bg-[#a5f3fc]"
                      style={{ backgroundColor: selectedCharacter.color, borderColor: selectedCharacter.color, boxShadow: `0 0 25px ${selectedCharacter.color}35` }}
                    >
                      Confirmar Selección de {selectedCharacter.name.split(',')[0]}
                    </button>
                  );
                })()}
                <button
                  id="btn-cancel-character-selection"
                  onClick={() => setGameState('MENU')}
                  className="w-full py-3 border border-slate-850 hover:border-slate-755 text-slate-400 font-mono text-xs uppercase tracking-wider text-center cursor-pointer mb-2"
                >
                  Volver al Menú Anterior
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GAMEPLAY OVERLAY CONTROLLER FOR TOUCH AND VISUAL FEEDBACKS */}
      {(gameState === 'PLAYING' || gameState === 'LEVEL_UP' || gameState === 'PAUSE' || gameState === 'GOD_ALTAR' || gameState === 'SHUFFLE_ALTAR') && (
        <React.Fragment>
          {/* Main engine game loop canvas */}
          <GameCanvas
            gameState={gameState}
            setGameState={setGameState}
            playerUpgrades={playerUpgrades}
            playerRelics={playerRelics}
            ownedCardCounts={ownedCardCounts}
            purchasedSkills={purchasedSkills}
            canvasXpToSync={canvasXpToSync}
            onOpenGodAltar={handleOpenGodAltar}
            onOpenShuffleAltar={handleOpenShuffleAltar}
            activeShuffleSkills={activeShuffleSkills}
            onLevelUp={handleLevelUpRequested}
            onGameOver={handleGameOver}
            onWin={handleWin}
            moveDirection={moveDirection}
            metaUpgrades={metaUpgrades}
            onAchievementsTriggered={handleAchievementTriggered}
            selectedCharacter={selectedCharacter}
          />

          {/* Floating Action Menu (Mute & Pause) */}
          <div className="absolute top-24 right-4 z-40 flex items-center gap-2 pointer-events-auto">
            {/* Audio Toggle button */}
            <button
              id="btn-sound-toggle"
              onClick={handleMuteToggle}
              className="p-3 bg-slate-950/90 hover:bg-slate-900 border-2 border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-none shadow-lg transition-colors cursor-pointer pointer-events-auto"
              title={isMuted ? "Quitar Silencio" : "Silenciar"}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
            </button>
            
            {/* Pause button */}
            <button
              id="btn-pause"
              onClick={() => setGameState(gameState === 'PLAYING' ? 'PAUSE' : 'PLAYING')}
              className="p-3 bg-slate-950/90 hover:bg-slate-900 border-2 border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-none shadow-lg transition-colors cursor-pointer pointer-events-auto"
              title="Pausar Combate"
            >
              <Pause className="w-4 h-4 text-cyan-400" />
            </button>
          </div>

          {/* Touch Screen Joystick (Active only on Touch Drag) */}
          <Joystick onMovement={setMoveDirection} />
          
          {/* Active Level Up selection overlay */}
          {gameState === 'LEVEL_UP' && (
            <AbilitySelector
              options={levelUpOptions}
              onSelect={handleUpgradeSelected}
            />
          )}

          {/* Active God Altar Skill Tree selection overlay */}
          {gameState === 'GOD_ALTAR' && (
            <GodAltarModal
              playerXp={altarXp}
              playerLevel={altarLevel}
              ownedCards={altarOwnedCards}
              purchasedSkills={purchasedSkills}
              onBuySkill={handleBuySkill}
              onClose={handleCloseGodAltar}
            />
          )}

          {/* Active Shuffle Altar Selection overlay */}
          {gameState === 'SHUFFLE_ALTAR' && (
            <ShuffleAltarModal
              activeSkills={activeShuffleSkills}
              onSelect={handleSelectShuffleSkill}
              onClose={() => setGameState('PLAYING')}
            />
          )}

          {/* Active Manual Pause Menu overlay */}
          {gameState === 'PAUSE' && (
            <div id="pause-overlay" className="absolute inset-0 bg-[#020617]/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4">
              <div className="bg-slate-900 border-4 border-slate-800 p-8 rounded-none max-w-sm w-full text-center shadow-2xl">
                <h3 className="text-3xl font-black tracking-tight uppercase text-white mb-2 italic">COMBATE PAUSADO</h3>
                <p className="text-xs text-slate-400 font-mono mb-8 uppercase tracking-[0.2em]">RECUPERA EL ALIENTO Y VUELVE A LA HORDA.</p>
                <div className="flex flex-col gap-3">
                  <button
                    id="btn-resume-game"
                    onClick={() => setGameState('PLAYING')}
                    className="py-3.5 px-5 rounded-none bg-cyan-400 hover:bg-cyan-300 font-black text-slate-950 text-xs uppercase tracking-wider cursor-pointer shadow-lg transition-transform hover:scale-102"
                  >
                    Reanudar Juego
                  </button>
                  <button
                    id="btn-menu-from-pause"
                    onClick={() => setGameState('MENU')}
                    className="py-3.5 px-5 rounded-none bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-black uppercase tracking-wider border-2 border-slate-800 cursor-pointer"
                  >
                    Salir al Menú Principal
                  </button>
                </div>
              </div>
            </div>
          )}
        </React.Fragment>
      )}

      {/* GAME OVER CARD OVERLAY */}
      {gameState === 'GAME_OVER' && (
        <div id="game-over-screen" className="absolute inset-0 bg-[#020617]/95 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md w-full animate-float">
            
            <div className="w-16 h-16 bg-red-950/40 border-2 border-red-500/30 text-rose-500 rounded-none flex items-center justify-center mx-auto mb-6">
              <Skull className="w-8 h-8" />
            </div>

            <h2 className="text-[44px] md:text-[54px] font-black italic leading-[0.9] tracking-tighter text-white uppercase mb-2">
              GAME <span className="text-transparent" style={{ WebkitTextStroke: '2.5px #f43f5e' }}>OVER</span>
            </h2>
            <p className="text-[10px] font-black tracking-[0.25em] text-rose-500 uppercase mb-8">Has sucumbido ante el poder de la horda de emojis.</p>

            {/* Scorecard Stats block */}
            <div className="bg-slate-900 rounded-none border-2 border-slate-800 p-6 mb-8 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
                <span className="text-slate-400 font-black uppercase text-[10px] tracking-wider">TIEMPO SOBREVIVIDO</span>
                <strong className="text-white font-mono text-sm font-black">{formatSecs(gameStats.time)}</strong>
              </div>
              <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
                <span className="text-slate-400 font-black uppercase text-[10px] tracking-wider">EMOJIS DESTRUIDOS</span>
                <strong className="text-white font-mono text-sm font-black">{gameStats.kills}</strong>
              </div>
              <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
                <span className="text-slate-400 font-black uppercase text-[10px] tracking-wider">NIVEL ALCANZADO</span>
                <strong className="text-cyan-400 font-mono text-sm font-black">LVL {gameStats.level}</strong>
              </div>
              <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
                <span className="text-slate-400 font-black uppercase text-[10px] tracking-wider">MONEDAS OBTENIDAS</span>
                <strong className="text-yellow-400 font-mono text-sm font-black">🪙 +{recentGoldEarned}</strong>
              </div>
              <div className="text-left">
                <span className="text-slate-500 font-black uppercase text-[9px] tracking-wider block mb-1">LOGROS DE ESTA PARTIDA:</span>
                {recentAchievementsUnlocked.length === 0 ? (
                  <span className="text-slate-500 text-xs italic font-semibold">Ninguno</span>
                ) : (
                  <div className="flex flex-wrap gap-2 mt-1">
                    {recentAchievementsUnlocked.map(achId => {
                      let label = '🏆 LOGRO';
                      if (achId === 'ACH_FIRST_BLOOD') label = '🩸 Primera Sangre';
                      if (achId === 'ACH_ELEMENTAL_MASTER') label = '🧪 Maestro Elemental';
                      if (achId === 'ACH_TURRET_MODE') label = '🏛️ Modo Torreta';
                      return (
                        <span key={achId} className="bg-indigo-950 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 text-[10px] font-mono uppercase font-black">
                          {label}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Actions button */}
            <div className="flex flex-col gap-3">
              <button
                id="btn-retry-game"
                onClick={() => startGame(selectedCharacter)}
                className="w-full py-4 px-6 rounded-none bg-red-500 hover:bg-red-400 font-black uppercase tracking-widest text-xs text-white flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all border-2 border-red-500 hover:scale-[1.02]"
              >
                <RotateCcw className="w-4 h-4" />
                Volver a Intentarlo
              </button>
              <button
                id="btn-menu-from-gameover"
                onClick={() => setGameState('MENU')}
                className="w-full py-3.5 px-6 rounded-none bg-slate-950 hover:bg-slate-900 border-2 border-slate-800 text-slate-400 hover:text-white font-black uppercase tracking-wider text-xs flex items-center justify-center cursor-pointer"
              >
                Volver al Menú Principal
              </button>
            </div>

          </div>
        </div>
      )}

      {/* GAME VICTORY CARD OVERLAY */}
      {gameState === 'WIN' && (
        <div id="win-screen" className="absolute inset-0 bg-[#020617]/98 backdrop-blur-lg z-50 flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md w-full animate-float">
            
            <div className="w-16 h-16 bg-amber-950/40 border-2 border-amber-400/30 text-amber-500 rounded-none flex items-center justify-center mx-auto mb-6">
              <Award className="w-8 h-8" />
            </div>

            <h2 className="text-[44px] md:text-[54px] font-black italic leading-[0.9] tracking-tighter text-white uppercase mb-2">
              VICTORY <span className="text-transparent" style={{ WebkitTextStroke: '2.5px #fbbf24' }}>ACHIEVED</span>
            </h2>
            <p className="text-[10px] font-black tracking-[0.25em] text-amber-400 uppercase mb-8">Has sobrevivido a la horda completa de 4 minutos.</p>

            {/* Scorecard Stats block */}
            <div className="bg-slate-900 rounded-none border-2 border-slate-800 p-6 mb-8 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
                <span className="text-slate-400 font-black uppercase text-[10px] tracking-wider">TIEMPO TOTAL</span>
                <strong className="text-white font-mono text-sm font-black">4:00 (O DESTRUCCIÓN MÁXIMA)</strong>
              </div>
              <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
                <span className="text-slate-400 font-black uppercase text-[10px] tracking-wider">EMOJIS ELIMINADOS</span>
                <strong className="text-cyan-400 font-mono text-sm font-black">{gameStats.kills}</strong>
              </div>
              <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
                <span className="text-slate-400 font-black uppercase text-[10px] tracking-wider">NIVEL FINAL</span>
                <strong className="text-yellow-400 font-mono text-sm font-black">LVL {gameStats.level}</strong>
              </div>
              <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
                <span className="text-slate-400 font-black uppercase text-[10px] tracking-wider">RECOMPENSA DE VICTORIA</span>
                <strong className="text-yellow-400 font-mono text-sm font-black">🪙 +{recentGoldEarned} (Bono de Victoria Incluido!)</strong>
              </div>
              <div className="text-left font-sans">
                <span className="text-slate-500 font-black uppercase text-[9px] tracking-wider block mb-1">LOGROS DE ESTA PARTIDA:</span>
                {recentAchievementsUnlocked.length === 0 ? (
                  <span className="text-slate-500 text-xs italic font-semibold">Ninguno</span>
                ) : (
                  <div className="flex flex-wrap gap-2 mt-1">
                    {recentAchievementsUnlocked.map(achId => {
                      let label = '🏆 LOGRO';
                      if (achId === 'ACH_FIRST_BLOOD') label = '🩸 Primera Sangre';
                      if (achId === 'ACH_ELEMENTAL_MASTER') label = '🧪 Maestro Elemental';
                      if (achId === 'ACH_TURRET_MODE') label = '🏛️ Modo Torreta';
                      return (
                        <span key={achId} className="bg-[#22d3ee]/10 text-[#22d3ee] border border-[#22d3ee]/20 px-2 py-0.5 text-[10px] font-mono uppercase font-black">
                          {label}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Victory actions */}
            <div className="flex flex-col gap-3">
              <button
                id="btn-win-replay"
                onClick={() => startGame(selectedCharacter)}
                className="w-full py-4 px-6 rounded-none bg-amber-400 hover:bg-amber-300 font-black text-slate-950 text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg cursor-pointer border-2 border-amber-200 hover:scale-[1.02]"
              >
                <RotateCcw className="w-4 h-4 fill-slate-950" />
                Nueva Partida
              </button>
              <button
                id="btn-win-menu"
                onClick={() => setGameState('MENU')}
                className="w-full py-3.5 px-6 rounded-none bg-slate-950 hover:bg-slate-900 border-2 border-slate-800 text-slate-400 hover:text-white font-black text-xs uppercase tracking-wider flex items-center justify-center cursor-pointer"
              >
                Ir al Menú Principal
              </button>
            </div>

          </div>
        </div>
      )}

      {gameState === 'ENCYCLOPEDIA' && (
        <EncyclopediaOverlay
          highScores={highScores}
          onClose={() => setGameState('MENU')}
        />
      )}

      {/* METAGAME PASSIVE SHOP OVERLAY */}
      {gameState === 'META_SHOP' && (
        <div id="meta-shop-screen" className="fixed inset-0 z-50 bg-[#020617]/98 backdrop-blur-md flex flex-col items-center justify-start overflow-y-auto p-4 sm:p-8 text-left">
          <div className="max-w-3xl w-full flex flex-col gap-6 my-auto py-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-indigo-950 pb-5 gap-4">
              <div>
                <span className="text-[9.5px] font-mono tracking-widest text-[#22d3ee] font-bold uppercase bg-indigo-950/40 border border-indigo-500/20 px-3 py-1 rounded-none">
                  NÚCLEO ADAPTATIVO • MEJORAS PERMANENTES
                </span>
                <h1 className="text-3xl sm:text-4xl font-display font-black tracking-tighter mt-3 text-white uppercase">
                  TIENDA CIBERNÉTICA
                </h1>
              </div>
              <div className="flex items-center gap-2 bg-indigo-950/60 border border-indigo-500/30 px-4 py-2 self-start sm:self-center">
                <span className="text-xs font-mono text-indigo-300">BALANCE:</span>
                <strong className="text-indigo-400 font-mono text-xl animate-pulse">🪙 {totalGold}</strong>
              </div>
            </div>

            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-2xl font-semibold -mt-2">
              Invierte las monedas acumuladas en tus misiones para aumentar tus estadísticas de partida permanentemente. El coste aumenta según el rango. (Límite Rango 10)
            </p>

            {/* Upgrades Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(['extra_health_level', 'base_damage_level', 'magnet_level'] as const).map(key => {
                const lvl = metaUpgrades[key] || 0;
                const isMax = lvl >= 10;
                
                let title = '';
                let desc = '';
                let icon = '❤️';
                let statBonus = '';
                let baseCost = 100;

                if (key === 'extra_health_level') {
                  title = 'VIDA CIBERNÉTICA';
                  desc = 'Aumenta tus puntos de resistencia vital de base.';
                  icon = '❤️';
                  statBonus = `+${lvl * 20} PS de HP Base`;
                  baseCost = 100;
                } else if (key === 'base_damage_level') {
                  title = 'NÚCLEO DE DAÑO';
                  desc = 'Aumenta permanentemente el daño de tu arsenal.';
                  icon = '⚡';
                  statBonus = `+${lvl * 10}% Mult. Daño`;
                  baseCost = 120;
                } else {
                  title = 'SENSOR MAGNÉTICO';
                  desc = 'Amplía el rango para absorber gemas del suelo.';
                  icon = '🌀';
                  statBonus = `+${lvl * 15}% Rango Imán`;
                  baseCost = 80;
                }

                const cost = baseCost * Math.pow(lvl + 1, 2);
                const canBuy = totalGold >= cost && !isMax;

                return (
                  <div key={key} className={`bg-slate-950 border-2 ${canBuy ? 'border-indigo-500/30 hover:border-indigo-500/60' : 'border-indigo-950/30'} p-5 transition-all flex flex-col justify-between h-full`}>
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-2xl">{icon}</span>
                        <div className="text-right">
                          <span className="text-[9px] font-mono text-slate-500 block">RANGO</span>
                          <strong className="text-xs font-mono text-white">LV.{lvl}/10</strong>
                        </div>
                      </div>

                      <h3 className="font-display font-black tracking-tight text-sm text-slate-200 mb-1 uppercase leading-none">{title}</h3>
                      <p className="text-[11px] text-slate-400 font-semibold mb-3 leading-relaxed mt-1.5">{desc}</p>
                    </div>

                    <div>
                      <div className="bg-slate-900 border border-slate-850 p-2 text-center text-xs font-mono mb-4">
                        <span className="text-[9px] text-slate-500 block">MEJORA ACTIVA</span>
                        <strong className="text-[#22d3ee] text-xs">{lvl > 0 ? statBonus : 'Ninguna'}</strong>
                      </div>

                      {/* Dots progress indicator */}
                      <div className="flex gap-1 justify-center mb-4">
                        {Array.from({ length: 10 }).map((_, i) => (
                          <div 
                            key={i} 
                            className={`w-1.5 h-1.5 ${i < lvl ? 'bg-[#22d3ee]' : 'bg-slate-800'}`} 
                          />
                        ))}
                      </div>

                      <button
                        onClick={() => buyMetaUpgrade(key)}
                        disabled={!canBuy}
                        className={`w-full py-2 font-mono text-xs font-black uppercase tracking-wider border-2 transition-all ${
                          isMax ? 'bg-indigo-950/20 border-indigo-950/40 text-indigo-500/30 cursor-not-allowed' :
                          canBuy ? 'bg-[#22d3ee] border-[#22d3ee] text-slate-950 hover:bg-[#a5f3fc] cursor-pointer shadow-md' :
                          'bg-slate-950 border-slate-900 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {isMax ? 'RANGO MÁXIMO' : `COMPRAR [🪙 ${cost}]`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Achievements Summary Panel */}
            <div className="bg-slate-950 border-2 border-indigo-950/40 p-5 mt-2">
              <h3 className="font-display font-black text-xs uppercase tracking-widest text-[#22d3ee] border-b border-indigo-950 pb-3 mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-450 text-amber-450" />
                  SISTEMA DE LOGROS Y CRISTALIZACIONES METAGAME
                </span>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-900 border border-slate-800 px-2.5 py-0.5 rounded-full">
                  UNLOCKED: {unlockedAchievements.length} / {ACHIEVEMENTS.length} ({Math.round(unlockedAchievements.length / ACHIEVEMENTS.length * 100)}%)
                </span>
              </h3>

              {/* 🔓 SECCIÓN ESPECIAL: MISIONES DE SUPERVIVIENTES */}
              <div className="bg-slate-950/90 border border-amber-500/30 p-4.5 rounded-none mb-5">
                <span className="text-[10.5px] font-mono font-black text-amber-400 uppercase tracking-widest block mb-3 flex items-center gap-1.5 border-b border-slate-905 pb-2">
                  👑 RETOS DE DESBLOQUEO DE HÉROES
                </span>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
                  {[
                    {
                      name: 'Zeraf (Nómada de Vacío)',
                      emoji: '👾',
                      requirement: 'Derrotar a 1,000 enemigos',
                      achId: 'ACH_KILLS_1000',
                      prog: getAchievementProgress('ACH_KILLS_1000'),
                    },
                    {
                      name: 'Rhea (Sacerdotisa Glacial)',
                      emoji: '❄️',
                      requirement: 'Sobrevivir 5 minutos en combate',
                      achId: 'ACH_TIME_5M',
                      prog: getAchievementProgress('ACH_TIME_5M'),
                    },
                    {
                      name: 'Krom (Berserker Mecánico)',
                      emoji: '🌋',
                      requirement: 'Maximiza Blindaje de Titanio (Lvl 5)',
                      achId: 'ACH_MAX_HP',
                      prog: getAchievementProgress('ACH_MAX_HP'),
                    },
                    {
                      name: 'Vekt (Tecnomante)',
                      emoji: '⚡',
                      requirement: 'Acumula 5,000 monedas de oro totales',
                      achId: 'ACH_META_GOLD_5000',
                      prog: getAchievementProgress('ACH_META_GOLD_5000'),
                    },
                  ].map(q => {
                    const isDone = unlockedAchievements.includes(q.achId);
                    return (
                      <div 
                        key={q.name}
                        className={`p-3 border flex flex-col justify-between rounded-none transition-all ${
                          isDone 
                            ? 'border-emerald-500/30 bg-emerald-950/10 shadow-[0_0_12px_rgba(16,185,129,0.05)]' 
                            : 'border-slate-850 bg-[#080d1a]/50'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-3xl filter drop-shadow-sm">{q.emoji}</span>
                            <span className="text-[11px] font-black tracking-tight text-white">{q.name}</span>
                          </div>
                          <span className={`text-[8.5px] font-mono font-black px-1.5 py-0.5 rounded-none ${
                            isDone ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' : 'bg-amber-950 text-amber-400 border border-amber-500/20'
                          }`}>
                            {isDone ? 'DESBLOQUEADO' : 'QUEST'}
                          </span>
                        </div>
                        
                        <p className="text-[10px] text-slate-400 leading-tight mb-3 font-semibold">
                          {q.requirement}
                        </p>

                        <div className="mt-auto">
                          <div className="flex justify-between text-[9px] font-mono font-black text-slate-400 mb-1">
                            <span>Progreso</span>
                            <span className={isDone ? 'text-emerald-405 font-black' : 'text-[#22d3ee]'}>
                              {q.prog.text}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-950 border border-slate-900 rounded-none overflow-hidden p-0.5">
                            <div 
                              className={`h-full rounded-none transition-all duration-300 ${isDone ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-[#eab308]'}`}
                              style={{ width: `${q.prog.value}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Categorías Tabs */}
              <div className="flex flex-wrap gap-2.5 mb-4 border-b border-indigo-950 pb-3">
                {['TODOS', 'Combate', 'Supervivencia', 'Pasivas', 'Cartas', 'Especial'].map(category => {
                  const isSel = achCategory.toUpperCase() === category.toUpperCase();
                  return (
                    <button
                      key={category}
                      onClick={() => setAchCategory(category.toUpperCase())}
                      className={`px-3 py-1.5 font-mono text-[9px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                        isSel 
                          ? 'bg-indigo-600 text-white border border-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.4)]' 
                          : 'bg-slate-900 text-slate-400 border border-slate-850 hover:text-white hover:border-slate-700'
                      }`}
                    >
                      {category === 'TODOS' ? 'Todos 🏆' : category}
                    </button>
                  );
                })}
              </div>

              {/* Category-Filtered Achievements Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 max-h-[500px] overflow-y-auto pr-1.5 scrollbar-none">
                {ACHIEVEMENTS.filter(ach => {
                  if (achCategory !== 'TODOS') {
                    return ach.category.toUpperCase() === achCategory;
                  }
                  return true;
                }).map(ach => {
                  const isDone = unlockedAchievements.includes(ach.id);
                  const prog = getAchievementProgress(ach.id);
                  return (
                    <div 
                      key={ach.id}
                      className={`p-4 border flex flex-col justify-between transition-all rounded-none ${
                        isDone 
                          ? 'border-emerald-500/30 bg-emerald-950/10' 
                          : 'border-slate-900 bg-[#050811]/70'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2.5">
                          <span className="text-2xl filter drop-shadow-sm">{ach.emoji}</span>
                          <span className={`text-[8.5px] font-mono font-black uppercase px-2 py-0.5 rounded-none ${
                            isDone 
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/25 animate-pulse' 
                              : 'bg-slate-900 text-slate-400 border border-slate-800'
                          }`}>
                            {isDone ? 'COMPLETADO' : 'EN CURSO'}
                          </span>
                        </div>
                        <h4 className="text-xs font-black tracking-tight text-white uppercase">{ach.name}</h4>
                        <p className="text-[10px] text-slate-400 mt-1 leading-relaxed font-semibold">{ach.description}</p>
                      </div>

                      <div className="mt-4 border-t border-slate-900/60 pt-3">
                        {/* Dynamic Quest Progress Bar */}
                        <div className="flex justify-between items-center text-[9.5px] font-mono font-bold text-slate-400 mb-1.5">
                          <span>PROGRESO</span>
                          <span className={isDone ? 'text-emerald-400 font-black' : 'text-[#22d3ee]'}>{prog.text}</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-950 rounded-none overflow-hidden p-0.5 border border-slate-900 mb-2.5">
                          <div 
                            className={`h-full rounded-none transition-all duration-300 ${isDone ? 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.4)]' : 'bg-cyan-500'}`}
                            style={{ width: `${prog.value}%` }}
                          />
                        </div>
                        <div className="text-[9.5px] font-mono text-indigo-400 font-bold block flex justify-between">
                          <span>RECOMPENSA:</span>
                          <span className="text-amber-400 font-extrabold font-mono">🪙 +{ach.reward} Or</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Return Block Button */}
            <button
              onClick={() => setGameState('MENU')}
              className="mt-2 py-3 px-6 rounded-none border-2 border-indigo-950 bg-slate-900/60 text-indigo-200 hover:text-white hover:border-indigo-400 transition-colors font-mono text-xs uppercase tracking-widest text-center cursor-pointer pointer-events-auto"
            >
              ← CONFIRMAR Y VOLVER AL MENÚ DE INICIO
            </button>
          </div>
        </div>
      )}

      {/* FLOATING SYSTEM TOASTS CONTAINER */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 pointer-events-none select-none">
        {activeToasts.map(toast => (
          <div
            key={toast.id}
            className="flex items-center gap-3.5 bg-slate-950/98 border-2 border-indigo-500 px-4 py-3.5 shadow-[0_0_25px_rgba(99,102,241,0.3)] min-w-[280px] max-w-[350px] pointer-events-auto shadow-lg"
          >
            <div className="text-2xl">{toast.emoji}</div>
            <div>
              <span className="text-[8.5px] font-mono font-bold tracking-widest text-indigo-400 block uppercase leading-none mb-1">CIBER-LOGRO DESBLOQUEADO</span>
              <p className="text-[11px] text-white font-bold leading-tight mt-1">{toast.message}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Floating global credit lines to follow guidelines */}
      <footer id="global-credits" className="absolute bottom-3 right-4 z-20 pointer-events-none select-none text-[9.5px] font-mono text-slate-600 tracking-wide">
        EMOJI SURVIVORS v1.0.0
      </footer>

    </div>
  );
}
