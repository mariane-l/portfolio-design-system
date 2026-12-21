import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject, type ReactElement } from "react";
import * as Tip from "@radix-ui/react-tooltip";
import * as Hover from "@radix-ui/react-hover-card";
import { AnimatePresence, motion, useMotionValue, useSpring, useScroll, useMotionValueEvent } from "motion/react";
import { useMotion } from "../../system/MotionScope";
import { useGlass, useMaterial, useTheme } from "../../system/Glass";
import { Button, IconButton, type ButtonProps } from "../Button";

/* ============================================================
   Micro-interactions : de petits gestes, jamais gratuits.
   Tout se coupe avec la réduction des animations et sur écran tactile
   quand le geste suppose un pointeur (aimant, curseur).
   ============================================================ */

const finePointer = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ------------------------------------------------------------
   Infobulle : un mot d'explication sur une icône ou un terme.
   Apparaît après 400 ms au survol, tout de suite au clavier.
   ------------------------------------------------------------ */
export function Tooltip({ content, children, side = "top" }: { content: ReactNode; children: ReactElement; side?: "top" | "bottom" | "left" | "right" }) {
  const m = useMotion();
  const g = useGlass("float");
  const [open, setOpen] = useState(false);
  return (
    <Tip.Provider delayDuration={400} skipDelayDuration={200}>
      <Tip.Root open={open} onOpenChange={setOpen}>
        <Tip.Trigger asChild>{children}</Tip.Trigger>
        <AnimatePresence>
          {open && (
            <Tip.Portal forceMount>
              <Tip.Content forceMount side={side} sideOffset={8} asChild>
                <motion.div className="tip" {...g.host} initial={{ opacity: 0, scale: 0.92, y: side === "top" ? 4 : -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={m.spring}
                  style={{ transformOrigin: "var(--radix-tooltip-content-transform-origin)" }}>
                  {g.layer}
                  <span className="tip-t">{content}</span>
                </motion.div>
              </Tip.Content>
            </Tip.Portal>
          )}
        </AnimatePresence>
      </Tip.Root>
    </Tip.Provider>
  );
}

/* ------------------------------------------------------------
   Lien avec aperçu : au survol (ou au focus), une carte montre où
   mène le lien. Le lien reste un lien : l'aperçu n'est qu'un bonus.
   ------------------------------------------------------------ */
export function LinkPreview({ href, title, description, image, children }: { href: string; title: string; description?: string; image?: ReactNode; children: ReactNode }) {
  const m = useMotion();
  const g = useGlass("float");
  const [open, setOpen] = useState(false);
  return (
    <Hover.Root open={open} onOpenChange={setOpen} openDelay={300} closeDelay={120}>
      <Hover.Trigger asChild><a className="lp-link" href={href}>{children}</a></Hover.Trigger>
      <AnimatePresence>
        {open && (
          <Hover.Portal forceMount>
            <Hover.Content forceMount side="top" sideOffset={10} asChild>
              <motion.div className="lp-card edge" {...g.host}
                initial={{ opacity: 0, scale: 0.94, y: 6 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }} transition={m.panel}
                style={{ transformOrigin: "var(--radix-hover-card-content-transform-origin)" }}>
                {g.layer}
                {image && <span className="lp-img">{image}</span>}
                <span className="lp-title">{title}</span>
                {description && <span className="lp-desc">{description}</span>}
                <span className="lp-url">{href.replace(/^https?:\/\//, "")}</span>
              </motion.div>
            </Hover.Content>
          </Hover.Portal>
        )}
      </AnimatePresence>
    </Hover.Root>
  );
}

/* ------------------------------------------------------------
   Aimant : l'élément est attiré par le pointeur dans un rayon, puis
   revient en ressort. `MagneticButton` : un Button aimanté.
   ------------------------------------------------------------ */
export function Magnetic({ children, strength = 0.3, radius = 90 }: { children: ReactNode; strength?: number; radius?: number }) {
  const m = useMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 });
  useEffect(() => {
    if (m.reduce || !finePointer()) return;
    const on = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const near = Math.hypot(dx, dy) < radius + Math.max(r.width, r.height) / 2;
      x.set(near ? dx * strength : 0);
      y.set(near ? dy * strength : 0);
    };
    window.addEventListener("pointermove", on);
    return () => window.removeEventListener("pointermove", on);
  }, [m.reduce, radius, strength, x, y]);
  return <motion.span ref={ref} className="magnet" style={{ x, y }}>{children}</motion.span>;
}

export function MagneticButton(props: ButtonProps) {
  return <Magnetic><Button {...props} /></Magnetic>;
}

/* ------------------------------------------------------------
   Curseur personnalisé : un point précis et un anneau qui suit en
   ressort ; l'anneau grandit sur ce qui se clique et affiche
   l'intention si l'élément porte data-cursor="Voir". Limité à `scope`
   (toute la page par défaut). Inactif au doigt et si l'on réduit
   les animations : le curseur du système reste alors.
   ------------------------------------------------------------ */
export function CustomCursor({ scope }: { scope?: RefObject<HTMLElement | null> }) {
  const m = useMotion();
  const [on, setOn] = useState(false);
  const [hot, setHot] = useState<string | boolean>(false);
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 380, damping: 30 }), ry = useSpring(y, { stiffness: 380, damping: 30 });
  useEffect(() => {
    if (m.reduce || !finePointer()) return;
    const root = scope?.current ?? document.body;
    root.classList.add("cursor-host");
    const move = (e: PointerEvent) => {
      x.set(e.clientX); y.set(e.clientY);
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor], a, button, [role='slider'], [role='switch'], input, label");
      setHot(t ? (t.dataset.cursor ?? true) : false);
    };
    const enter = () => setOn(true), leave = () => setOn(false);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);
    if (!scope) setOn(true);
    return () => {
      root.classList.remove("cursor-host");
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
    };
  }, [m.reduce, scope, x, y]);
  if (m.reduce) return null;
  return (
    <div className="cursor" aria-hidden="true" data-on={on}>
      <motion.span className="cursor-dot" style={{ x, y }} />
      <motion.span className="cursor-ring" style={{ x: rx, y: ry }}
        animate={{ width: hot ? (typeof hot === "string" ? 72 : 44) : 28, height: hot ? (typeof hot === "string" ? 72 : 44) : 28 }} transition={m.spring}>
        <AnimatePresence>{typeof hot === "string" && <motion.span className="cursor-label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{hot}</motion.span>}</AnimatePresence>
      </motion.span>
    </div>
  );
}

/* ------------------------------------------------------------
   Bascule de thème : le soleil devient une lune (un disque masque
   l'astre, les rayons rentrent). Contrôlée : passe le thème courant.
   ------------------------------------------------------------ */
export function ThemeToggle({ theme, onChange }: { theme: "light" | "dark"; onChange: (t: "light" | "dark") => void }) {
  const m = useMotion();
  const dark = theme === "dark";
  const t = m.reduce ? { duration: 0 } : m.spring;
  return (
    <IconButton className="theme-toggle" label={dark ? "Passer en thème clair" : "Passer en thème sombre"} aria-pressed={dark}
      onClick={() => onChange(dark ? "light" : "dark")}
      icon={
        <motion.svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" animate={{ rotate: dark ? -40 : 0 }} transition={t}>
          <mask id="tt-mask"><rect x="0" y="0" width="24" height="24" fill="white" /><motion.circle r="7" fill="black" initial={false} animate={{ cx: dark ? 17 : 30, cy: dark ? 7 : -6 }} transition={t} /></mask>
          <motion.circle cx="12" cy="12" fill="currentColor" stroke="none" mask="url(#tt-mask)" initial={false} animate={{ r: dark ? 8 : 4.5 }} transition={t} />
          <motion.g initial={false} animate={{ opacity: dark ? 0 : 1, scale: dark ? 0.5 : 1 }} transition={t} style={{ transformOrigin: "12px 12px" }}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1="12" y1="2.5" x2="12" y2="4.5" transform={`rotate(${a} 12 12)`} />)}
          </motion.g>
        </motion.svg>
      }
    />
  );
}

/* ------------------------------------------------------------
   Retour en haut : apparaît après `threshold` px, un anneau dit où
   l'on en est dans la page.
   ------------------------------------------------------------ */
export function BackToTop({ threshold = 600 }: { threshold?: number }) {
  const m = useMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const [show, setShow] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setShow(v > threshold));
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="btt" initial={{ opacity: 0, scale: 0.6, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 8 }} transition={m.spring}>
          <svg className="btt-ring" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="22" className="btt-track" />
            <motion.circle cx="24" cy="24" r="22" className="btt-prog" style={{ pathLength: scrollYProgress }} />
          </svg>
          <IconButton className="btt-btn" label="Revenir en haut" icon={<UpIcon />}
            onClick={() => window.scrollTo({ top: 0, behavior: m.reduce ? "auto" : "smooth" })} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------
   Transition entre pages. Une par matière :
   - Standard et Technique : la page s'estompe, un voile balaie.
   - Verre : la vague « Sweep » du moteur Liquid Glass. Une bande de
     couleur traverse l'écran, plie et floute la page qui part, et
     dévoile la nouvelle derrière elle. Elle part du bouton pressé.
   - Chrome : une lame de métal poli traverse la zone ; son reflet
     d'environnement glisse sur elle, la nouvelle page apparaît dans
     son sillage.
   `usePageTurn()` donne la fonction qui tourne la page (à appeler au
   clic) ; `PageTransition` habille le contenu qui change.
   ------------------------------------------------------------ */
const SWEEP_SABLE = {
  light: ["#9C4A2A", "#E58A62", "#F2BE8C", "#FFF2E2"],
  dark: ["#1E3460", "#4F74C4", "#9FB8F0", "#E8EEFF"],
};

export function usePageTurn() {
  const material = useMaterial();
  const theme = useTheme();
  const m = useMotion();
  // Le module de la vague n'est chargé qu'en verre ; on le prépare dès que la matière l'exige.
  const [sweep, setSweep] = useState<typeof import("../../vendor/liquid-glass/glass-sweep") | null>(null);
  useEffect(() => {
    if (material === "glass" && !sweep) import("../../vendor/liquid-glass/glass-sweep").then(setSweep);
  }, [material, sweep]);
  return useCallback((change: () => void, from?: Element | null) => {
    if (material === "glass" && !m.reduce && sweep) {
      const ok = sweep.sweepPage({
        ...(from ? sweep.sweepFrom(from, "center") : { at: { x: window.innerWidth / 2, y: 0 }, from: "top" as const }),
        under: null,
        colors: SWEEP_SABLE[theme],
        tune: { gather: 420 },
        work: Promise.resolve(),
        change,
      });
      if (ok) return;
    }
    change();
  }, [material, theme, m.reduce, sweep]);
}

export function PageTransition({ id, children, variant = "voile" }: { id: string; children: ReactNode; variant?: "voile" | "fondu" }) {
  const m = useMotion();
  const material = useMaterial();
  if (m.reduce || variant === "fondu" || material === "glass") {
    // En verre, la vague du moteur fait la transition (usePageTurn) : le contenu change net derrière elle.
    return (
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={id} initial={{ opacity: material === "glass" && !m.reduce ? 1 : 0 }} animate={{ opacity: 1 }} exit={{ opacity: material === "glass" && !m.reduce ? 1 : 0 }} transition={{ duration: material === "glass" ? 0 : 0.18 }}>{children}</motion.div>
      </AnimatePresence>
    );
  }
  if (material === "chrome") {
    return (
      <div className="ptrans">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={id} initial={{ opacity: 0, x: 24, filter: "blur(3px)" }} animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: -18, transition: { duration: 0.22 } }} transition={{ ...m.panel, delay: 0.32 }}>
            {children}
          </motion.div>
        </AnimatePresence>
        <AnimatePresence initial={false}>
          <motion.span key={id} className="ptrans-blade" aria-hidden="true"
            initial={{ x: "-110%" }} animate={{ x: "110%" }} transition={{ duration: 0.95, ease: [0.65, 0, 0.25, 1] }}>
            <motion.span className="ptrans-blade-sheen" initial={{ backgroundPositionY: "0%" }} animate={{ backgroundPositionY: "100%" }} transition={{ duration: 0.95, ease: "linear" }} />
          </motion.span>
        </AnimatePresence>
      </div>
    );
  }
  return (
    <div className="ptrans">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={id} initial={{ opacity: 0, y: 16, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -10, filter: "blur(4px)", transition: { duration: 0.2 } }} transition={{ ...m.panel, delay: 0.18 }}>
          {children}
        </motion.div>
      </AnimatePresence>
      <AnimatePresence initial={false}>
        <motion.span key={id} className="ptrans-veil" aria-hidden="true" initial={{ scaleY: 0, originY: 1 }}
          animate={{ scaleY: [0, 1, 1, 0], originY: [1, 1, 0, 0] }} transition={{ duration: 0.7, times: [0, 0.4, 0.55, 1], ease: [0.6, 0, 0.2, 1] }} />
      </AnimatePresence>
    </div>
  );
}

function UpIcon() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M8 13V3M4 7l4-4 4 4" /></svg>;
}
