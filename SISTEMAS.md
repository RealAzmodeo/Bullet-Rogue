# MANUAL DE SISTEMAS: EMOJI SURVIVORS 🪐
Bienvenidos al manual técnico conceptual de **Emoji Survivors**, un simulador táctico de supervivencia con construcción de mazos en tiempo real y reacciones dinámicas. Este documento detalla de manera conceptual, accesible y en lenguaje natural todos los engranajes, rituales y sistemas matemáticos que sostienen el combate y el progreso en la simulación.

---

## 1. EL PROTAGONISTA: EL CHASIS ROBÓTICO Y LOS SUPERVIVIENTES
El jugador controla un chasis cibernético sintonizador en un plano bidimensional. Cada chasis representa una unidad táctica única con fortalezas predefinidas, perfiles de salud, velocidades de desplazamiento y un armamento inicial exclusivo (su mazo primario).

### Atributos Fundamentales del Chasis:
*   **Puntos de Salud (HP):** La integridad estructural del chasis. Si este valor llega a cero, el núcleo se desestabiliza provocando un colapso inminente (Fin de la Partida).
*   **Velocidad de Movimiento:** La agilidad del robot para maniobrar entre las multitudes invasoras y sintonizar santuarios.
*   **Radio Magnético:** La distancia a la cual los componentes y gemas de experiencia en el suelo son atraídos gravitacionalmente hacia tu chasis de forma automatizada.
*   **Multiplicador de Daño:** El coeficiente global que amplifica el poder de impacto de todas tus cartas activas.

---

## 2. EL MOTOR DE CARTAS: LA COLA DE ACCIÓN Y EJECUCIÓN
En lugar de disparar armas fijas de forma independiente, el robot opera mediante un **procesador de ejecución de cola secuencial (Mazo Ciclo)**.

### El Ciclo del Armamento:
1.  **Pila de Robo (Draw Pile):** Tu inventario de cartas armadas listas para ejecutarse. El sistema lee la carta superior del mazo.
2.  **Tiempo de Canalización (Caster Time):** El robot requiere un instante para recopilar energía y ejecutar el componente. Un indicador en forma de haz estelar rodea al robot mientras canaliza.
3.  **Ejecución del Ataque:** La carta detona su efecto letal (proyectiles, campos de fuerza, tormentas u ondas de choque).
4.  **Pila de Descarte (Discard Pile):** Al consumirse los componentes u municiones de la carta actual, ésta se descarta y el procesador pasa de inmediato a la siguiente carta del mazo de robo.

---

## 3. EL RITUAL DE REBARAJADO (THE SHUFFLE SYSTEM)
¿Qué ocurre cuando te quedas sin cartas en tu pila de robo? Tu catalizador de energía entra en **estado de reinvención y autorecarga (Shuffle)**.

### El Período de Inactividad Cósmica:
Durante el rebarajado, tu armamento queda temporalmente inactivo mientras las cartas descartadas se mezclan, purifican y regresan a la pila de robo. Este es el momento de mayor vulnerabilidad táctica, pero también de mayor recompensa bajo bendiciones específicas.

### Las Bendiciones del Altar Ritual Detonante:
Al visitar los altares rituales filtrados, el jugador puede sintonizar hasta un máximo de tres bendiciones exclusivas del rebarajado:
*   **Pies Ligeros:** Duplica la agilidad y velocidad de escape terrestre del robot mientras barajeas, permitiéndote evadir embestidas mortales.
*   **Recarga Estática:** Desata arcos eléctricos letales y constantes a tu alrededor mientras el cargador esté barajando, usándolos de cobertura defensiva.
*   **Alquimia de Descarte:** Canaliza el descarte para regenerar salud vital instantánea al completar cada mezcla.

---

## 4. GEMAS, SUBIDA DE NIVEL Y MUTACIÓN MUTUAL
Cada enemigo abatido deja caer en su punto de colapso una gema de datos residuales (Experiencia).

### El Flujo del Progreso:
*   **Colecta Magnética:** Al absorber gemas de experiencia, la barra superior se llena de forma acumulativa.
*   **Nivel Sintonizado:** Al subir de nivel, el núcleo sintoniza un flujo directo que cura de inmediato un **10% de la salud máxima** del robot.
*   **Menú de Selección de Mutación (Level Up Overlay):** El tiempo se distorsiona (pausa del simulador) y la matriz te ofrece elegir una de tres cartas aleatorias de mejora.

### Tipos de Cartas de Elección:
1.  **Armamento Activo (Weapons):** Nuevas disciplinas y proyectiles ofensivos (fuego, gélidos, dagas de precisión, sierras rotatorias, etc.) que se integran como cartas activas en tu cola de mazo.
2.  **Robótica Pasiva (Passives):** Habilidades adicionales de efecto sostenido vinculadas a las mecánicas base del juego.
3.  **Mejoras de Chasis (Stats):** Fortalecimiento directo de tus estadísticas estructurales primarias (Blindaje de Titanio para Máx HP, Nano-Regeneración constante, Potenciador de Daño global, o Sobrecarga de Imanes corporales).
4.  **Reliquias Legendarias (Relics):** Objetos de tecnología ancestral pesada extremadamente escasos. Otorgan bonificadores colosales (por ejemplo, imanes del 50%, aumentos del 35% de velocidad de carga de santuarios, o restauraciones masivas).

---

## 5. REACCIONES ELEMENTALES DINÁMICAS
Los ataques impregnan a los enemigos con marcas de estado elementales persistentes. El verdadero arte de la supervivencia radica en la colisión oportuna de estos estados para detonar reacciones elementales devastadoras:

*   **Mitigación Térmica (Fuego 🔥 + Hielo ❄️):** Verter llamas intensas sobre enemigos congelados por escarcha desata un choque térmico extremo instantáneo. Elimina sus marcas de estado e inflige un masivo golpe de daño directo que detona una onda expansiva de empuje sobre las hordas colindantes.
*   **Combustión Química (Veneno 🧪 + Fuego 🔥):** Propiciar calor térmico a un oponente envenenado con ácido biocubículo desata una deflagración violenta instantánea. Esta explosión no solo destruye los escudos enemigos, sino que contagia de inmediato quemaduras e infecciones letales a todas las hordas adyacentes.
*   **Tormenta Singular (Rayo 🌩️ + Vacío 🌌):** Al lanzar arcos de voltios eléctricos de alto voltaje sobre oponentes inestables con cargas de vacío cósmico, se crea una micro-singularidad gravitatoria. Esta singularidad absorbe temporalmente a los enemigos cercanos, multiplicando el daño del rayo encadenado exponencialmente según la densidad del grupo.
*   **Fragmentación Glacial (Hielo ❄️ + Espectral 🗡️):** Asestar impactos holo-spirit (fantasmas u hojas danzantes) sobre un objetivo congelado (5 acumulaciones criogénicas) propicia una ruptura catastrófica del chasis criogénico. Causa daño destructivo masivo instantáneo y fragmenta el hielo en filosas esquirlas que salen volando en todas direcciones aniquilando al resto de la horda.

---

## 6. SANTUARIOS DE PODER Y EL ALTAR DE HABILIDADES (GOD ALTAR)
Repartidos estratégicamente sobre el mapa cósmico, se encuentran misteriosas estructuras rúnicas conocidas como **Santuarios de Poder**.

### Cargar los Santuarios:
*   Para activar un santuario, el robot debe posicionarse y permanecer pacientemente dentro de sus límites. Un indicador circular marcará visualmente tu progreso.
*   Al alcanzar el **100% de carga**, el santuario detona en una onda propulsora masiva, otorgándote valiosas recompensas acumulativas como nubes de gemas, tótems de limpieza, y la apertura del canal de comunión cósmica directa: **El Altar de Habilidades**.

### El Altar de Habilidades e Inspector detailed:
Al abrir este altar, el combate se pausa permitiéndote gastar la Experiencia (XP) acumulada de la partida en expandir el potencial estructural de cada arma única de forma permanente en verdaderos árboles de destreza independientes de 5 nodos:
*   **Estructura del Árbol de Constelación:**
    1.  *Raíz (Root Node):* Habilidad básica calibrada.
    2.  *Rama Alfa (Damage Tree):* Dobla o amplifica letalmente los valores numéricos y alcances de daño.
    3.  *Rama Beta (Speed/Frequency Tree):* Optimización de servos y recortes mecánicos para disparar proyectiles más seguidos.
    4.  *Nodo Sinergia (Synergy Node):* Enlaces cuánticos avanzados.
    5.  *Nodo Mutación (Ultimate Node):* Mutación extraordinaria letal que redefine el comportamiento balístico y elemental del arma.
*   **Flujo de Adquisición:** Un nodo solo puede ser reclamado e investido si posees la XP requerida y has desbloqueado previamente sus nodos raíz dependientes.

---

## 7. EL BESTIARIO: EL ECOSISTEMA INVASOR
Las hordas alienígenas e imitadores digitales buscan asaltar el núcleo de tu robot. Cada criatura posee comportamientos e historiales codificados:

*   **Slime Cibernético (🟢):** Fluido biosintético básico. Avanza en trayectorias lineales buscando la proximidad táctica.
*   **Sonda Sónica / Murciélago (🦇):** Drones biomecánicos aéreos ligeros de alta velocidad que oscilan lateralmente en zig-zag (onda senoidal), eludiendo disparos directos estándar.
*   **Espectro de Datos (👻):** Flujo errático holográfico. Flotan de forma evasiva acelerando de forma periódica e impredecible.
*   **Zombi Corruptor (🧟):** Placas robóticas poseídas de blindaje pesado. Movimiento sumamente lento pero con imponentes umbrales de resistencia vital.
*   **Robot de Asalto / Vampiro (🤖 / 🧛):** Androides mecanizados de alta cilindrada. Reemplazaron sus alas biológicas por servomotores enfocados puramente en romper la guardia física del robot.
*   **Lanzador Alienígena / Demonio (👽):** Criaturas equipadas con blásters pesados térmicos. Se detienen a media distancia para lanzar proyectiles lineales dañinos sobre las coordenadas del jugador.
*   **Virus Coloidal (🦠):** Colonia bacteriana densa. Al destruirse la cápsula, desova de inmediato tres microorganismos veloces sedientos de metralla.
*   **Araña Cibernética (🕷️):** Unidades velocistas ultrarápidas perimetrales letales que coordinan embestidas directas.
*   **Dragón de Datos (🐲) / Cráneo Ancestral (💀):** Monstruos de asalto masivos y Jefes Cósmicos. Vuelan libremente a ritmos formidables propiciando asedios de daño orbital impenetrables.

---

## 8. METAGAME: LA TIENDA DE CIRCUITOS Y CRECIMIENTO PERMANENTE
Todo el oro recolectado de los cofres de combate, gemas especiales de cargamento y reclamación directa del nexo de Logros, se acumula permanentemente en tu cuenta central.

Al salir del plano de batalla (Menú Principal), puedes ingresar a la **Tienda Metagame**. Aquí inviertes tus reservas de oro en instalar actualizaciones de hardware definitivas aplicables retroactivamente a cualquier superviviente que elijas para tus próximas expediciones:
*   **Blindaje Extra de Chasis:** Suma +20 HP permanentes por nivel a tu resistencia vital.
*   **Mejora de Propulsores:** Agrega +5% de agilidad cinética de velocidad base.
*   **Acelerador de Procesador (Canalización Veloz):** Reduce de forma permanente la canalización previa al lanzamiento de cartas un 5%.
*   **Bobinas de Inducción Magnética:** Amplifica tu radio de absorción magnética de gemas un 15% por rango de circuito.
*   **Regeneración Permanente (Nano-Reparadores):** Permite curarte un 0.5 HP por segundo continuamente de forma pasiva en batalla.

---

## 9. SISTEMA DE LOGROS: CRISTALIZACIÓN Y RETOS
Un avanzado panel de records monitorea constantemente tu desempeño. Cumplir hitos históricos (como superar ciertos límites de derrotas, permanecer vivos por más de 5 minutos, o maximizar la resistencia de vuestro chasis) te recompensa con:
1.  **Enormes Sacos de Oro Metagame:** Permitiendo saltos tecnológicos gigantes en la tienda metagame.
2.  **Desbloqueo de Supervivientes de Élite:** Revelar héroes con arsenales, afinidades y bonos iniciales legendarios específicos para dominar la horda alienígena.
