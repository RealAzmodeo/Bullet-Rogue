import React from 'react';
import { 
  Zap, 
  Flame, 
  Shield, 
  CloudLightning, 
  RotateCw, 
  Magnet, 
  HeartPulse, 
  Gauge, 
  Swords, 
  Heart,
  Sparkles,
  Award,
  Compass,
  Hourglass,
  Activity,
  Infinity,
  Skull,
  Footprints
} from 'lucide-react';
import { UpgradeAction, UpgradeOption, RelicId } from '../types';

interface AbilitySelectorProps {
  options: UpgradeOption[];
  onSelect: (action: UpgradeAction | RelicId) => void;
}

const actionIcons: Record<string, React.ReactNode> = {
  fuego_rapido: <Flame className="w-8 h-8 text-orange-400" />,
  fuego_abrasador: <Flame className="w-8 h-8 text-red-500" />,
  garlic_shield: <Shield className="w-8 h-8 text-emerald-400" />,
  relampago: <CloudLightning className="w-8 h-8 text-yellow-400" />,
  boomerang: <RotateCw className="w-8 h-8 text-cyan-400" />,
  espadas_voladoras: <RotateCw className="w-8 h-8 text-indigo-400 animate-spin" />,
  proyectiles_hielo: <Sparkles className="w-8 h-8 text-blue-300" />,
  veneno_toxico: <Skull className="w-8 h-8 text-emerald-400" />,
  granada_area: <Flame className="w-8 h-8 text-rose-500 animate-pulse" />,
  iman: <Magnet className="w-8 h-8 text-pink-400" />,
  regen: <HeartPulse className="w-8 h-8 text-red-400" />,
  speed_up: <Gauge className="w-8 h-8 text-amber-400" />,
  high_damage: <Swords className="w-8 h-8 text-rose-500" />,
  max_hp: <Heart className="w-8 h-8 text-indigo-400" />,

  // Class / Starting Cards
  filo_basico: <Swords className="w-8 h-8 text-slate-300" />,
  adrenalina: <Gauge className="w-8 h-8 text-pink-500 animate-bounce" />,
  vendaje: <Heart className="w-8 h-8 text-emerald-500 animate-pulse" />,
  escudo_repulsivo: <Shield className="w-8 h-8 text-slate-400 animate-pulse" />,
  daga_contrabando: <Swords className="w-8 h-8 text-slate-450" />,
  pergamino_reciclaje: <RotateCw className="w-8 h-8 text-amber-500" />,
  chispa_inicial: <Sparkles className="w-8 h-8 text-amber-300 animate-pulse" />,
  nova_incineradora: <Zap className="w-8 h-8 text-red-500" />,
  muro_llamas: <Flame className="w-8 h-8 text-orange-600 animate-pulse" />,
  esquirla_gelida: <Sparkles className="w-8 h-8 text-sky-300" />,
  tormenta_granizo: <CloudLightning className="w-8 h-8 text-blue-300 animate-pulse" />,
  crio_escudo: <Shield className="w-8 h-8 text-sky-450" />,
  chispazo_encadenado: <Zap className="w-8 h-8 text-yellow-350 animate-pulse" />,
  aura_induccion: <RotateCw className="w-8 h-8 text-yellow-500" />,
  sobrecarga_bateria: <Zap className="w-8 h-8 text-emerald-400 animate-pulse" />,
  dardo_toxico: <Skull className="w-8 h-8 text-lime-400" />,
  gas_miasmatico: <CloudLightning className="w-8 h-8 text-emerald-300" />,
  catalizador_toxinas: <HeartPulse className="w-8 h-8 text-lime-500 animate-pulse" />,
  micro_singularidad: <Sparkles className="w-8 h-8 text-purple-400 animate-spin" />,
  agujero_negro: <RotateCw className="w-8 h-8 text-violet-500 animate-pulse" />,
  saeta_almica: <Swords className="w-8 h-8 text-indigo-100" />,
  fisura_inestable: <Zap className="w-8 h-8 text-fuchsia-500" />,
  segador_almas: <Swords className="w-8 h-8 text-indigo-350" />,
  festin_alla: <HeartPulse className="w-8 h-8 text-indigo-400" />,
  
  // Relics
  gema_magnetica: <Compass className="w-8 h-8 text-pink-400 animate-pulse" />,
  ritual_rapido: <Hourglass className="w-8 h-8 text-yellow-300" />,
  corazon_dorado: <Activity className="w-8 h-8 text-amber-500" />,
  guantelete_fuerza: <Award className="w-8 h-8 text-orange-500" />,
  botas_mercurio: <Footprints className="w-8 h-8 text-cyan-300 animate-pulse" />
};

export default function AbilitySelector({ options, onSelect }: AbilitySelectorProps) {
  const isRelicScreen = options.some(o => o.type === 'relic');

  return (
    <div 
      id="upgrade-modal-overlay"
      className="absolute inset-0 bg-[#020617]/95 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 overflow-y-auto"
    >
      <div 
        id="upgrade-container"
        className="max-w-5xl w-full flex flex-col items-center animate-pulse-slow"
      >
        {/* Massive Bold Typography Heading */}
        <div className="text-center mb-10 select-none">
          <h2 className="text-[54px] sm:text-[90px] md:text-[110px] font-black italic leading-[0.85] tracking-[-0.05em] text-white uppercase">
            {isRelicScreen ? 'RELIC' : 'LEVEL'}{' '}
            <span className="text-transparent" style={{ WebkitTextStroke: '2.5px #fbbf24' }}>
              {isRelicScreen ? 'CHOICE' : 'UP'}
            </span>
          </h2>
          <p className="text-xs sm:text-sm font-black uppercase tracking-[0.45em] text-amber-400 mt-4">
            {isRelicScreen ? 'SELECCIONA UNA RELIQUIA ARCANO' : 'SELECCIONA TU MUTACIÓN'}
          </p>
        </div>

        {/* Level up options grid */}
        <div 
          id="upgrade-options"
          className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl px-2"
        >
          {options.map((option, index) => {
            const currentLevel = option.level;
            const isNew = currentLevel === 0;

            let borderClasses = "border-2 border-slate-900 bg-slate-950/80 hover:border-cyan-400 hover:shadow-[0_0_20px_rgba(34,211,238,0.2)]";
            let tagBg = "bg-cyan-500/10 text-cyan-400";
            let typeLabel = "ARMAMENTO ACTIVO";

            if (option.type === 'passive') {
              typeLabel = "ROBOTICA PASIVA";
              tagBg = "bg-emerald-500/10 text-emerald-400";
              borderClasses = "border-2 border-slate-900 bg-slate-950/80 hover:border-emerald-500 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]";
            } else if (option.type === 'stat') {
              typeLabel = "MEJORA NÚCLEO";
              tagBg = "bg-orange-500/10 text-orange-400";
              borderClasses = "border-2 border-slate-900 bg-slate-950/80 hover:border-orange-500 hover:shadow-[0_0_20px_rgba(249,115,22,0.2)]";
            } else if (option.type === 'relic') {
              typeLabel = "RELIQUIA ANCESTRAL";
              tagBg = "bg-amber-500/20 text-yellow-400";
              borderClasses = "border-2 border-slate-900 bg-slate-950/80 hover:border-amber-400 hover:shadow-[0_0_20px_rgba(251,191,36,0.3)]";
            }

            return (
              <button
                key={option.id + '-' + index}
                id={`upgrade-option-${option.id}`}
                onClick={() => onSelect(option.id as any)}
                className={`relative flex flex-col items-start text-left p-6 sm:p-7 rounded-none transition-all duration-300 hover:-translate-y-1.5 cursor-pointer group outline-none h-full ${borderClasses}`}
              >
                {/* Level / Status tag at top */}
                <div className="w-full flex justify-between items-center mb-5 z-10">
                  <span className={`text-[9px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded-none ${tagBg}`}>
                    {typeLabel}
                  </span>
                  <span className="text-[9px] font-mono font-black uppercase tracking-wider bg-slate-900 text-slate-400 border border-slate-800 px-2 py-0.5 rounded-none">
                    {option.type === 'relic' ? 'RELIQUIA' : isNew ? 'NUEVO' : `RANGO ${currentLevel}`}
                  </span>
                </div>

                {/* Capability Icon */}
                <div className="w-12 h-12 bg-slate-950 border border-slate-850 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform duration-300 z-10 shrink-0">
                  {actionIcons[option.id] || <Flame className="w-7 h-7 text-cyan-400" />}
                </div>

                {/* Title */}
                <h3 className="text-lg font-black uppercase tracking-tight text-white group-hover:text-amber-400 transition-colors duration-200 mb-2.5 z-10 leading-tight">
                  {option.name}
                </h3>

                {/* Description */}
                <p className="text-slate-400 text-xs leading-relaxed font-sans mb-6 grow z-10 font-medium">
                  {option.description}
                </p>

                {/* Footer block level bars */}
                <div className="w-full mt-auto z-10 pt-3 border-t border-slate-900/40">
                  {option.type !== 'relic' ? (
                    <>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[8px] font-mono font-black uppercase tracking-wider text-slate-500">Rango de Mejora</span>
                        <span className="text-[9px] font-mono font-black text-cyan-400">{currentLevel + 1} / {option.maxLevel}</span>
                      </div>
                      <div className="w-full flex gap-1 bg-slate-950 p-[2px] border border-slate-900">
                        {Array.from({ length: option.maxLevel }).map((_, lIdx) => (
                          <div 
                            key={lIdx}
                            className={`h-1.5 flex-1 rounded-none ${
                              lIdx < currentLevel 
                                ? 'bg-cyan-500' 
                                : lIdx === currentLevel 
                                  ? 'bg-cyan-500/30' 
                                  : 'bg-slate-900'
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between items-center text-amber-500">
                      <span className="text-[8.5px] font-mono font-black uppercase tracking-widest text-amber-500/70">OBJETO DE PODER CRÍTICO</span>
                      <Infinity className="w-3.5 h-3.5 text-amber-400" />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
