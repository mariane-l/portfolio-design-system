import type { Project } from "./components";

/* Visuels d'exemple : écrans schématiques dessinés en SVG,
   aux couleurs du thème. À remplacer par les vrais visuels. */

const Screen = ({ x, y, w, h, r = 10, fill = "var(--sheet)" }: { x: number; y: number; w: number; h: number; r?: number; fill?: string }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke="var(--edge)" />
);
const Line = ({ x, y, w, o = 1 }: { x: number; y: number; w: number; o?: number }) => (
  <rect x={x} y={y} width={w} height={6} rx={3} fill="var(--ink)" opacity={0.12 * o} />
);

function CoverPhones() {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="200" fill="var(--brand)" opacity=".28" />
      <Screen x={78} y={28} w={74} h={150} r={14} />
      <Screen x={168} y={44} w={74} h={150} r={14} />
      <rect x={88} y={44} width={54} height={34} rx={6} fill="var(--acc)" opacity=".85" />
      <Line x={88} y={88} w={50} /><Line x={88} y={100} w={36} />
      <Line x={178} y={60} w={50} /><Line x={178} y={72} w={42} />
      <rect x={178} y={150} width={54} height={18} rx={6} fill="var(--ink)" opacity=".85" />
    </svg>
  );
}
function CoverMap() {
  const nodes = [[60, 60], [130, 40], [200, 70], [260, 50], [90, 130], [170, 140], [240, 130]];
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="200" fill="var(--acc)" opacity=".1" />
      {nodes.slice(1).map(([x, y], i) => (
        <path key={i} d={`M${nodes[i][0]} ${nodes[i][1]} C ${(nodes[i][0] + x) / 2} ${nodes[i][1]}, ${(nodes[i][0] + x) / 2} ${y}, ${x} ${y}`} stroke={i === 3 ? "var(--risk)" : "var(--line)"} strokeWidth={i === 2 ? 2.4 : 1.4} fill="none" />
      ))}
      {nodes.map(([x, y], i) => <Screen key={i} x={x - 22} y={y - 12} w={44} h={24} r={7} fill={i === 2 ? "var(--acc-tint)" : "var(--sheet)"} />)}
    </svg>
  );
}
function CoverSystem() {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="200" fill="var(--sheet2)" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={40 + i * 62} y={40} width={50} height={50} rx={[4, 9, 12, 25][i]} fill="var(--sheet)" stroke="var(--edge)" />)}
      <rect x={40} y={112} width={110} height={38} rx={12} fill="var(--ink)" opacity=".1" />
      <rect x={44} y={116} width={52} height={30} rx={9} fill="var(--sheet)" stroke="var(--edge)" />
      <rect x={166} y={118} width={42} height={24} rx={12} fill="var(--acc)" />
      <circle cx={196} cy={130} r={9} fill="#fff" />
      <rect x={222} y={112} width={60} height={38} rx={12} fill="var(--pri)" />
    </svg>
  );
}
function CoverDashboard() {
  const bars = [40, 64, 52, 88, 70, 96, 60];
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="200" fill="var(--opp)" opacity=".12" />
      <Screen x={36} y={26} w={248} h={150} r={12} />
      <Line x={52} y={42} w={80} o={1.4} />
      {bars.map((h, i) => <rect key={i} x={56 + i * 30} y={160 - h} width={18} height={h} rx={4} fill={i === 5 ? "var(--acc)" : "var(--ink)"} opacity={i === 5 ? 0.9 : 0.14} />)}
    </svg>
  );
}

export const PROJECTS: Project[] = [
  { id: "p1", title: "Parcours de réservation", client: "Mobilité", year: "2025", kind: "Produit", tags: ["Mobile", "Prototype"], cover: <CoverPhones /> },
  { id: "p2", title: "Cartographie de services", client: "Secteur public", year: "2026", kind: "Recherche", tags: ["Recherche", "Cartographie"], cover: <CoverMap /> },
  { id: "p3", title: "Design system multi-marques", client: "Services", year: "2024", kind: "Design system", tags: ["Composants", "Jetons"], cover: <CoverSystem /> },
  { id: "p4", title: "Tableau de bord terrain", client: "Énergie", year: "2025", kind: "Produit", tags: ["Données", "Desktop"], cover: <CoverDashboard /> },
];

/* Avant / après : un écran chargé, puis le même simplifié. */
export function WireBefore() {
  return (
    <svg viewBox="0 0 800 420" role="img" aria-label="Écran d'exemple, version chargée">
      <rect width="800" height="420" fill="var(--sheet2)" />
      <Screen x={40} y={30} w={720} h={360} r={14} />
      <rect x={40} y={30} width={720} height={44} rx={14} fill="var(--ink)" opacity=".08" />
      {[0, 1, 2, 3, 4, 5].map((i) => <Line key={i} x={60 + i * 110} y={49} w={80} o={1.5} />)}
      {[0, 1, 2].map((c) => [0, 1, 2, 3].map((r) => (
        <g key={`${c}${r}`}>
          <Screen x={60 + c * 235} y={92 + r * 72} w={215} h={60} r={6} fill={(c + r) % 2 ? "var(--acc-tint)" : "var(--risk-tint)"} />
          <Line x={72 + c * 235} y={106 + r * 72} w={150} o={1.6} /><Line x={72 + c * 235} y={122 + r * 72} w={110} />
        </g>
      )))}
    </svg>
  );
}
export function WireAfter() {
  return (
    <svg viewBox="0 0 800 420" role="img" aria-label="Écran d'exemple, version simplifiée">
      <rect width="800" height="420" fill="var(--sheet2)" />
      <Screen x={40} y={30} w={720} h={360} r={14} />
      <rect x={70} y={64} width={260} height={18} rx={6} fill="var(--ink)" opacity=".8" />
      <Line x={70} y={98} w={360} /><Line x={70} y={112} w={300} />
      <Screen x={70} y={150} w={200} h={170} r={12} />
      <Screen x={290} y={150} w={200} h={170} r={12} fill="var(--acc-tint)" />
      <Screen x={510} y={150} w={200} h={170} r={12} />
      <rect x={70} y={338} width={120} height={30} rx={10} fill="var(--pri)" />
    </svg>
  );
}
export function WireFlow() {
  return (
    <svg viewBox="0 0 800 300" role="img" aria-label="Parcours d'exemple en quatre étapes">
      <rect width="800" height="300" fill="var(--sheet2)" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Screen x={60 + i * 180} y={70} w={140} h={160} r={14} fill={i === 2 ? "var(--acc-tint)" : "var(--sheet)"} />
          <Line x={80 + i * 180} y={92} w={90} o={1.5} /><Line x={80 + i * 180} y={108} w={70} />
          {i < 3 && <path d={`M${204 + i * 180} 150 h28`} stroke="var(--line)" strokeWidth="1.6" markerEnd="url(#ar)" />}
        </g>
      ))}
      <defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M1 1l7 4-7 4" fill="none" stroke="var(--line)" strokeWidth="1.6" /></marker></defs>
    </svg>
  );
}

/** Écran de téléphone d'exemple (format portrait). */
export function PhoneScreen() {
  return (
    <svg viewBox="0 0 180 390" preserveAspectRatio="xMidYMid slice">
      <rect width="180" height="390" fill="var(--sheet)" />
      <rect x="16" y="58" width="90" height="10" rx="5" fill="var(--ink)" opacity=".75" />
      <rect x="16" y="76" width="130" height="6" rx="3" fill="var(--ink)" opacity=".14" />
      <rect x="16" y="100" width="148" height="92" rx="14" fill="var(--acc)" opacity=".85" />
      <rect x="28" y="160" width="70" height="8" rx="4" fill="#fff" opacity=".9" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x="16" y={208 + i * 50} width="148" height="40" rx="10" fill="var(--sheet2)" />
          <rect x="28" y={220 + i * 50} width="70" height="6" rx="3" fill="var(--ink)" opacity=".3" />
          <rect x="28" y={232 + i * 50} width="46" height="5" rx="2.5" fill="var(--ink)" opacity=".14" />
        </g>
      ))}
      <rect x="16" y="350" width="148" height="28" rx="9" fill="var(--ink)" opacity=".88" />
    </svg>
  );
}
