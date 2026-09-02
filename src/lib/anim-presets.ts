// Animaciones predeterminadas seleccionables desde el editor.
// Cada preset define su clase .eax-<id> + keyframes. El AnimationApplier
// inyecta el CSS y añade las clases a los elementos marcados con
// data-anim-target.

export interface AnimPreset {
  id: string;
  label: string; // etiqueta visible (ES)
  loopFriendly?: boolean; // pensada para repetirse en bucle
  css: string;
}

const kf = (id: string, css: string) =>
  `@keyframes eax-${id} { ${css} } .eax-${id} { animation-name: eax-${id}; animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); animation-fill-mode: both; }`;

export const ANIM_PRESETS: AnimPreset[] = [
  {
    id: "fadeIn",
    label: "Aparición suave",
    css: kf("fadeIn", "from { opacity: 0 } to { opacity: 1 }"),
  },
  {
    id: "fadeInUp",
    label: "Entrada desde abajo",
    css: kf("fadeInUp", "from { opacity: 0; transform: translateY(30px) } to { opacity: 1; transform: none }"),
  },
  {
    id: "fadeInDown",
    label: "Entrada desde arriba",
    css: kf("fadeInDown", "from { opacity: 0; transform: translateY(-30px) } to { opacity: 1; transform: none }"),
  },
  {
    id: "fadeInLeft",
    label: "Entrada desde la izquierda",
    css: kf("fadeInLeft", "from { opacity: 0; transform: translateX(-36px) } to { opacity: 1; transform: none }"),
  },
  {
    id: "fadeInRight",
    label: "Entrada desde la derecha",
    css: kf("fadeInRight", "from { opacity: 0; transform: translateX(36px) } to { opacity: 1; transform: none }"),
  },
  {
    id: "zoomIn",
    label: "Zoom de acercamiento",
    css: kf("zoomIn", "from { opacity: 0; transform: scale(0.82) } to { opacity: 1; transform: none }"),
  },
  {
    id: "zoomOut",
    label: "Zoom de alejamiento",
    css: kf("zoomOut", "from { opacity: 0; transform: scale(1.18) } to { opacity: 1; transform: none }"),
  },
  {
    id: "bounceIn",
    label: "Rebote elástico",
    css: kf(
      "bounceIn",
      `0% { opacity: 0; transform: scale(0.5) }
       55% { opacity: 1; transform: scale(1.08) }
       75% { transform: scale(0.97) }
       100% { transform: scale(1) }`,
    ),
  },
  {
    id: "flipInX",
    label: "Giro horizontal 3D",
    css: kf(
      "flipInX",
      `0% { opacity: 0; transform: perspective(900px) rotateX(-70deg) }
       100% { opacity: 1; transform: perspective(900px) rotateX(0) }`,
    ),
  },
  {
    id: "flipInY",
    label: "Giro vertical 3D",
    css: kf(
      "flipInY",
      `0% { opacity: 0; transform: perspective(900px) rotateY(70deg) }
       100% { opacity: 1; transform: perspective(900px) rotateY(0) }`,
    ),
  },
  {
    id: "rotateIn",
    label: "Entrada giratoria",
    css: kf("rotateIn", "from { opacity: 0; transform: rotate(-10deg) scale(0.9) } to { opacity: 1; transform: none }"),
  },
  {
    id: "blurIn",
    label: "Aparición con desenfoque",
    css: kf("blurIn", "from { opacity: 0; filter: blur(14px) } to { opacity: 1; filter: blur(0) }"),
  },
  {
    id: "trackingIn",
    label: "Letras que se comprimen",
    css: kf(
      "trackingIn",
      `0% { opacity: 0; letter-spacing: 0.6em }
       100% { opacity: 1; letter-spacing: normal }`,
    ),
  },
  {
    id: "slideBlurIn",
    label: "Deslizar con desenfoque",
    css: kf(
      "slideBlurIn",
      `from { opacity: 0; transform: translateX(-26px); filter: blur(8px) }
       to { opacity: 1; transform: none; filter: blur(0) }`,
    ),
  },
  {
    id: "pulse",
    label: "Pulso (latido)",
    loopFriendly: true,
    css: kf(
      "pulse",
      `0%, 100% { transform: scale(1) }
       50% { transform: scale(1.055) }`,
    ),
  },
  {
    id: "float",
    label: "Flotar arriba y abajo",
    loopFriendly: true,
    css: kf(
      "float",
      `0%, 100% { transform: translateY(0) }
       50% { transform: translateY(-9px) }`,
    ),
  },
  {
    id: "wiggle",
    label: "Sacudida juguetona",
    loopFriendly: true,
    css: kf(
      "wiggle",
      `0%, 100% { transform: rotate(0) }
       25% { transform: rotate(1.6deg) }
       75% { transform: rotate(-1.6deg) }`,
    ),
  },
  {
    id: "glowPulse",
    label: "Resplandor dorado pulsante",
    loopFriendly: true,
    css: kf(
      "glowPulse",
      `0%, 100% { filter: drop-shadow(0 0 2px rgba(201,162,39,0.25)) }
       50% { filter: drop-shadow(0 0 14px rgba(201,162,39,0.75)) }`,
    ),
  },
  {
    id: "shine",
    label: "Brillo que recorre (metálico)",
    loopFriendly: true,
    css:
      `@keyframes eax-shine { 0% { background-position: -200% center } 100% { background-position: 200% center } }
       .eax-shine { animation-name: eax-shine; animation-timing-function: linear; animation-fill-mode: both;
         background: linear-gradient(110deg, currentColor 42%, rgba(255,235,170,0.95) 50%, currentColor 58%);
         background-size: 200% auto; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }`,
  },
  {
    id: "heartbeat",
    label: "Latido de corazón",
    loopFriendly: true,
    css: kf(
      "heartbeat",
      `0%, 40%, 100% { transform: scale(1) }
       10% { transform: scale(1.09) }
       20% { transform: scale(1.03) }
       30% { transform: scale(1.08) }`,
    ),
  },
  {
    id: "swing",
    label: "Columpio suave",
    loopFriendly: true,
    css: kf(
      "swing",
      `0%, 100% { transform: rotate(0) }
       20% { transform: rotate(2.4deg) }
       60% { transform: rotate(-2.4deg) }`,
    ),
  },
  {
    id: "gradientMove",
    label: "Degradado dorado en movimiento",
    loopFriendly: true,
    css:
      `@keyframes eax-gradientMove { 0% { background-position: 0% 50% } 50% { background-position: 100% 50% } 100% { background-position: 0% 50% } }
       .eax-gradientMove { animation-name: eax-gradientMove; animation-timing-function: ease-in-out; animation-fill-mode: both;
         background: linear-gradient(270deg, #c9a227, #f4e2a0, #8f6b12, #c9a227);
         background-size: 400% 400%; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }`,
  },
];

/** Velocidades seleccionables. */
export const ANIM_SPEEDS = [
  { value: "slow", label: "Lenta", css: ".eax-slow { animation-duration: 1.5s !important }" },
  { value: "normal", label: "Normal", css: ".eax-normal { animation-duration: 0.75s !important }" },
  { value: "fast", label: "Rápida", css: ".eax-fast { animation-duration: 0.4s !important }" },
] as const;

export type AnimSpeed = (typeof ANIM_SPEEDS)[number]["value"];

/** Retardos seleccionables (útil para escalonar elementos). */
export const ANIM_DELAYS = [
  { value: "0", label: "Sin retardo", css: ".eax-d0 { animation-delay: 0s !important }" },
  { value: "0.15", label: "0,15 s", css: ".eax-d1 { animation-delay: 0.15s !important }" },
  { value: "0.3", label: "0,3 s", css: ".eax-d2 { animation-delay: 0.3s !important }" },
  { value: "0.5", label: "0,5 s", css: ".eax-d3 { animation-delay: 0.5s !important }" },
  { value: "0.8", label: "0,8 s", css: ".eax-d4 { animation-delay: 0.8s !important }" },
] as const;

const LOOP_CSS = ".eax-loop { animation-iteration-count: infinite !important }";
const REPLAY_HELPER =
  "@keyframes eax-replay { from { opacity: 0.999 } to { opacity: 1 } } .eax-replay { animation-name: eax-replay !important; animation-duration: 1ms !important }";

/** CSS completo de todos los presets + modificadores. */
export function buildPresetCss(): string {
  return [
    ...ANIM_PRESETS.map((p) => p.css),
    ...ANIM_SPEEDS.map((s) => s.css),
    ...ANIM_DELAYS.map((d) => d.css),
    LOOP_CSS,
    REPLAY_HELPER,
  ].join("\n");
}

export function findPreset(id: string): AnimPreset | undefined {
  return ANIM_PRESETS.find((p) => p.id === id);
}
