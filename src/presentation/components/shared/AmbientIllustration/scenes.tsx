import type { ReactNode } from 'react';
import { P, type SceneKey } from './ambientIllustration.config';

/**
 * Cenas ilustradas (SVG puro, 320×200) de cada ambiente do apartamento.
 * Traço grafite + cores do design system, estilo editorial plano.
 */

const S = { stroke: P.ink, strokeWidth: 2.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const FLOOR_Y = 152;

function Room({ wall, floor, children }: { wall: string; floor: string; children: ReactNode }) {
  return (
    <>
      <rect x="0" y="0" width="320" height={FLOOR_Y} fill={wall} />
      <rect x="0" y={FLOOR_Y} width="320" height={200 - FLOOR_Y} fill={floor} />
      <line x1="0" y1={FLOOR_Y} x2="320" y2={FLOOR_Y} {...S} />
      {children}
    </>
  );
}

function Shadow({ cx, w }: { cx: number; w: number }) {
  return <ellipse cx={cx} cy={FLOOR_Y + 4} rx={w / 2} ry="4" fill={P.shadow} />;
}

function Plant({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 C-14 -10 -18 -30 -8 -40 C-2 -28 2 -14 0 0Z" fill={P.sage} {...S} />
      <path d="M0 0 C12 -12 20 -30 12 -44 C4 -32 -2 -16 0 0Z" fill={P.sageMid} {...S} />
      <path d="M0 0 C-4 -18 2 -36 0 -52 C8 -38 8 -18 0 0Z" fill={P.sage} {...S} />
      <path d="M-11 0 H11 L8 20 H-8Z" fill={P.terra} {...S} />
    </g>
  );
}

function Frame({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children?: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="2" fill={P.white} {...S} />
      {children}
    </g>
  );
}

function Window({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="3" fill="#EAF2F6" {...S} />
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} {...S} />
      <line x1={x} y1={y + h * 0.55} x2={x + w} y2={y + h * 0.55} {...S} />
      <path d={`M${x + 6} ${y + h * 0.45} l10 -12 M${x + w / 2 + 6} ${y + h * 0.45} l10 -12`} stroke={P.white} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function HexTiles({ x, y, w, h, color, line }: { x: number; y: number; w: number; h: number; color: string; line: string }) {
  const r = 8;
  const dx = r * Math.sqrt(3);
  const cells: ReactNode[] = [];
  for (let row = 0, cy = y; cy < y + h + r; row++, cy += r * 1.5) {
    for (let cx = x + (row % 2 ? dx / 2 : 0); cx < x + w + dx; cx += dx) {
      const pts = Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i + Math.PI / 6;
        return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
      }).join(' ');
      cells.push(<polygon key={`${row}-${cx.toFixed(0)}`} points={pts} fill={color} stroke={line} strokeWidth="1.2" />);
    }
  }
  const id = `hex-${x}-${y}-${w}-${h}`;
  return (
    <g>
      <clipPath id={id}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
      <g clipPath={`url(#${id})`}>{cells}</g>
      <rect x={x} y={y} width={w} height={h} fill="none" {...S} />
    </g>
  );
}

/* ── Cenas ─────────────────────────────────────────────────────────────── */

function Bathroom() {
  return (
    <Room wall={P.steelLight} floor={P.stone}>
      <HexTiles x={0} y={96} w={150} h={56} color={P.white} line="#C9D6E2" />
      {/* box preto de 4 folhas */}
      <Shadow cx={238} w={110} />
      <rect x="186" y="22" width="104" height="130" fill="#EEF4F8" opacity="0.8" />
      {[186, 212, 238, 264].map((x) => (
        <rect key={x} x={x} y="22" width="26" height="130" fill="none" stroke={P.ink} strokeWidth="3" />
      ))}
      <path d="M220 40 q8 0 8 8 v14" fill="none" {...S} />
      <circle cx="228" cy="66" r="6" fill={P.stone} {...S} />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={222 + i * 6} y1="76" x2={220 + i * 6} y2="92" stroke={P.steel} strokeWidth="2" strokeDasharray="3 5" strokeLinecap="round" />
      ))}
      {/* espelho redondo */}
      <circle cx="84" cy="44" r="26" fill="#EAF2F6" {...S} />
      <path d="M70 36 l12 -12" stroke={P.white} strokeWidth="4" strokeLinecap="round" />
      {/* bancada + gaveteiro */}
      <Shadow cx={84} w={110} />
      <rect x="30" y="88" width="108" height="8" rx="2" fill={P.white} {...S} />
      <path d="M68 88 q0 -10 16 -10 q16 0 16 10" fill={P.white} {...S} />
      <path d="M84 78 v-8 h8" fill="none" {...S} />
      <rect x="36" y="96" width="96" height="44" fill={P.wood} {...S} />
      <line x1="84" y1="96" x2="84" y2="140" {...S} />
      <line x1="36" y1="118" x2="132" y2="118" {...S} />
      <line x1="56" y1="104" x2="64" y2="104" {...S} />
      <line x1="104" y1="104" x2="112" y2="104" {...S} />
      <line x1="56" y1="126" x2="64" y2="126" {...S} />
      <line x1="104" y1="126" x2="112" y2="126" {...S} />
      <line x1="42" y1="140" x2="42" y2="152" {...S} />
      <line x1="126" y1="140" x2="126" y2="152" {...S} />
      <Plant x={160} y={132} s={0.55} />
      {/* toalha */}
      <line x1="146" y1="40" x2="172" y2="40" {...S} />
      <path d="M150 40 h18 v32 q-9 4 -18 0Z" fill={P.terra} {...S} />
    </Room>
  );
}

function Kitchen() {
  return (
    <Room wall={P.amberLight} floor={P.wood}>
      <HexTiles x={20} y={64} w={280} h={36} color={P.white} line="#E6D3A8" />
      {/* armários superiores */}
      <rect x="20" y="18" width="180" height="40" fill={P.white} {...S} />
      {[80, 140].map((x) => <line key={x} x1={x} y1="18" x2={x} y2="58" {...S} />)}
      {[50, 110, 170].map((x) => <line key={x} x1={x - 6} y1="50" x2={x + 6} y2="50" {...S} />)}
      {/* coifa */}
      <path d="M226 18 h48 v18 l14 22 h-76 l14 -22Z" fill={P.stone} {...S} />
      {/* bancada preta (Preto São Gabriel) */}
      <Shadow cx={160} w={290} />
      <rect x="14" y="100" width="292" height="10" rx="2" fill={P.ink} />
      <rect x="20" y="110" width="280" height="42" fill={P.sage} {...S} />
      {[90, 160, 230].map((x) => <line key={x} x1={x} y1="110" x2={x} y2="152" {...S} />)}
      {[55, 125, 195, 265].map((x) => <line key={x} x1={x - 8} y1="120" x2={x + 8} y2="120" stroke={P.white} strokeWidth="2.5" strokeLinecap="round" />)}
      {/* cuba + torneira */}
      <rect x="96" y="98" width="52" height="5" rx="2" fill="#9AA3A8" />
      <path d="M128 100 v-22 q0 -6 -8 -6 h-6 v6" fill="none" {...S} />
      {/* cooktop + panela */}
      <rect x="226" y="97" width="58" height="4" rx="2" fill="#4A4741" />
      <path d="M238 97 v-16 h34 v16" fill={P.terra} {...S} />
      <line x1="234" y1="81" x2="276" y2="81" {...S} />
      <path d="M248 72 q4 -6 0 -12 M258 72 q4 -6 0 -12" fill="none" stroke={P.ink} strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
      {/* tábua e utensílios */}
      <rect x="40" y="84" width="34" height="16" rx="4" fill={P.wood} {...S} />
      <path d="M176 100 v-12 q0 -6 10 -6 q10 0 10 6 v12" fill={P.white} {...S} />
      <path d="M196 90 q8 0 6 8" fill="none" {...S} />
    </Room>
  );
}

function Laundry() {
  return (
    <Room wall={P.sageLight} floor={P.stone}>
      {/* varal */}
      <line x1="10" y1="20" x2="150" y2="20" {...S} />
      <path d="M30 20 h22 v28 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-2 4Z" fill={P.terra} {...S} />
      <path d="M74 20 h26 v20 h-26Z" fill={P.white} {...S} />
      <path d="M118 20 l10 0 l2 26 h-14Z" fill={P.amber} {...S} />
      {/* armário superior */}
      <rect x="170" y="18" width="130" height="44" fill={P.white} {...S} />
      <line x1="235" y1="18" x2="235" y2="62" {...S} />
      <line x1="222" y1="54" x2="230" y2="54" {...S} />
      <line x1="240" y1="54" x2="248" y2="54" {...S} />
      {/* máquina de lavar */}
      <Shadow cx={88} w={96} />
      <rect x="40" y="70" width="96" height="82" rx="6" fill={P.white} {...S} />
      <line x1="40" y1="88" x2="136" y2="88" {...S} />
      <circle cx="56" cy="79" r="3.5" fill={P.sage} />
      <rect x="100" y="76" width="26" height="6" rx="2" fill={P.stone} {...S} />
      <circle cx="88" cy="120" r="24" fill={P.steelLight} {...S} />
      <circle cx="88" cy="120" r="15" fill="#B8CCDD" {...S} />
      <path d="M76 124 q12 8 24 0" fill="none" stroke={P.white} strokeWidth="2.5" strokeLinecap="round" />
      {/* tanque com bancada */}
      <Shadow cx={236} w={120} />
      <rect x="176" y="92" width="122" height="8" rx="2" fill={P.ink} />
      <rect x="182" y="100" width="110" height="52" fill={P.wood} {...S} />
      <line x1="237" y1="100" x2="237" y2="152" {...S} />
      <path d="M262 92 v-18 q0 -6 -8 -6 h-6 v6" fill="none" {...S} />
      {/* cesto */}
      <path d="M150 124 h22 l-3 28 h-16Z" fill={P.amber} {...S} />
      <path d="M152 132 h18 M153 140 h16" stroke={P.ink} strokeWidth="1.4" />
    </Room>
  );
}

function Living() {
  return (
    <Room wall={P.terraLight} floor={P.wood}>
      {/* cortina de linho */}
      <rect x="236" y="10" width="64" height="142" fill="#F3ECE2" {...S} />
      {[250, 264, 278, 292].map((x) => <line key={x} x1={x} y1="12" x2={x - 2} y2="150" stroke={P.ink} strokeWidth="1.2" opacity="0.35" />)}
      <line x1="226" y1="10" x2="310" y2="10" {...S} />
      {/* quadros */}
      <Frame x={50} y={26} w={44} h={34}>
        <circle cx="64" cy="42" r="8" fill={P.amber} />
        <path d="M54 56 l14 -10 l10 6 l12 -8" fill="none" stroke={P.sage} strokeWidth="2.4" strokeLinecap="round" />
      </Frame>
      <Frame x={104} y={20} w={30} h={42}>
        <rect x="110" y="28" width="18" height="26" fill={P.sage} opacity="0.8" />
      </Frame>
      {/* luminária de piso */}
      <line x1="212" y1="64" x2="212" y2="150" {...S} />
      <path d="M200 64 h24 l-6 -20 h-12Z" fill={P.amberLight} {...S} />
      <ellipse cx="212" cy="151" rx="10" ry="3" fill={P.ink} />
      {/* sofá */}
      <Shadow cx={110} w={190} />
      <rect x="20" y="86" width="180" height="40" rx="14" fill={P.sage} {...S} />
      <rect x="14" y="104" width="26" height="40" rx="10" fill={P.sage} {...S} />
      <rect x="180" y="104" width="26" height="40" rx="10" fill={P.sage} {...S} />
      <rect x="38" y="112" width="144" height="28" rx="6" fill={P.sageMid} {...S} />
      <line x1="110" y1="112" x2="110" y2="140" {...S} />
      <rect x="52" y="94" width="28" height="22" rx="6" fill={P.amber} {...S} transform="rotate(-8 66 105)" />
      <line x1="30" y1="144" x2="28" y2="152" {...S} />
      <line x1="190" y1="144" x2="192" y2="152" {...S} />
      {/* tapete */}
      <ellipse cx="110" cy="176" rx="100" ry="12" fill={P.stone} {...S} />
      <Plant x={252} y={148} s={0.7} />
    </Room>
  );
}

function Bedroom() {
  return (
    <Room wall={P.stone} floor={P.wood}>
      {/* armário com porta espelhada */}
      <rect x="226" y="14" width="80" height="138" fill={P.white} {...S} />
      <rect x="232" y="20" width="34" height="126" fill="#E4EDF3" {...S} />
      <path d="M240 40 l18 -14 M240 58 l22 -18" stroke={P.white} strokeWidth="3" strokeLinecap="round" />
      <line x1="272" y1="80" x2="272" y2="96" {...S} />
      {/* cabeceira em madeira */}
      <rect x="40" y="58" width="150" height="56" rx="6" fill={P.wood} {...S} />
      {[70, 100, 130, 160].map((x) => <line key={x} x1={x} y1="58" x2={x} y2="114" stroke={P.woodDark} strokeWidth="2" />)}
      {/* cama */}
      <Shadow cx={115} w={170} />
      <rect x="30" y="112" width="170" height="30" rx="6" fill={P.white} {...S} />
      <path d="M30 120 h170 v22 h-170Z" fill={P.sageLight} {...S} />
      <path d="M96 112 h104 v30 h-104Z" fill={P.sage} {...S} />
      <rect x="44" y="98" width="44" height="18" rx="8" fill={P.white} {...S} />
      <rect x="140" y="98" width="44" height="18" rx="8" fill={P.white} {...S} />
      <line x1="34" y1="142" x2="34" y2="152" {...S} />
      <line x1="196" y1="142" x2="196" y2="152" {...S} />
      {/* criado-mudo + luminária */}
      <rect x="4" y="118" width="22" height="34" fill={P.woodDark} {...S} />
      <line x1="15" y1="118" x2="15" y2="98" {...S} />
      <path d="M5 98 h20 l-4 -14 h-12Z" fill={P.amber} {...S} />
      <Frame x={92} y={20} w={46} h={28}>
        <path d="M98 42 q10 -14 18 -4 q8 -12 18 2" fill="none" stroke={P.terra} strokeWidth="2.4" strokeLinecap="round" />
      </Frame>
    </Room>
  );
}

function Office() {
  return (
    <Room wall={P.sageLight} floor={P.stone}>
      {/* cortina blackout */}
      <rect x="4" y="12" width="40" height="140" fill={P.steel} {...S} />
      <line x1="24" y1="14" x2="22" y2="150" stroke={P.white} strokeWidth="1.2" opacity="0.4" />
      <line x1="0" y1="12" x2="50" y2="12" {...S} />
      {/* prateleira em L */}
      <path d="M60 40 h120 M60 40 v-4 M180 40 v40 h40" fill="none" stroke={P.ink} strokeWidth="4" strokeLinecap="round" />
      <rect x="70" y="20" width="8" height="20" fill={P.terra} {...S} />
      <rect x="80" y="24" width="8" height="16" fill={P.amber} {...S} />
      <rect x="90" y="18" width="8" height="22" fill={P.steel} {...S} />
      <Plant x={160} y={40} s={0.35} />
      <rect x="194" y="64" width="18" height="16" rx="2" fill={P.white} {...S} />
      {/* dois quadros abstratos */}
      <Frame x={112} y={50} w={26} h={30}>
        <circle cx="125" cy="65" r="8" fill={P.terra} />
      </Frame>
      <Frame x={144} y={50} w={26} h={30}>
        <path d="M148 76 l9 -18 l9 18Z" fill={P.sage} />
      </Frame>
      {/* mesa dupla */}
      <Shadow cx={150} w={200} />
      <rect x="54" y="104" width="196" height="8" rx="2" fill={P.white} {...S} />
      <line x1="62" y1="112" x2="62" y2="152" {...S} />
      <line x1="242" y1="112" x2="242" y2="152" {...S} />
      <line x1="152" y1="112" x2="152" y2="152" {...S} />
      {/* notebooks */}
      <path d="M86 104 l6 -24 h36 l-6 24Z" fill={P.ink} />
      <rect x="80" y="102" width="52" height="3" rx="1.5" fill="#6B6760" />
      <path d="M176 104 l6 -24 h36 l-6 24Z" fill={P.ink} />
      <rect x="170" y="102" width="52" height="3" rx="1.5" fill="#6B6760" />
      {/* cama dobrável fechada */}
      <rect x="262" y="24" width="54" height="128" rx="3" fill={P.white} {...S} />
      <rect x="268" y="30" width="42" height="116" rx="2" fill={P.wood} {...S} />
      <line x1="280" y1="88" x2="298" y2="88" {...S} />
    </Room>
  );
}

function TvPanel() {
  return (
    <Room wall={P.amberLight} floor={P.wood}>
      {/* painel ripado dupla face */}
      <rect x="70" y="10" width="180" height="142" fill={P.wood} {...S} />
      {Array.from({ length: 14 }, (_, i) => 80 + i * 12).map((x) => (
        <line key={x} x1={x} y1="10" x2={x} y2="152" stroke={P.woodDark} strokeWidth="2.4" />
      ))}
      {/* TV giratória */}
      <rect x="150" y="66" width="20" height="8" fill="#4A4741" />
      <rect x="104" y="36" width="112" height="66" rx="4" fill={P.ink} />
      <rect x="110" y="42" width="100" height="54" rx="2" fill="#3A4A55" />
      <path d="M118 86 l20 -18 l14 10 l22 -22 l26 30" fill="none" stroke={P.sageMid} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M222 104 a24 24 0 0 0 -8 -40" fill="none" stroke={P.terra} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M210 64 l4 0 l0 4" fill="none" stroke={P.terra} strokeWidth="2.4" strokeLinecap="round" />
      {/* rack */}
      <Shadow cx={160} w={170} />
      <rect x="76" y="120" width="168" height="24" rx="3" fill={P.white} {...S} />
      <line x1="160" y1="120" x2="160" y2="144" {...S} />
      <Plant x={30} y={148} s={0.75} />
      <Plant x={290} y={148} s={0.6} />
    </Room>
  );
}

function Tiles() {
  return (
    <Room wall={P.steelLight} floor={P.stone}>
      <HexTiles x={14} y={16} w={292} h={92} color={P.white} line="#BFD0E0" />
      <Shadow cx={160} w={280} />
      <rect x="14" y="106" width="292" height="8" rx="2" fill={P.ink} />
      <rect x="20" y="114" width="280" height="38" fill={P.white} {...S} />
      {[90, 160, 230].map((x) => <line key={x} x1={x} y1="114" x2={x} y2="152" {...S} />)}
      <rect x="130" y="104" width="60" height="5" rx="2" fill="#9AA3A8" />
      <path d="M170 106 v-22 q0 -6 -8 -6 h-6 v6" fill="none" {...S} />
      <Plant x={60} y={104} s={0.45} />
      <rect x="232" y="88" width="30" height="18" rx="3" fill={P.amber} {...S} />
    </Room>
  );
}

function General() {
  return (
    <Room wall={P.stone} floor={P.wood}>
      {/* planta baixa */}
      <rect x="28" y="20" width="150" height="104" rx="4" fill="#EAF0F6" {...S} />
      <path d="M40 32 h126 v80 h-126Z M100 32 v46 h66 M40 78 h36 M122 78 v34" fill="none" stroke={P.steel} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M76 78 a14 14 0 0 1 14 -14" fill="none" stroke={P.steel} strokeWidth="1.6" strokeDasharray="3 3" />
      <rect x="46" y="38" width="24" height="16" fill={P.sageLight} stroke={P.steel} strokeWidth="1.4" />
      <rect x="130" y="86" width="28" height="18" fill={P.amberLight} stroke={P.steel} strokeWidth="1.4" />
      {/* trena */}
      <rect x="196" y="108" width="34" height="34" rx="8" fill={P.amber} {...S} />
      <circle cx="213" cy="125" r="7" fill={P.white} {...S} />
      <path d="M230 136 h52" stroke={P.amber} strokeWidth="5" />
      {Array.from({ length: 6 }, (_, i) => 236 + i * 8).map((x) => <line key={x} x1={x} y1="134" x2={x} y2="138" stroke={P.ink} strokeWidth="1.2" />)}
      {/* rolo de pintura */}
      <rect x="226" y="26" width="64" height="20" rx="8" fill={P.terra} {...S} />
      <path d="M290 36 h8 v22 h-40 v14" fill="none" {...S} />
      <rect x="252" y="72" width="12" height="30" rx="4" fill={P.ink} />
      {/* lata de tinta */}
      <Shadow cx={88} w={70} />
      <rect x="70" y="128" width="40" height="24" rx="3" fill={P.sage} {...S} />
      <ellipse cx="90" cy="128" rx="20" ry="4" fill={P.sageMid} {...S} />
      <Shadow cx={213} w={44} />
    </Room>
  );
}

function Generic() {
  return (
    <Room wall={P.stone} floor={P.wood}>
      <Window x={40} y={26} w={90} h={78} />
      <rect x="190" y="30" width="70" height="122" rx="3" fill={P.white} {...S} />
      <circle cx="248" cy="94" r="4" fill={P.ink} />
      <Plant x={150} y={148} s={0.8} />
    </Room>
  );
}

export const SCENES: Record<SceneKey, () => ReactNode> = {
  bathroom: Bathroom,
  kitchen: Kitchen,
  laundry: Laundry,
  living: Living,
  bedroom: Bedroom,
  office: Office,
  tvPanel: TvPanel,
  tiles: Tiles,
  general: General,
  generic: Generic,
};
