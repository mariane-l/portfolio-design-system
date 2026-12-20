import type { ReactNode, PointerEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useMotion } from "../system/MotionScope";
import { useGlass } from "../system/Glass";
import { trackPointer } from "./Button";

/**
 * Carte : liseré 1 px et reflet interne en Standard, dégradé de verre
 * et liseré dégradé en masque en Liquid glass. Rayon 12, padding 16 × 18.
 * Interactive : légère inclinaison vers le pointeur + reflet qui suit.
 */
export function Card({
  children,
  interactive = false,
  tone,
  onClick,
  className = "",
}: {
  children: ReactNode;
  interactive?: boolean;
  tone?: "accent" | "opp" | "risk";
  onClick?: () => void;
  className?: string;
}) {
  const m = useMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 200, damping: 20 });
  const sy = useSpring(py, { stiffness: 200, damping: 20 });
  const rotateX = useTransform(sy, (v) => v * -m.tilt);
  const rotateY = useTransform(sx, (v) => v * m.tilt);

  const g = useGlass("card", tone ? { tint: 0.9 } : undefined);
  const tilt = interactive && !m.reduce && !g.active;
  const onMove = (e: PointerEvent<HTMLElement>) => {
    trackPointer(e);
    if (!tilt) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => { px.set(0); py.set(0); };

  const Tag = interactive ? motion.button : motion.div;
  return (
    <Tag
      type={interactive ? "button" : undefined}
      {...g.host}
      className={`card edge ${interactive ? "card-int" : ""} ${tone ? `card-${tone}` : ""} ${className}`}
      style={tilt ? { rotateX, rotateY, transformPerspective: 800 } : undefined}
      whileHover={interactive ? { y: -m.hoverLift } : undefined}
      whileTap={interactive ? { scale: 0.99 } : undefined}
      transition={m.spring}
      onPointerMove={interactive ? onMove : undefined}
      onPointerLeave={interactive ? reset : undefined}
      onClick={onClick}
    >
      {g.layer}
      {children}
    </Tag>
  );
}
