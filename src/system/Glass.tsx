import { createContext, lazy, Suspense, useContext, useEffect, useState, type ReactNode } from "react";
import type { GlassOptics, GlassLayerProps } from "../vendor/liquid-glass/glass-layer";
import { useMotion } from "./MotionScope";

/* Le moteur (≈ 10 000 lignes) n'est chargé qu'en matière Verre. */
const GlassLayer = lazy(() => import("../vendor/liquid-glass/glass-layer").then((m) => ({ default: m.GlassLayer })));
const GlassLensImpl = lazy(() => import("../vendor/liquid-glass/glass-lens").then((m) => ({ default: m.GlassLens })));
/** La lentille qui voyage entre les options (bascule, stepper), chargée à la demande. */
export function GlassLens({ value }: { value: string | number }) {
  return <Suspense fallback={null}><GlassLensImpl value={value} /></Suspense>;
}

/* ============================================================
   Branchement du moteur Liquid Glass (WebGL2, MIT, bilalgursen)
   sur nos composants. Quand la matière est « glass » :
   - l'élément devient un hôte (`data-glass-host`) ;
   - la couche WebGL est son premier enfant ;
   - le moteur lit le rayon CSS de l'hôte : la géométrie 9 / 12 / 16
     est donc conservée ;
   - tant que le verre n'est pas dessiné (ou sans WebGL2), le verre
     CSS de tokens.css reste visible.

   Réglage maximaliste : verre épais partout, bords qui plient la
   lumière, irisation, caustiques, reflet qui suit le pointeur.
   Le clair garde un voile un peu plus dense sous le texte ; le sombre
   pousse l'optique au maximum.
   ============================================================ */

export type Material = "standard" | "glass" | "chrome" | "technique";
/** Variante de la matière Technique. */
export type TechniqueVariant = "relief" | "trait";

const MaterialCtx = createContext<Material>("standard");
export const MaterialProvider = MaterialCtx.Provider;
export const useMaterial = () => useContext(MaterialCtx);

/** Le thème courant, lu sur <html data-theme>, et suivi s'il change. */
export function useTheme(): "light" | "dark" {
  const read = () => (typeof document !== "undefined" && document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  const [theme, setTheme] = useState<"light" | "dark">(read);
  useEffect(() => {
    const mo = new MutationObserver(() => setTheme(read()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  return theme;
}

/* ------------------------------------------------------------
   Les sept réglages de base, par type de surface.
   ------------------------------------------------------------ */
export const GLASS = {
  /** Contrôles qu'on touche : verre clair, bords qui tordent, ressort au survol. */
  control: { tint: 0.32, blur: 0, swell: true } satisfies Partial<GlassLayerProps>,
  /** Indicateur qui voyage : il tord la piste ; les libellés restent nets au-dessus. */
  lens: { tint: 0.5, blur: 0, swell: false, slack: { x: 320 }, except: ".seg-label" } satisfies Partial<GlassLayerProps>,
  /** Pouce d'interrupteur : petite lentille qui glisse sur la piste. */
  thumb: { tint: 0.18, blur: 0, swell: false, slack: { x: 40 }, optics: { magnify: 0.12, light: 0.8, rim: 0.9 } } satisfies Partial<GlassLayerProps>,
  /** Étape en cours : lentille givrée qui voyage d'étape en étape, sous la pastille et le libellé. */
  halo: { tint: 0.5, blur: 4, swell: false, slack: { x: 560 }, except: ".step-dot, .step-label" } satisfies Partial<GlassLayerProps>,
  /** Cartes : givre net et régulier, bord fin, lumière discrète qui suit le pointeur, ombre douce. */
  card: {
    tint: 0.66, blur: 7, swell: false,
    optics: { bendMode: "bezel", refraction: 2.2, bendDepth: 0.9, dispersion: 1.1, zoom: 1.03, saturation: 1.5, frostMix: 1, frostEdge: 0.3, rim: 1.7, rimWidth: 1.4, rimShine: 0.9, fresnel: 1.4, light: 0.9, reflection: 1.2, inner: 0.8, caustic: 0.9, mirror: 0.9, cursorLight: true, shadow: 1.3, shadowSoftness: 2, shadowFlush: true } as GlassOptics,
  } satisfies Partial<GlassLayerProps>,
  /** Bandeau figé : le contenu qui défile dessous se tord sur son bord bas. */
  band: { tint: 0.74, blur: 10, swell: false, slack: { y: 400 } } satisfies Partial<GlassLayerProps>,
  /** Panneaux qui flottent (menu, fiche, notification) : le plus dense. */
  float: { tint: 0.8, blur: 10, swell: false, optics: { bendMode: "bezel", refraction: 2.4, dispersion: 1.2, rim: 1.8, rimWidth: 1.5, fresnel: 1.5, reflection: 1.3, caustic: 0.8, shadow: 1.8, shadowSoftness: 2.2 } as GlassOptics } satisfies Partial<GlassLayerProps>,
};

export type GlassKind = keyof typeof GLASS;
type Tune = { optics?: GlassOptics; tint?: number; blur?: number };

/* Optique « expressif » : lentille épaisse, bords irisés, caustique, centre givré. */
const EXPRESSIVE: GlassOptics = {
  bendMode: "bezel", bendDepth: 0.8, refraction: 3.4, dispersion: 2.2, zoom: 1.08, rimShine: 1, rim: 2, rimWidth: 1.7,
  fresnel: 1.7, reflection: 1.6, caustic: 2, mirror: 1.8, shadow: 2.2, shadowSoftness: 2, frostMix: 1, frostEdge: 0.1,
  saturation: 1.6, clearBlur: 0, clearBlurEdge: 0,
};

/** Les deux profils. `controls` s'applique aux contrôles ; `kinds` affine un type. */
const PROFILE: Record<"light" | "dark", { controls: GlassOptics; minTint: number; blur: number; kinds: Partial<Record<GlassKind, Tune>> }> = {
  // Clair : optique expressive, voile un peu plus dense sous le texte des boutons.
  light: {
    controls: { ...EXPRESSIVE, refraction: 2.6, dispersion: 1.4, caustic: 1.4, reflection: 1.3, shadow: 1.6, frostEdge: 0.2 },
    minTint: 0.4, blur: 5,
    kinds: { thumb: { tint: 0.18, blur: 0, optics: { ...EXPRESSIVE, magnify: 0.12, light: 0.9 } } },
  },
  // Sombre : « expressif » partout ; l'indicateur qui porte un libellé garde moins de reflets.
  dark: {
    controls: EXPRESSIVE,
    minTint: 0.26, blur: 8,
    kinds: {
      lens: { tint: 0.62, optics: { reflection: 0.8, caustic: 0.4, rimShine: 0.5, mirror: 0.6 } },
      thumb: { tint: 0.18, blur: 0, optics: { magnify: 0.12, light: 0.9 } },
    },
  },
};

/** Le système demande plus de contraste ou moins de transparence ? */
function useAccessibilityPrefs() {
  const q = (s: string) => typeof window !== "undefined" && window.matchMedia?.(s).matches;
  const [prefs, setPrefs] = useState(() => ({ contrast: !!q("(prefers-contrast: more)"), transparency: !!q("(prefers-reduced-transparency: reduce)") }));
  useEffect(() => {
    const a = window.matchMedia?.("(prefers-contrast: more)");
    const b = window.matchMedia?.("(prefers-reduced-transparency: reduce)");
    const on = () => setPrefs({ contrast: !!a?.matches, transparency: !!b?.matches });
    a?.addEventListener("change", on);
    b?.addEventListener("change", on);
    return () => { a?.removeEventListener("change", on); b?.removeEventListener("change", on); };
  }, []);
  return prefs;
}

/**
 * À appeler dans un composant. Renvoie les attributs de l'hôte,
 * la couche à poser en premier enfant, et si le verre WebGL est actif.
 */
export function useGlass(kind: GlassKind, extra?: Partial<GlassLayerProps>) {
  const material = useMaterial();
  const theme = useTheme();
  const m = useMotion();
  const a11y = useAccessibilityPrefs();
  // Moins de transparence : pas de verre WebGL du tout (le CSS devient opaque).
  const active = material === "glass" && !a11y.transparency;
  const P = PROFILE[theme];

  const base = GLASS[kind] as Partial<GlassLayerProps>;
  const isControl = kind === "control" || kind === "lens" || kind === "thumb" || kind === "halo";
  const props = {
    ...base,
    ...extra,
    optics: { ...base.optics, ...(isControl && !a11y.contrast ? P.controls : {}), ...extra?.optics },
  } as GlassLayerProps;
  // Garde-fous de lisibilité : voile minimal et givre sous le texte des boutons.
  if (kind === "control") {
    props.tint = Math.max(props.tint ?? 0, P.minTint);
    props.blur = Math.max(props.blur ?? 0, P.blur);
  }
  const tune = a11y.contrast ? undefined : P.kinds[kind];
  if (tune) {
    if (tune.tint !== undefined) props.tint = tune.tint;
    if (tune.blur !== undefined) props.blur = tune.blur;
    props.optics = { ...props.optics, ...tune.optics };
  }
  // Verre sombre : le texte clair a besoin d'un voile plus dense (mesuré : ≥ 4,5:1).
  if (kind === "control" || kind === "lens") {
    props.optics = { ...props.optics, dark: { ...props.optics?.dark, tint: Math.max(0.6, props.tint ?? 0) } };
  }
  // Plus de contraste demandé : verre sobre et dense.
  if (a11y.contrast) props.tint = Math.max(props.tint ?? 0, 0.8);
  if (m.reduce) props.swell = false;

  return {
    active,
    host: active ? ({ "data-glass-host": "", "data-glass-theme": theme } as Record<string, string>) : {},
    layer: active ? <Suspense key={theme} fallback={null}><GlassLayer material="clear" {...props} /></Suspense> : null,
  };
}

/** Variante composant, pour un hôte qu'on écrit en JSX. */
export function GlassHostLayer({ kind, ...extra }: { kind: GlassKind } & Partial<GlassLayerProps>): ReactNode {
  return useGlass(kind, extra).layer;
}
