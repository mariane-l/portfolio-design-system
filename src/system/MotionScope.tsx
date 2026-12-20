import { createContext, useContext, useMemo, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { MOTION, type Motion } from "../tokens/motion";

type Ctx = Motion & { reduce: boolean };

const MotionCtx = createContext<Ctx>({ ...MOTION, reduce: false });

/**
 * Racine du mouvement. `reduce` force la réduction des animations
 * (sinon le réglage du système est suivi).
 */
export function MotionScope({ reduce = false, className, children }: { reduce?: boolean; className?: string; children: ReactNode }) {
  const value = useMemo<Ctx>(() => ({ ...MOTION, reduce }), [reduce]);
  return (
    <MotionConfig reducedMotion={reduce ? "always" : "user"}>
      <MotionCtx.Provider value={value}>
        <div data-reduce={reduce} className={className}>{children}</div>
      </MotionCtx.Provider>
    </MotionConfig>
  );
}

export function useMotion(): Ctx {
  return useContext(MotionCtx);
}
