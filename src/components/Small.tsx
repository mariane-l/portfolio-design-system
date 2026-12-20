import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { animate, motion, useInView } from "motion/react";
import { useMotion } from "../system/MotionScope";
import { useGlass } from "../system/Glass";

/** Étiquette ronde, 12 / 600. Toujours un libellé, jamais la couleur seule. */
export function Tag({ children, tone = "neutral", icon }: { children: ReactNode; tone?: "neutral" | "accent" | "risk" | "opp"; icon?: ReactNode }) {
  return (
    <span className={`tag tag-${tone}`}>
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </span>
  );
}

/**
 * Stepper : pastilles numérotées 28 px, traits de liaison 2 px.
 * L'étape en cours est très contrastée, avec un halo qui la suit.
 */
export function Stepper({ steps, current, onChange, label }: { steps: string[]; current: number; onChange: (i: number) => void; label: string }) {
  const m = useMotion();
  const id = useId();
  const g = useGlass("halo");
  return (
    <nav aria-label={label}>
      <ol className="stepper">
        {steps.map((s, i) => {
          const state = i < current ? "past" : i === current ? "current" : "upcoming";
          return (
            <li key={s} className="step-wrap">
              {i > 0 && (
                <span className="step-line" aria-hidden="true">
                  <motion.span className="step-line-fill" initial={false} animate={{ scaleX: i <= current ? 1 : 0 }} transition={m.panel} />
                </span>
              )}
              <button
                type="button"
                className={`step ${g.active ? "step-glass" : ""}`}
                data-state={state}
                aria-current={state === "current" ? "step" : undefined}
                onClick={() => onChange(i)}
              >
                {g.active && state === "current" && (
                  <motion.span {...g.host} layoutId={`${id}-lens`} className="step-lens" transition={m.spring}>{g.layer}</motion.span>
                )}
                <span className="step-dot">
                  {state === "current" && !g.active && <motion.span layoutId={`${id}-halo`} className="step-halo" transition={m.spring} />}
                  <span className="step-n">{i + 1}</span>
                </span>
                <span className="step-label">{s}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Chiffre clé 44 / 700, chiffres tabulaires. Compte jusqu'à sa valeur
 * quand il entre à l'écran.
 */
export function Stat({ value, unit, label, decimals = 0, replayKey = 0 }: { value: number; unit?: string; label: string; decimals?: number; replayKey?: number }) {
  const m = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: false, amount: 0.6 });
  const [shown, setShown] = useState(m.reduce ? value : 0);
  useEffect(() => {
    if (!inView) return;
    if (m.reduce) { setShown(value); return; }
    const c = animate(0, value, { duration: m.count, ease: (t) => 1 - Math.pow(1 - t, 3), onUpdate: setShown });
    return () => c.stop();
  }, [inView, value, m.reduce, m.count, replayKey]);
  return (
    <div ref={ref} className="stat">
      <div className="stat-n">
        {shown.toLocaleString("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
        {unit && <span className="stat-u">{unit}</span>}
      </div>
      <div className="caption">{label}</div>
    </div>
  );
}
