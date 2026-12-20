import { createContext, useContext, type ReactNode } from "react";
import { GlassLayer, type GlassOptics, type GlassLayerProps } from "../vendor/liquid-glass/glass-layer";
import { useMotion } from "./MotionScope";

/* ============================================================
   Branchement du moteur Liquid Glass (WebGL2, MIT, bilalgursen)
   sur nos composants. Quand la matière est « glass » :
   - l'élément devient un hôte (`data-glass-host`) ;
   - la couche WebGL est son premier enfant ;
   - le moteur lit le rayon CSS de l'hôte : la géométrie 9 / 12 / 16
     est donc conservée ;
   - tant que le verre n'est pas dessiné (ou sans WebGL2), le verre
     CSS de tokens.css reste visible.
   ============================================================ */

export type Material = "standard" | "glass" | "chrome";

const MaterialCtx = createContext<Material>("standard");
export const MaterialProvider = MaterialCtx.Provider;
export const useMaterial = () => useContext(MaterialCtx);

/** Les quatre réglages de verre du système, du plus léger au plus dense. */
export const GLASS = {
  /** Contrôles qu'on touche : verre clair, bords qui tordent, ressort au survol. */
  control: { tint: 0.32, blur: 0, swell: true } satisfies Partial<GlassLayerProps>,
  /** Pouce ou indicateur qui voyage : il tord la piste ; les libellés restent nets au-dessus. */
  lens: { tint: 0.5, blur: 0, swell: false, slack: { x: 320 }, except: ".seg-label" } satisfies Partial<GlassLayerProps>,
  /** Cartes : verre givré, texte lisible, bords qui tordent ce qui passe dessous, lumière qui suit le pointeur. */
  card: {
    tint: 0.58, blur: 2, swell: false,
    optics: { bendMode: "radial", frostMix: 1, frostEdge: 1, saturation: 1.6, refraction: 1.6, bendDepth: 0.85, bendCurve: 6, dispersion: 0.25, magnify: 0, light: 0.5, rim: 0.7, fresnel: 0.6, cursorLight: true, shadow: 0 } as GlassOptics,
  } satisfies Partial<GlassLayerProps>,
  /** Pouce d'interrupteur : petite lentille qui glisse sur la piste. */
  thumb: { tint: 0.18, blur: 0, swell: false, slack: { x: 40 }, optics: { magnify: 0.12, light: 0.8, rim: 0.9 } } satisfies Partial<GlassLayerProps>,
  /** Halo de l'étape en cours : lentille d'encre qui voyage d'étape en étape. */
  halo: { tint: 0.86, blur: 0, swell: false, slack: { x: 520 }, except: ".step-n" } satisfies Partial<GlassLayerProps>,
  /** Bandeau figé : le contenu qui défile dessous se tord sur son bord bas. */
  band: { tint: 0.74, blur: 10, swell: false, slack: { y: 400 } } satisfies Partial<GlassLayerProps>,
  /** Panneaux qui flottent (menu, fiche, notification) : le plus dense. */
  float: { tint: 0.88, blur: 8, swell: false } satisfies Partial<GlassLayerProps>,
};

export type GlassKind = keyof typeof GLASS;

/**
 * À appeler dans un composant. Renvoie les attributs de l'hôte,
 * la couche à poser en premier enfant, et si le verre WebGL est actif.
 */
export function useGlass(kind: GlassKind, extra?: Partial<GlassLayerProps>) {
  const material = useMaterial();
  const m = useMotion();
  const active = material === "glass";
  const props = { ...GLASS[kind], ...extra } as GlassLayerProps;
  if (m.reduce) props.swell = false;
  return {
    active,
    host: active ? ({ "data-glass-host": "" } as Record<string, string>) : {},
    layer: active ? <GlassLayer material="clear" {...props} /> : null,
  };
}

/** Variante composant, pour un hôte qu'on écrit en JSX. */
export function GlassHostLayer({ kind, ...extra }: { kind: GlassKind } & Partial<GlassLayerProps>): ReactNode {
  return useGlass(kind, extra).layer;
}
