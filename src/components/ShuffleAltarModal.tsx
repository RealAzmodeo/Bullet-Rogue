import React from 'react';
import { Footprints, Zap, HeartPulse, X } from 'lucide-react';
import { motion } from 'motion/react';

interface ShuffleAltarModalProps {
  activeSkills: string[];
  onSelect: (skillId: string) => void;
  onClose: () => void;
}

export default function ShuffleAltarModal({
  activeSkills,
  onSelect,
  onClose,
}: ShuffleAltarModalProps) {
  const options = [
    {
      id: 'pies_ligeros',
      name: 'Pies Ligeros 👟',
      description: 'Aumenta un +100% tu velocidad de movimiento de forma temporal mientras tu mazo se esté rebarajando.',
      icon: Footprints,
      color: '#fb923c', // orange
      bgColor: 'bg-orange-950/20',
      borderColor: 'border-orange-500/30',
      activeColor: 'text-orange-400',
    },
    {
      id: 'recarga_estatica',
      name: 'Recarga Estática ⚡',
      description: 'Libera descargas eléctricas en arco a tu alrededor para protegerte al iniciar cada ciclo de rebarajado.',
      icon: Zap,
      color: '#eab308', // yellow
      bgColor: 'bg-yellow-950/20',
      borderColor: 'border-yellow-500/30',
      activeColor: 'text-yellow-400',
    },
    {
      id: 'alquimia_descarte',
      name: 'Alquimia de Descarte 🧪',
      description: 'Regenera +10 de salud vital cada vez que completas una recarga de cartas purificadora.',
      icon: HeartPulse,
      color: '#4ade80', // green
      bgColor: 'bg-green-950/20',
      borderColor: 'border-green-500/30',
      activeColor: 'text-green-400',
    },
  ];

  return (
    <div id="shuffle-altar-modal" className="absolute inset-0 bg-[#020512]/92 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-[#090f1e] border-2 border-purple-900/60 p-6 md:p-8 max-w-2xl w-full rounded-none shadow-[0_0_50px_rgba(168,85,247,0.15)] relative overflow-hidden"
      >
        {/* Background glow lines */}
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500" />
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors cursor-pointer p-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-800"
          aria-label="Cerrar Altar"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-6 text-center max-w-lg mx-auto">
          <span className="text-[10px] font-mono font-black text-purple-400 uppercase tracking-widest block mb-1">
            🔮 ALTAR RITUAL FILTRADO
          </span>
          <h2 className="text-2xl font-black tracking-tight text-white uppercase italic">
            SEÑOR DE LA RECUPERACIÓN
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Sella un pacto rúnico para infundir bendiciones extraordinarias cada vez que tu catalizador de cartas se rebaraje.
          </p>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4.5">
          {options.map((opt) => {
            const IconComponent = opt.icon;
            const isAcquired = activeSkills.includes(opt.id);

            return (
              <button
                key={opt.id}
                onClick={() => {
                  if (!isAcquired) {
                    onSelect(opt.id);
                  }
                }}
                disabled={isAcquired}
                className={`flex flex-col text-left p-4.5 border-2 transition-all cursor-pointer select-none rounded-none relative h-full justify-between group ${
                  isAcquired
                    ? 'border-purple-505/30 bg-purple-950/15 cursor-default'
                    : 'border-slate-850 hover:border-purple-500/60 bg-slate-950/50 hover:bg-slate-950/90 hover:scale-[1.02]'
                }`}
              >
                {/* Visual marker */}
                {isAcquired && (
                  <div className="absolute top-0 right-0 bg-purple-600 text-[8.5px] font-mono font-black text-white px-2 py-0.5 uppercase tracking-wider">
                    ACTIVO
                  </div>
                )}

                <div>
                  <div className="mb-4">
                    <div
                      className={`inline-flex p-2.5 border rounded-none ${
                        isAcquired ? 'border-purple-500/40' : 'border-slate-800 group-hover:border-purple-500/40'
                      } ${opt.bgColor}`}
                    >
                      <IconComponent className="w-6 h-6" style={{ color: opt.color }} />
                    </div>
                  </div>

                  <h3 className="text-xs font-black tracking-tight text-slate-100 uppercase mb-2">
                    {opt.name}
                  </h3>

                  <p className="text-[10.5px] text-slate-400 leading-normal font-semibold">
                    {opt.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-900/60 pt-3.5 w-full">
                  {isAcquired ? (
                    <span className="text-[9px] font-mono font-black text-purple-400 block text-center uppercase tracking-wider">
                      BENEFICIO VINCULADO
                    </span>
                  ) : (
                    <span className="text-[9px] font-mono font-black text-slate-500 group-hover:text-purple-400 block text-center uppercase tracking-wider transition-colors">
                      ELEGIR BENDICIÓN ⚡
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Info panel */}
        <div className="mt-6 p-3.5 border border-slate-900 bg-slate-950/30 flex justify-between items-center text-[10px] font-mono text-slate-500">
          <span>CANALIZACIÓN DE CUBIERTA</span>
          <span>ESTADO: {activeSkills.length} / 3 LOGRADOS</span>
        </div>
      </motion.div>
    </div>
  );
}
