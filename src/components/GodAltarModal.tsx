import React, { useState } from 'react';
import { Flame, Shield, CloudLightning, RotateCw, Sparkles, Skull, HelpCircle, Zap, BookOpen } from 'lucide-react';
import { UpgradeAction } from '../types';

export interface SkillNode {
  id: string;
  name: string;
  description: string;
  xpCost: number;
  emoji: string;
  category: string;
  parents?: string[];
}

export const CARD_SKILL_TREES: Record<string, SkillNode[]> = {
  fuego_rapido: [
    { id: 'fr_1', name: 'Plasma Pesado', description: '+30% Daño de cada proyectil base de plasma.', xpCost: 15, emoji: '🔷', category: 'damage' },
    { id: 'fr_2', name: 'Ráfaga Integrada', description: 'Inserta +1 proyectil adicional al canalizar.', xpCost: 25, emoji: '⚡', category: 'radius', parents: ['fr_1'] },
    { id: 'fr_3', name: 'Núcleo Excitado', description: '-25% Tiempo de recarga y canalización.', xpCost: 25, emoji: '🏎️', category: 'speed', parents: ['fr_1'] },
    { id: 'fr_4', name: 'Plasma Rebotador', description: 'Los proyectiles rebotan hacia un rival extra.', xpCost: 35, emoji: '🧲', category: 'special', parents: ['fr_2'] },
    { id: 'fr_5', name: 'Súper-Nova', description: 'Los proyectiles explotan en un pulso electroestático expansivo.', xpCost: 50, emoji: '🌌', category: 'special', parents: ['fr_3'] },
  ],
  fuego_abrasador: [
    { id: 'fa_1', name: 'Magma Líquido', description: '+35% Daño térmico e ignición continua.', xpCost: 20, emoji: '🔥', category: 'damage' },
    { id: 'fa_2', name: 'Explosión Ígnea', description: 'Los disparos estallan en una pequeña deflagración térmica.', xpCost: 25, emoji: '🌋', category: 'radius', parents: ['fa_1'] },
    { id: 'fa_3', name: 'Ignición Veloz', description: '+30% Velocidad de recarga y proyectil.', xpCost: 25, emoji: '⚡', category: 'speed', parents: ['fa_1'] },
    { id: 'fa_4', name: 'Suelo Calcinado', description: 'Los impactos crean focos de fuego en el suelo por 2.5s.', xpCost: 35, emoji: '🎛️', category: 'special', parents: ['fa_2'] },
    { id: 'fa_5', name: 'Lluvia de Meteoros', description: 'Sustituye la ráfaga por una lluvia de asteroides que destrozan en área.', xpCost: 50, emoji: '☄️', category: 'special', parents: ['fa_3'] },
  ],
  garlic_shield: [
    { id: 'gs_1', name: 'Aura Expandida', description: '+35% Radio del campo protector de energía.', xpCost: 15, emoji: '🛡️', category: 'radius' },
    { id: 'gs_2', name: 'Onda Corrosiva', description: 'Añade +35% daño continuo por segundo en el área.', xpCost: 25, emoji: '⚡', category: 'damage', parents: ['gs_1'] },
    { id: 'gs_3', name: 'Campo Ralentizador', description: 'Los rivales dentro del campo reducen su velocidad un -30%.', xpCost: 25, emoji: '❄️', category: 'speed', parents: ['gs_1'] },
    { id: 'gs_4', name: 'Barrera Eléctrica', description: 'Emite descargas cargadas de plasma que electrocutan a 2 rivales.', xpCost: 35, emoji: '⚡', category: 'special', parents: ['gs_2'] },
    { id: 'gs_5', name: 'Páramo de Fusión', description: 'El campo se desestabiliza cada 5s liberando un shockwave masivo.', xpCost: 50, emoji: '💥', category: 'special', parents: ['gs_3'] },
  ],
  relampago: [
    { id: 'rl_1', name: 'Tensión Crítica', description: '+45% Daño eléctrico en impactos de trueno.', xpCost: 20, emoji: '⚡', category: 'damage' },
    { id: 'rl_2', name: 'Rayo Bifurcado', description: 'Chispea e impacta a un rival extra cercano.', xpCost: 35, emoji: '🌩️', category: 'special', parents: ['rl_1'] },
    { id: 'rl_3', name: 'Nube Conductora', description: 'Frecuencia de truenos incrementada un +30%.', xpCost: 30, emoji: '🌧️', category: 'speed', parents: ['rl_1'] },
    { id: 'rl_4', name: 'Arco Voltaico', description: 'Saturación en área que salpica parálisis temporal.', xpCost: 40, emoji: '🌀', category: 'special', parents: ['rl_2'] },
    { id: 'rl_5', name: 'Tormenta Total', description: 'Cae un rayo masivo adicional constante cada segundo.', xpCost: 55, emoji: '🌌', category: 'special', parents: ['rl_3'] },
  ],
  boomerang: [
    { id: 'bm_1', name: 'Órbita Ampliada', description: '+30% Alcance y velocidad de viaje.', xpCost: 15, emoji: '🌀', category: 'speed' },
    { id: 'bm_2', name: 'Filos de Neutrón', description: 'Bumeranes estallan en mini-fogonazos al devolverse.', xpCost: 30, emoji: '☄️', category: 'damage', parents: ['bm_1'] },
    { id: 'bm_3', name: 'Vórtice Electrónico', description: 'Arrastra levemente a los rivales afectados en su trayecto.', xpCost: 30, emoji: '🎛️', category: 'radius', parents: ['bm_1'] },
    { id: 'bm_4', name: 'Doble Retorno', description: 'Duplica el daño de regreso de todas las aspas.', xpCost: 40, emoji: '⚔️', category: 'special', parents: ['bm_2'] },
    { id: 'bm_5', name: 'Agujero Gravitacional', description: 'A máximo rango se expande temporalmente en un micro hoyo negro.', xpCost: 50, emoji: '🕳️', category: 'special', parents: ['bm_3'] },
  ],
  espadas_voladoras: [
    { id: 'ev_1', name: 'Filo Demencial', description: '+35% Daño físico de sables giratorios.', xpCost: 15, emoji: '🗡️', category: 'damage' },
    { id: 'ev_2', name: 'Escarcha Espectral', description: 'Espadas gélidas que congelan instantáneamente al rival.', xpCost: 30, emoji: '❄️', category: 'special', parents: ['ev_1'] },
    { id: 'ev_3', name: 'Órbita Acelerada', description: '+25% Velocidad de giro y rotamiento.', xpCost: 25, emoji: '🔄', category: 'speed', parents: ['ev_1'] },
    { id: 'ev_4', name: 'Doble Corona', description: 'Agrega un segundo grupo exterior de espadas rotando de forma opuesta.', xpCost: 55, emoji: '👑', category: 'special', parents: ['ev_2'] },
    { id: 'ev_5', name: 'Muralla Voladora', description: 'Aumenta el grosor y tamaño en un +50% de las hojas de energía.', xpCost: 45, emoji: '🧱', category: 'special', parents: ['ev_3'] },
  ],
  proyectiles_hielo: [
    { id: 'ph_1', name: 'Puntería Glacial', description: '+30% Daño de agujas cristalinas.', xpCost: 15, emoji: '🧊', category: 'damage' },
    { id: 'ph_2', name: 'Cero Absoluto', description: 'La ralentización a rivales aumenta a 3 segundos.', xpCost: 25, emoji: '❄️', category: 'special', parents: ['ph_1'] },
    { id: 'ph_3', name: 'Esquirlas Dobles', description: 'Añade +1 esquirla por disparo en ángulo divergente.', xpCost: 25, emoji: '🏹', category: 'radius', parents: ['ph_1'] },
    { id: 'ph_4', name: 'Fragilidad Térmica', description: 'Los rivales ralentizados reciben +25% de daño total.', xpCost: 40, emoji: '🔥', category: 'special', parents: ['ph_2'] },
    { id: 'ph_5', name: 'Ventisca Ciclónica', description: 'Los disparos de hielo estallan en 3 esquirlas al colisionar.', xpCost: 45, emoji: '🌨️', category: 'special', parents: ['ph_3'] },
  ],
  veneno_toxico: [
    { id: 'vt_1', name: 'Toxina Ácida', description: '+40% Daño periódico del charco corrosivo.', xpCost: 15, emoji: '🧪', category: 'damage' },
    { id: 'vt_2', name: 'Mancha Expansiva', description: '+50% Tamaño del charco corruptor.', xpCost: 25, emoji: '☣️', category: 'radius', parents: ['vt_1'] },
    { id: 'vt_3', name: 'Vaporizador Corrosivo', description: 'Arroja botes a doble velocidad.', xpCost: 25, emoji: '⚡', category: 'speed', parents: ['vt_1'] },
    { id: 'vt_4', name: 'Esporas Inmunes', description: 'Charcos liberan nubes tóxicas aéreas de gran radio.', xpCost: 45, emoji: '💨', category: 'special', parents: ['vt_2'] },
    { id: 'vt_5', name: 'Nervio Autoinmune', description: 'El veneno reduce la velocidad de los enemigos un -40%.', xpCost: 45, emoji: '🧠', category: 'special', parents: ['vt_3'] },
  ],
  granada_area: [
    { id: 'ga_1', name: 'Detonación Sónica', description: '+45% Daño explosivo y de fragmentos.', xpCost: 20, emoji: '💣', category: 'damage' },
    { id: 'ga_2', name: 'Granada de Fisión', description: 'Genera 3 mini-bombas rebotando en los laterales.', xpCost: 35, emoji: '💥', category: 'special', parents: ['ga_1'] },
    { id: 'ga_3', name: 'Atracción Atmosférica', description: '+35% Diámetro de la explosión cinética.', xpCost: 25, emoji: '🌀', category: 'radius', parents: ['ga_1'] },
    { id: 'ga_4', name: 'Metralla Incineradora', description: 'Packs de fragmentos en llamas inducen ignición.', xpCost: 40, emoji: '🔥', category: 'special', parents: ['ga_2'] },
    { id: 'ga_5', name: 'Cráter Cuántico', description: 'La explosión absorbe a todos los enemigos hacia el centro de detonación.', xpCost: 55, emoji: '🌌', category: 'special', parents: ['ga_3'] },
  ],

  // --- IGNIS CLASS SKILL TREES ---
  chispa_inicial: [
    { id: 'ci_1', name: 'Chispa Caliente', description: '+30% Daño de chispas erráticas.', xpCost: 15, emoji: '✨', category: 'damage' },
    { id: 'ci_2', name: 'Densidad Térmica', description: '+1 chispa adicional en cada ráfaga.', xpCost: 25, emoji: '✴️', category: 'radius', parents: ['ci_1'] },
    { id: 'ci_3', name: 'Reacción Propagada', description: 'Las chispas viajan un 30% más rápido.', xpCost: 25, emoji: '🏎️', category: 'speed', parents: ['ci_1'] },
    { id: 'ci_4', name: 'Chispa Rebotadora', description: 'Las chispas rebotan en las esquinas de pantalla.', xpCost: 40, emoji: '🎈', category: 'special', parents: ['ci_2'] },
    { id: 'ci_5', name: 'Ignición en Cadena', description: 'Las chispas detonan en una pequeña explosión al expirar.', xpCost: 50, emoji: '🎆', category: 'special', parents: ['ci_3'] },
  ],
  nova_incineradora: [
    { id: 'ni_1', name: 'Onda Térmica', description: '+35% Daño de detonación de nova.', xpCost: 20, emoji: '💥', category: 'damage' },
    { id: 'ni_2', name: 'Púlsar Solar', description: '+30% Radio de acción radial.', xpCost: 25, emoji: '☀️', category: 'radius', parents: ['ni_1'] },
    { id: 'ni_3', name: 'Ignición Conductora', description: '-25% Tiempo de recarga entre explosiones.', xpCost: 25, emoji: '⏱️', category: 'speed', parents: ['ni_1'] },
    { id: 'ni_4', name: 'Campo de Plasma', description: 'Nova deja un rastro electroestático protector de 2s.', xpCost: 40, emoji: '🔵', category: 'special', parents: ['ni_2'] },
    { id: 'ni_5', name: 'Supernova Crítica', description: 'Causa daño masivo instantáneo en toda la pantalla.', xpCost: 55, emoji: '🪐', category: 'special', parents: ['ni_3'] },
  ],
  muro_llamas: [
    { id: 'ml_1', name: 'Lava Persistente', description: '+30% Duración de los muros de llamas.', xpCost: 15, emoji: '🧱', category: 'speed' },
    { id: 'ml_2', name: 'Fuego Blanco', description: '+40% Daño periódico continuado.', xpCost: 25, emoji: '🔥', category: 'damage', parents: ['ml_1'] },
    { id: 'ml_3', name: 'Charco Expandido', description: '+35% Radio de cada zona de llamas.', xpCost: 25, emoji: '🌀', category: 'radius', parents: ['ml_1'] },
    { id: 'ml_4', name: 'Barrera de Ceniza', description: 'Los enemigos que cruzan el muro se ralentizan un 35%.', xpCost: 35, emoji: '🌫️', category: 'special', parents: ['ml_2'] },
    { id: 'ml_5', name: 'Cúpula Volcánica', description: 'Convierte los muros en un anillo defensivo volcánico continuo.', xpCost: 50, emoji: '🌋', category: 'special', parents: ['ml_3'] },
  ],

  // --- KAELEN CLASS SKILL TREES ---
  filo_basico: [
    { id: 'fb_1', name: 'Acero Rúnico', description: '+35% Daño de filos rectos de acero.', xpCost: 15, emoji: '⚔️', category: 'damage' },
    { id: 'fb_2', name: 'Perforación Total', description: 'Los filos penetran +2 objetivos extra.', xpCost: 25, emoji: '⚙️', category: 'radius', parents: ['fb_1'] },
    { id: 'fb_3', name: 'Lanzamiento Armónico', description: '-25% Frecuencia de disparo de dagas.', xpCost: 25, emoji: '🏎️', category: 'speed', parents: ['fb_1'] },
    { id: 'fb_4', name: 'Filos Cíclicos', description: 'Lanza filos duales en direcciones opuestas.', xpCost: 40, emoji: '🔄', category: 'special', parents: ['fb_2'] },
    { id: 'fb_5', name: 'Tormenta de Sables', description: 'Lanza una ráfaga masiva hexagonal de espadas rúnicas.', xpCost: 50, emoji: '👑', category: 'special', parents: ['fb_3'] },
  ],
  escudo_repulsivo: [
    { id: 'er_1', name: 'Presión Hidráulica', description: '+40% Fuerza de empuje de los enemigos.', xpCost: 15, emoji: '🦾', category: 'damage' },
    { id: 'er_2', name: 'Campo Expandido', description: '+30% Radio de la zona de empuje continuo.', xpCost: 25, emoji: '🌀', category: 'radius', parents: ['er_1'] },
    { id: 'er_3', name: 'Onda Rítmica', description: '+30% Frecuencia de pulsos deflectores.', xpCost: 25, emoji: '⏱️', category: 'speed', parents: ['er_1'] },
    { id: 'er_4', name: 'Escudo Desestabilizador', description: 'Los enemigos empujados chocan entre sí sufriendo daño.', xpCost: 35, emoji: '💥', category: 'special', parents: ['er_2'] },
    { id: 'er_5', name: 'Aegis de Retroceso', description: 'Devuelve proyectiles enemigos cercanos al empujarlos.', xpCost: 50, emoji: '🛡️', category: 'special', parents: ['er_3'] },
  ],
  chispazo_encadenado: [
    { id: 'ce_1', name: 'Corriente Eléctrica', description: '+30% Daño de relámpago encadenado.', xpCost: 15, emoji: '🔋', category: 'damage' },
    { id: 'ce_2', name: 'Arco Conductor', description: 'El chispazo salta a +2 enemigos adicionales.', xpCost: 25, emoji: '🔌', category: 'radius', parents: ['ce_1'] },
    { id: 'ce_3', name: 'Voltaje Rápido', description: '-25% Intervalo de recarga de corriente.', xpCost: 25, emoji: '🏎️', category: 'speed', parents: ['ce_1'] },
    { id: 'ce_4', name: 'Descarga Paraliizante', description: 'Los relámpagos paralizan rivales por 1.5s.', xpCost: 40, emoji: '❄️', category: 'special', parents: ['ce_2'] },
    { id: 'ce_5', name: 'Tormenta de Inducción', description: 'Detona chispas encadenadas en área al final del salto.', xpCost: 50, emoji: '⚡', category: 'special', parents: ['ce_3'] },
  ],

  // --- VIPERA CLASS SKILL TREES ---
  dardo_toxico: [
    { id: 'dt_1', name: 'Veneno de Áspid', description: '+35% Daño inicial e incremento tóxico.', xpCost: 15, emoji: '🧪', category: 'damage' },
    { id: 'dt_2', name: 'Aguijón Perforante', description: 'Los dardos perforan +1 enemigo por nivel.', xpCost: 25, emoji: '🏹', category: 'radius', parents: ['dt_1'] },
    { id: 'dt_3', name: 'Cadencia Ácida', description: '-30% Demora de disparo de aguja.', xpCost: 25, emoji: '⏱️', category: 'speed', parents: ['dt_1'] },
    { id: 'dt_4', name: 'Infección Viral', description: 'Los enemigos envenenados contagian a otros cercanos al morir.', xpCost: 40, emoji: '☣️', category: 'special', parents: ['dt_2'] },
    { id: 'dt_5', name: 'Neurotoxina Letal', description: 'Dardos aplican parálisis progresiva por colisión.', xpCost: 50, emoji: '🧠', category: 'special', parents: ['dt_3'] },
  ],
  gas_miasmatico: [
    { id: 'gm_1', name: 'Niebla Densa', description: '+35% Tamaño y expansión de la nube de gas.', xpCost: 15, emoji: '💨', category: 'radius' },
    { id: 'gm_2', name: 'Vapor de Fósforo', description: '+40% Daño continuado de asfixia.', xpCost: 25, emoji: '🧪', category: 'damage', parents: ['gm_1'] },
    { id: 'gm_3', name: 'Miasma Rápido', description: '+30% Frecuencia de aparición de nubes.', xpCost: 25, emoji: '⏱️', category: 'speed', parents: ['gm_1'] },
    { id: 'gm_4', name: 'Niebla Ácida', description: 'Reduce la armadura enemiga provocando un 20% más de daño.', xpCost: 35, emoji: '💀', category: 'special', parents: ['gm_2'] },
    { id: 'gm_5', name: 'Peste Negra', description: 'Las nubes miasmáticas te curan 1 HP por enemigo asfixiado.', xpCost: 50, emoji: '🖤', category: 'special', parents: ['gm_3'] },
  ],
  adrenalina: [
    { id: 'ad_1', name: 'Suero de Combate', description: '+35% Duración del bufo de velocidad.', xpCost: 15, emoji: '🧪', category: 'speed' },
    { id: 'ad_2', name: 'Metabolismo Acelerado', description: 'Aumenta tu daño un +20% mientras dure la adrenalina.', xpCost: 25, emoji: '⚡', category: 'damage', parents: ['ad_1'] },
    { id: 'ad_3', name: 'Inyección Rítmica', description: '-30% Tiempo de enfriamiento del buff.', xpCost: 25, emoji: '📈', category: 'speed', parents: ['ad_1'] },
    { id: 'ad_4', name: 'Frenesí de Movimiento', description: 'Te otorga invulnerabilidad al contactar enemigos por 1s al activarse.', xpCost: 40, emoji: '🛡️', category: 'special', parents: ['ad_2'] },
    { id: 'ad_5', name: 'Sobrecarga Genética', description: 'Duplica la velocidad de barajado de mazo durante el sprint.', xpCost: 50, emoji: '🌀', category: 'special', parents: ['ad_3'] },
  ],

  // --- UMBRA CLASS SKILL TREES ---
  micro_singularidad: [
    { id: 'ms_1', name: 'Fuerza Gravitacional', description: '+35% Fuerza de atracción de singularidades.', xpCost: 15, emoji: '🧲', category: 'radius' },
    { id: 'ms_2', name: 'Implosión de Vacío', description: '+40% Daño de detonación gravitacional.', xpCost: 25, emoji: '💥', category: 'damage', parents: ['ms_1'] },
    { id: 'ms_3', name: 'Singularidad Veloz', description: '-25% Enfriamiento de lanzar esferas.', xpCost: 25, emoji: '⏱️', category: 'speed', parents: ['ms_1'] },
    { id: 'ms_4', name: 'Horizonte Estrellado', description: 'Deja un micro vacío de succión persistente por 3s.', xpCost: 35, emoji: '🕳️', category: 'special', parents: ['ms_2'] },
    { id: 'ms_5', name: 'Fusión Singulariis', description: 'Dos micro-singularidades convergen en un agujero temporal.', xpCost: 50, emoji: '🪐', category: 'special', parents: ['ms_3'] },
  ],
  saeta_almica: [
    { id: 'sa_1', name: 'Alma Corrompida', description: '+35% Daño espiritual penetrante.', xpCost: 15, emoji: '☄️', category: 'damage' },
    { id: 'sa_2', name: 'Eco Espiritual', description: 'Lanza +1 saeta espectral extra en abanico.', xpCost: 25, emoji: '✨', category: 'radius', parents: ['sa_1'] },
    { id: 'sa_3', name: 'Vuelo Astral', description: 'Las saetas vuelan un 40% más rápido.', xpCost: 25, emoji: '🛸', category: 'speed', parents: ['sa_1'] },
    { id: 'sa_4', name: 'Cosecha de Almas', description: 'Enemigos derrotados por saeta curan +1 HP.', xpCost: 40, emoji: '🖤', category: 'special', parents: ['sa_2'] },
    { id: 'sa_5', name: 'Cero Espectral', description: 'Saetas congelan instantáneamente a enemigos impactados.', xpCost: 50, emoji: '❄️', category: 'special', parents: ['sa_3'] },
  ],
  agujero_negro: [
    { id: 'an_1', name: 'Campo Gravitacional', description: '+35% Radio de atracción del agujero negro.', xpCost: 20, emoji: '🌀', category: 'radius' },
    { id: 'an_2', name: 'Aplastamiento Singulari', description: '+45% Daño de compresión en el centro.', xpCost: 25, emoji: '💥', category: 'damage', parents: ['an_1'] },
    { id: 'an_3', name: 'Cierre Espacio-Temporal', description: '-20% Demora de invocación de agujero negro.', xpCost: 25, emoji: '⏱️', category: 'speed', parents: ['an_1'] },
    { id: 'an_4', name: 'Radiación Hawking', description: 'Emite rayos de plasma continuos que dañan objetivos atraídos.', xpCost: 40, emoji: '⚡', category: 'special', parents: ['an_2'] },
    { id: 'an_5', name: 'Singularidad Eterna', description: 'Aumenta su duración en un +100% y duplica la masa de succión.', xpCost: 55, emoji: '🌌', category: 'special', parents: ['an_3'] },
  ],

  // --- RHEA CLASS SKILL TREES ---
  esquirla_gelida: [
    { id: 'eg_1', name: 'Punta Glacial', description: '+35% Daño y perforación de aguja de hielo.', xpCost: 15, emoji: '🧊', category: 'damage' },
    { id: 'eg_2', name: 'Cero Total', description: '+35% Fuerza de ralentización de esquirla.', xpCost: 25, emoji: '❄️', category: 'special', parents: ['eg_1'] },
    { id: 'eg_3', name: 'Cadencia de Hielo', description: '-30% Tiempo de enfriamiento.', xpCost: 25, emoji: '🏎️', category: 'speed', parents: ['eg_1'] },
    { id: 'eg_4', name: 'Esquirlas Triples', description: 'Lanza 3 agujas lineales en abanico expandido.', xpCost: 35, emoji: '🔱', category: 'radius', parents: ['eg_2'] },
    { id: 'eg_5', name: 'Fisión Glacial', description: 'Las esquirlas estallan en 4 miniagujas en direcciones ortogonales.', xpCost: 45, emoji: '💥', category: 'special', parents: ['eg_3'] },
  ],
  tormenta_granizo: [
    { id: 'tg_1', name: 'Vórtice Gélido', description: '+35% Radio de la tormenta concéntrica.', xpCost: 15, emoji: '🌀', category: 'radius' },
    { id: 'tg_2', name: 'Viento Escarchado', description: '+40% Daño cíclico de tormenta.', xpCost: 25, emoji: '🌨️', category: 'damage', parents: ['tg_1'] },
    { id: 'tg_3', name: 'Viento Ciclónico', description: '+30% Frecuencia de ventiscas.', xpCost: 25, emoji: '⏱️', category: 'speed', parents: ['tg_1'] },
    { id: 'tg_4', name: 'Helada Profunda', description: 'Ralentiza un -50% a todo enemigo dentro del área.', xpCost: 35, emoji: '❄️', category: 'special', parents: ['tg_2'] },
    { id: 'tg_5', name: 'Glaciación Continental', description: 'Detona un shockwave congelante completo al culminar la tormenta.', xpCost: 50, emoji: '🧊', category: 'special', parents: ['tg_3'] },
  ],
  crio_escudo: [
    { id: 'ce_1', name: 'Criocofre Pesado', description: '+40% Duración del congelamiento perimetral.', xpCost: 15, emoji: '🧱', category: 'speed' },
    { id: 'ce_2', name: 'Armadura Escarchada', description: 'Curación instantánea de +25 HP al romperse el crio-escudo.', xpCost: 25, emoji: '💖', category: 'damage', parents: ['ce_1'] },
    { id: 'ce_3', name: 'Escudo Dinámico', description: '-30% Tiempo de recarga entre escudos.', xpCost: 25, emoji: '⏱️', category: 'speed', parents: ['ce_1'] },
    { id: 'ce_4', name: 'Shock de Fragmentación', description: 'Inflige daño masivo en área al romperse la barrera de hielo.', xpCost: 40, emoji: '💥', category: 'special', parents: ['ce_2'] },
    { id: 'ce_5', name: 'Invulnerabilidad Eterna', description: 'Otorga +1.5s de invulnerabilidad absoluta tras el colapso del escudo.', xpCost: 50, emoji: '👑', category: 'special', parents: ['ce_3'] },
  ],

  // --- INTERMEDIATE SYSTEM CARD SKILL TREES ---
  aura_induccion: [
    { id: 'ai_1', name: 'Bobina de Tesla', description: '+35% Daño de descargas eléctricas.', xpCost: 15, emoji: '⚡', category: 'damage' },
    { id: 'ai_2', name: 'Campo Amplificado', description: '+30% Radio de acción del aura rítmica.', xpCost: 25, emoji: '🌀', category: 'radius', parents: ['ai_1'] },
    { id: 'ai_3', name: 'Descargas Encadenadas', description: 'Las chispas encadenan a +1 enemigo adicional.', xpCost: 25, emoji: '🔌', category: 'special', parents: ['ai_1'] },
    { id: 'ai_4', name: 'Voltaje Inestable', description: 'Aumenta un 30% la frecuencia de chispazos erráticos.', xpCost: 35, emoji: '📈', category: 'speed', parents: ['ai_2'] },
    { id: 'ai_5', name: 'Sobrecarga de Red', description: 'Detona una explosión electromagnética que barre la horda.', xpCost: 45, emoji: '🌌', category: 'special', parents: ['ai_3'] },
  ],
  sobrecarga_bateria: [
    { id: 'sb_1', name: 'Pila de Polímero', description: '+35% Duración del efecto de sobrecarga.', xpCost: 15, emoji: '🔋', category: 'speed' },
    { id: 'sb_2', name: 'Tensión Dinámica', description: '+25% Daño general mientras dure la sobrecarga.', xpCost: 25, emoji: '⚡', category: 'damage', parents: ['sb_1'] },
    { id: 'sb_3', name: 'Carga Dinamo', description: '-25% Enfriamiento de ejecución del mazo.', xpCost: 25, emoji: '🏎️', category: 'speed', parents: ['sb_1'] },
    { id: 'sb_4', name: 'Canalización Ágil', description: 'Aumenta tu velocidad de movimiento un +20% en sobrecarga.', xpCost: 35, emoji: '👟', category: 'special', parents: ['sb_2'] },
    { id: 'sb_5', name: 'Híper-Reactores', description: 'Reduce la recarga de tu mazo un 50% de forma permanente.', xpCost: 50, emoji: '👑', category: 'special', parents: ['sb_3'] },
  ],
  pergamino_reciclaje: [
    { id: 'pr_1', name: 'Rotación Veloz', description: '-30% Tiempo de rebarajado general.', xpCost: 15, emoji: '🔄', category: 'speed' },
    { id: 'pr_2', name: 'Descarte Eficaz', description: 'Curación de +5 HP al descartar o barajar tu mazo.', xpCost: 25, emoji: '💖', category: 'special', parents: ['pr_1'] },
    { id: 'pr_3', name: 'Chispa de Descarte', description: 'Lanza descargas eléctricas aleatorias al descartar.', xpCost: 25, emoji: '⚡', category: 'damage', parents: ['pr_1'] },
    { id: 'pr_4', name: 'Reciclaje de Escudo', description: 'Otorga +1.0s de inmunidad temporal al vaciar el mazo.', xpCost: 35, emoji: '🛡️', category: 'special', parents: ['pr_2'] },
    { id: 'pr_5', name: 'Mazo Infinito', description: 'Reduce el enfriamiento general de ejecución en un 40%.', xpCost: 45, emoji: '♾️', category: 'special', parents: ['pr_3'] },
  ],
};

const cardNames: Record<string, { name: string; emoji: string; color: string }> = {
  fuego_rapido: { name: 'Ráfaga de Plasma (Básico)', emoji: '⚡', color: 'border-cyan-500 bg-cyan-950/20' },
  fuego_abrasador: { name: 'Ráfaga Ígnea', emoji: '🔥', color: 'border-orange-500 bg-orange-950/20' },
  garlic_shield: { name: 'Campo de Fuerza', emoji: '🛡️', color: 'border-emerald-500 bg-emerald-950/20' },
  relampago: { name: 'Relámpago Orbital', emoji: '🌩️', color: 'border-yellow-500 bg-yellow-950/20' },
  boomerang: { name: 'Espiral de Bumeranes', emoji: '🌀', color: 'border-teal-500 bg-teal-950/20' },
  espadas_voladoras: { name: 'Hojas Danzantes', emoji: '🗡️', color: 'border-indigo-500 bg-indigo-950/20' },
  proyectiles_hielo: { name: 'Escarcha Glacial', emoji: '❄️', color: 'border-blue-500 bg-blue-950/20' },
  veneno_toxico: { name: 'Néctar Corrosivo', emoji: '🧪', color: 'border-lime-500 bg-lime-950/20' },
  granada_area: { name: 'Bomba de Vacío', emoji: '💣', color: 'border-red-500 bg-red-950/20' },

  // Starting Class Cards
  chispa_inicial: { name: 'Chispa Inicial', emoji: '✨', color: 'border-amber-400 bg-amber-950/20' },
  nova_incineradora: { name: 'Nova Incineradora', emoji: '💥', color: 'border-red-500 bg-red-950/20' },
  muro_llamas: { name: 'Muro de Llamas', emoji: '🔥', color: 'border-orange-600 bg-orange-950/20' },
  filo_basico: { name: 'Filo Rúnico', emoji: '⚔️', color: 'border-slate-400 bg-slate-950/20' },
  escudo_repulsivo: { name: 'Campo Repulsivo', emoji: '🛡️', color: 'border-slate-500 bg-slate-950/20' },
  chispazo_encadenado: { name: 'Chispazo Encadenado', emoji: '⚡', color: 'border-yellow-400 bg-yellow-950/20' },
  dardo_toxico: { name: 'Dardo Tóxico', emoji: '🟢', color: 'border-lime-500 bg-lime-950/20' },
  gas_miasmatico: { name: 'Gas Miasmático', emoji: '💨', color: 'border-emerald-500 bg-emerald-950/20' },
  adrenalina: { name: 'Sobrecarga Adrenalina', emoji: '📈', color: 'border-pink-500 bg-pink-950/20' },
  micro_singularidad: { name: 'Micro-Singularidad', emoji: '🧲', color: 'border-purple-500 bg-purple-950/20' },
  saeta_almica: { name: 'Saeta Álmica', emoji: '⚛️', color: 'border-violet-500 bg-violet-950/20' },
  agujero_negro: { name: 'Agujero Negro', emoji: '🌌', color: 'border-indigo-600 bg-indigo-950/20' },

  // Rhea & Extra cards
  esquirla_gelida: { name: 'Esquirla Gélida', emoji: '🧊', color: 'border-sky-400 bg-sky-950/20' },
  tormenta_granizo: { name: 'Tormenta de Granizo', emoji: '🌨️', color: 'border-sky-500 bg-sky-950/20' },
  crio_escudo: { name: 'Crio-Escudo', emoji: '❄️', color: 'border-blue-400 bg-blue-950/20' },
  aura_induccion: { name: 'Aura de Inducción', emoji: '🔌', color: 'border-yellow-500 bg-yellow-950/20' },
  sobrecarga_bateria: { name: 'Sobrecarga de Batería', emoji: '🔋', color: 'border-emerald-400 bg-emerald-950/20' },
  pergamino_reciclaje: { name: 'Pergamino de Reciclaje', emoji: '🔄', color: 'border-orange-500 bg-orange-950/20' },

  // Stat defaults (not used in skill tree)
  iman: { name: 'Imán', emoji: '🧲', color: 'border-slate-500' },
  regen: { name: 'Regen', emoji: '❤️', color: 'border-slate-500' },
  speed_up: { name: 'Speed', emoji: '👟', color: 'border-slate-500' },
  high_damage: { name: 'Attack', emoji: '⚔️', color: 'border-slate-500' },
  max_hp: { name: 'Max HP', emoji: '💖', color: 'border-slate-500' }
};

interface GodAltarModalProps {
  playerXp: number;
  playerLevel: number;
  ownedCards: UpgradeAction[];
  purchasedSkills: Record<string, boolean>;
  onBuySkill: (nodeId: string, cost: number) => void;
  onClose: () => void;
}

export default function GodAltarModal({
  playerXp,
  playerLevel,
  ownedCards,
  purchasedSkills,
  onBuySkill,
  onClose
}: GodAltarModalProps) {
  // Filter active weapon cards the player actually has in their deck
  const activeWeapons = ownedCards.filter(c => CARD_SKILL_TREES[c] !== undefined);
  const [selectedCard, setSelectedCard] = useState<UpgradeAction>(
    activeWeapons.length > 0 ? activeWeapons[0] : 'fuego_rapido'
  );

  const skillTree = CARD_SKILL_TREES[selectedCard] || [];

  // State to track selected skill node for inspector
  const [selectedNodeId, setSelectedNodeId] = useState<string>('');
  
  // Resolve active inspected node
  const activeNode = skillTree.find(n => n.id === selectedNodeId) || skillTree[0];

  // Coordinates for the 5-node constellation tree layout
  const nodePositions = [
    { left: 'calc(50% - 25px)', top: '12%', label: 'RAÍZ' },       // Node 1: Root
    { left: 'calc(25% - 25px)', top: '48%', label: 'ALFA' },       // Node 2: Left
    { left: 'calc(75% - 25px)', top: '48%', label: 'BETA' },       // Node 3: Right
    { left: 'calc(25% - 25px)', top: '82%', label: 'SINERGIA' },   // Node 4: Sub-Left
    { left: 'calc(75% - 25px)', top: '82%', label: 'MUTACIÓN' },   // Node 5: Ultimate
  ];

  return (
    <div 
      id="god-altar-overlay"
      className="absolute inset-0 bg-[#020617]/99 backdrop-blur-md z-50 flex flex-col items-center justify-between p-6 select-none"
    >
      {/* HEADER SECTION */}
      <div className="w-full max-w-6xl flex justify-between items-center border-b border-slate-800 pb-4 mb-4 mt-2">
        <div className="text-left">
          <span className="text-[10px] font-mono tracking-[0.3em] font-normal text-yellow-400 bg-yellow-950/40 border border-yellow-500/20 px-3 py-1 rounded-none">
            ✨ COMUNIÓN CÓSMICA DE LOS DIOSES 🏛️
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white uppercase mt-1">
            ALTAR DE <span className="text-transparent" style={{ WebkitTextStroke: '1px #facc15' }}>HABILIDADES</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Gasta tu experiencia (XP) para refinar, mutar y perfeccionar tus cartas activas permanentemente.
          </p>
        </div>
        
        {/* XP Ledger */}
        <div className="bg-slate-900 border border-slate-800 p-3 flex flex-col items-end rounded-none shadow-xl">
          <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Tus Reservas Estelares</span>
          <div className="text-2xl font-mono font-black text-[#facc15] flex items-center gap-1.5 mt-0.5">
            💎 {playerXp} <span className="text-xs text-slate-400 font-semibold uppercase font-sans">XP</span>
          </div>
          <span className="text-[9px] text-amber-500/70 font-bold font-mono">rango del héroe: Lvl {playerLevel}</span>
        </div>
      </div>

      {/* CORE SPLIT SCREEN */}
      <div className="flex-1 w-full max-w-6xl grid grid-cols-1 md:grid-cols-12 gap-6 h-[60vh] max-h-[500px]">
        {/* Left Side: Active Cards list */}
        <div className="md:col-span-3 bg-slate-950/50 border border-slate-850 p-4 rounded-none flex flex-col gap-2 overflow-y-auto w-full scrollbar-none">
          <span className="text-[10px] font-black tracking-widest text-[#38bdf8] uppercase mb-2 border-b border-slate-800/60 pb-1.5 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" /> Tu Arsenal ({activeWeapons.length})
          </span>
          {activeWeapons.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500">
              <span className="text-2xl">🥀</span>
              <p className="text-[10px] uppercase font-bold mt-2 leading-relaxed">No posees cartas de armas activas aún.</p>
            </div>
          ) : (
            activeWeapons.map(cardId => {
              const meta = cardNames[cardId];
              const isSelected = selectedCard === cardId;
              const currentTree = CARD_SKILL_TREES[cardId] || [];
              const unlockedCount = currentTree.filter(n => purchasedSkills[n.id]).length;
              
              return (
                <button
                  key={cardId}
                  onClick={() => {
                    setSelectedCard(cardId);
                    setSelectedNodeId(''); // reset node inspection
                  }}
                  className={`w-full text-left p-3 border rounded-none flex items-center justify-between transition-all cursor-pointer ${
                    isSelected 
                      ? 'border-[#facc15] bg-yellow-950/15 shadow-[0_0_15px_#facc1515]' 
                      : 'border-slate-850 hover:border-slate-750 bg-slate-900/60 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl bg-black/20 w-10 h-10 flex items-center justify-center border border-white/5 rounded-none">{meta?.emoji}</span>
                    <div>
                      <strong className="text-xs uppercase font-black text-white block truncate w-32">{meta?.name}</strong>
                      <span className="text-[8.5px] font-mono text-slate-500 uppercase font-black mt-0.5">Nodos: {unlockedCount}/5</span>
                    </div>
                  </div>
                  {unlockedCount === 5 ? (
                    <span className="text-emerald-400 font-mono text-[9px] font-black animate-pulse">MAX ⭐</span>
                  ) : (
                    <span className="text-[10px] bg-slate-950 py-0.5 px-2 border border-slate-800 text-slate-400 font-mono rounded-none">
                      LV {unlockedCount + 1}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Middle Col: Constellation Node Web */}
        <div className="md:col-span-5 bg-slate-950/80 border border-slate-850 p-4 rounded-none flex flex-col relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3 z-10 shrink-0">
            <span className="text-[10px] text-yellow-400 font-black uppercase tracking-widest flex items-center gap-1">
              🧬 Constelación de Destinos
            </span>
            <span className="text-[9px] font-mono text-slate-500">Haz clic en un nodo para inspeccionar</span>
          </div>

          <div className="flex-1 w-full relative z-10 min-h-[300px]">
            {/* SVG Connector Lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
              {/* Lines from Root (No. 0) to Branched Children (No.1 and No.2) */}
              <line x1="50%" y1="18%" x2="25%" y2="52%" stroke={purchasedSkills[skillTree[0]?.id] ? '#10b981' : '#334155'} strokeWidth="3" strokeDasharray={!purchasedSkills[skillTree[0]?.id] ? '4 4' : 'none'} className="transition-all" />
              <line x1="50%" y1="18%" x2="75%" y2="52%" stroke={purchasedSkills[skillTree[0]?.id] ? '#10b981' : '#334155'} strokeWidth="3" strokeDasharray={!purchasedSkills[skillTree[0]?.id] ? '4 4' : 'none'} className="transition-all" />

              {/* Line from left branch (No. 1) to sub-left synergy (No. 3) */}
              <line x1="25%" y1="52%" x2="25%" y2="84%" stroke={purchasedSkills[skillTree[1]?.id] ? '#10b981' : '#334155'} strokeWidth="3" strokeDasharray={!purchasedSkills[skillTree[1]?.id] ? '4 4' : 'none'} className="transition-all" />

              {/* Line from right branch (No. 2) to ultimate mutation (No. 4) */}
              <line x1="75%" y1="52%" x2="75%" y2="84%" stroke={purchasedSkills[skillTree[2]?.id] ? '#10b981' : '#334155'} strokeWidth="3" strokeDasharray={!purchasedSkills[skillTree[2]?.id] ? '4 4' : 'none'} className="transition-all" />
            </svg>

            {/* Interactive Node Spheres */}
            {skillTree.map((node, index) => {
              const pos = nodePositions[index] || { left: '50%', top: '50%', label: 'N/A' };
              const isInspected = activeNode?.id === node.id;
              const hasBought = !!purchasedSkills[node.id];
              const parentIds = node.parents || [];
              const canBuy = parentIds.every(pid => purchasedSkills[pid]) && !hasBought;
              const isLocked = !parentIds.every(pid => purchasedSkills[pid]) && !hasBought;

              let orbClass = "border-slate-800 bg-slate-900 hover:border-slate-400 text-slate-300 hover:scale-105 shadow-md";
              if (hasBought) {
                orbClass = "border-2 border-emerald-500 bg-emerald-950/85 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:scale-105";
              } else if (isLocked) {
                orbClass = "border-2 border-slate-900 bg-[#020617] text-slate-600 cursor-not-allowed opacity-50";
              } else if (canBuy) {
                orbClass = "border-2 border-amber-500 bg-amber-950/40 text-amber-300 hover:scale-105 animate-pulse shadow-[0_0_12px_rgba(245,158,11,0.2)]";
              }

              if (isInspected) {
                orbClass += " ring-2 ring-yellow-400 ring-offset-2 ring-offset-slate-950 scale-110 z-20";
              }

              return (
                <button
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  style={{ left: pos.left, top: pos.top }}
                  className={`absolute w-[55px] h-[55px] rounded-full flex flex-col items-center justify-center transition-all cursor-pointer z-10 ${orbClass}`}
                >
                  <span className="text-xl select-none leading-none">{node.emoji}</span>
                  <span className="text-[7.5px] font-mono tracking-widest font-black uppercase text-white/50 bg-black/40 px-1 rounded-sm mt-0.5 truncate max-w-[45px]">
                    {pos.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Col: Node Detailed Inspector */}
        <div className="md:col-span-4 bg-slate-900/60 border border-slate-850 p-5 rounded-none flex flex-col justify-between overflow-y-auto">
          {activeNode ? (
            (() => {
              const hasBought = !!purchasedSkills[activeNode.id];
              const parentIds = activeNode.parents || [];
              const canBuy = parentIds.every(pid => purchasedSkills[pid]) && !hasBought && playerXp >= activeNode.xpCost;
              const isLocked = !parentIds.every(pid => purchasedSkills[pid]) && !hasBought;

              let actionText = "AUTORIZAR MEJORA";
              let actionColor = "bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black cursor-pointer shadow-[0_0_15px_rgba(250,204,21,0.35)] active:scale-95";
              if (hasBought) {
                actionText = "🌟 ADQUIRIDO";
                actionColor = "bg-emerald-950/40 text-emerald-400 border border-emerald-500/25 cursor-not-allowed font-semibold text-xs";
              } else if (isLocked) {
                actionText = "🔒 COMPORTAMIENTO BLOQUEADO";
                actionColor = "bg-slate-950 text-slate-500 border border-slate-850/60 cursor-not-allowed font-semibold text-xs";
              } else if (playerXp < activeNode.xpCost) {
                actionText = `💎 FALTAN ${activeNode.xpCost - playerXp} XP`;
                actionColor = "bg-rose-950/20 text-rose-400 border border-rose-500/10 cursor-not-allowed font-bold text-xs";
              }

              return (
                <div className="flex-1 flex flex-col justify-between h-full">
                  <div>
                    {/* Orb Identity header */}
                    <div className="flex items-center gap-3 border-b border-slate-800 pb-3 mb-4">
                      <div className="w-[44px] h-[44px] bg-slate-950 border border-slate-800 rounded-none flex items-center justify-center text-2xl scale-100 shadow-md">
                        {activeNode.emoji}
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white uppercase tracking-wider leading-tight">{activeNode.name}</h4>
                        <span className="text-[9px] font-mono text-cyan-400 uppercase font-black tracking-widest mt-0.5 block">
                          Rama {activeNode.category === 'damage' ? 'Alfa (Daño)' : activeNode.category === 'speed' ? 'Beta (Frecuencia)' : 'Sinergia'}
                        </span>
                      </div>
                    </div>

                    {/* Requirements Ledger */}
                    <div className="bg-slate-950 border border-slate-850 p-2 text-left font-mono rounded-none mb-4">
                      <div className="flex justify-between text-[10px] pb-1 border-b border-slate-900/60 font-semibold text-slate-400">
                        <span>ESTADO:</span>
                        <strong className={hasBought ? 'text-emerald-400' : isLocked ? 'text-rose-500' : 'text-amber-400'}>
                          {hasBought ? 'ADQUIRIDO' : isLocked ? 'BLOQUEADO' : 'SINTONIZABLE'}
                        </strong>
                      </div>
                      <div className="flex justify-between text-[10px] pt-1 font-semibold text-slate-400">
                        <span>LIGA CONEXA:</span>
                        <span className="text-slate-300">
                          {parentIds.length === 0 ? 'REQUERIMIENTO INICIAL' : `DEPENDE DE NODO (${parentIds[0].toUpperCase()})`}
                        </span>
                      </div>
                    </div>

                    {/* Description Paragraph */}
                    <div className="text-slate-300 text-xs text-left leading-relaxed font-normal bg-black/10 p-3 border border-white/5 rounded-none mb-6">
                      <p className="text-[10px] text-slate-500 font-black mb-1 tracking-wider uppercase">EFECTO CUÁNTICO:</p>
                      {activeNode.description}
                    </div>
                  </div>

                  {/* Actions purchase button */}
                  <div className="border-t border-slate-855 pt-4 mt-4">
                    <div className="flex justify-between text-xs font-mono font-bold text-slate-400 mb-3 uppercase tracking-wider">
                      <span>Inversión del Ritual:</span>
                      <strong className="text-white">💎 {activeNode.xpCost} XP</strong>
                    </div>

                    <button
                      onClick={() => {
                        if (canBuy) {
                          onBuySkill(activeNode.id, activeNode.xpCost);
                        }
                      }}
                      disabled={!canBuy}
                      className={`w-full py-3.5 text-xs uppercase tracking-widest text-center transition-all ${actionColor}`}
                    >
                      {actionText}
                    </button>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500">
              <span className="text-2xl animate-spin">🌌</span>
              <p className="text-[10px] font-bold uppercase mt-2 tracking-wider">Esperando canalización del Altar...</p>
            </div>
          )}
        </div>
      </div>

      {/* FOOTER ACTION PANEL */}
      <div className="w-full max-w-6xl mt-4 border-t border-slate-800 pt-5 flex justify-between items-center bg-slate-950">
        <div className="flex items-center gap-2 text-slate-400 text-xs">
          <HelpCircle className="w-4 h-4 text-cyan-400" />
          <span>Permanecerás a salvo mientras este altar esté abierto. El juego se reanudará al cerrarlo.</span>
        </div>
        <button
          onClick={onClose}
          className="px-8 py-3 rounded-none bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-black text-xs uppercase tracking-[0.2em] transition-all duration-150 cursor-pointer shadow-[0_0_15px_rgba(34,211,238,0.3)] hover:shadow-[0_0_25px_rgba(34,211,238,0.5)] border-2 border-cyan-200"
        >
          Volver a la Batalla 🚀
        </button>
      </div>
    </div>
  );
}
