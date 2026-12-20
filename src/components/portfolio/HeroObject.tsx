import { useEffect, useId } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useMotion } from "../../system/MotionScope";

import type { Material } from "../../system/Glass";
export type { Material };

/**
 * Objet héros : la flèche du curseur, l'outil du designer.
 * Même forme dans les trois matières : aplat d'encre, verre, chrome poli.
 * Elle s'incline doucement vers le pointeur et flotte (Liquide).
 */
export function HeroObject({ material, size = 280 }: { material: Material; size?: number }) {
  const m = useMotion();
  const id = useId().replace(/:/g, "");
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 120, damping: 18 });
  const sy = useSpring(py, { stiffness: 120, damping: 18 });
  const rotateY = useTransform(sx, (v) => v * 18);
  const rotateX = useTransform(sy, (v) => v * -14);
  const shine = useTransform(sx, (v) => `${50 + v * 60}%`);

  useEffect(() => {
    if (m.reduce) return;
    const onMove = (e: PointerEvent) => {
      px.set(e.clientX / window.innerWidth - 0.5);
      py.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [m.reduce, px, py]);

  const path = "M40 20 L40 236 Q40 250 51 241 L98 196 L134 278 Q139 289 150 284 L180 270 Q191 265 186 254 L150 174 L214 174 Q229 174 218 163 L58 11 Q40 -4 40 20 Z";

  return (
    <motion.div
      className="hero-object"
      aria-hidden="true"
      style={{ rotateX, rotateY, transformPerspective: 900, maxWidth: size }}
      animate={m.reduce ? undefined : { y: [0, -8, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
    >
      <svg viewBox="0 -10 260 310" width="100%" height="100%">
        <defs>
          {/* Chrome : bandes claires et sombres, comme un métal poli */}
          <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset=".28" stopColor="#D9DADF" />
            <stop offset=".44" stopColor="#6E6F76" />
            <stop offset=".52" stopColor="#F6F6F8" />
            <stop offset=".7" stopColor="#B4B5BB" />
            <stop offset=".86" stopColor="#5E5F66" />
            <stop offset="1" stopColor="#E4E5E8" />
          </linearGradient>
          <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset=".5" stopColor="#4A4B52" />
            <stop offset="1" stopColor="#1E1F24" />
          </linearGradient>
          <motion.radialGradient id={`${id}spec`} cx={shine} cy="30%" r="45%">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity=".85" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </motion.radialGradient>
          {/* Verre */}
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity=".75" />
            <stop offset=".5" stopColor="#FFFFFF" stopOpacity=".22" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity=".45" />
          </linearGradient>
          <filter id={`${id}sh`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#1E1408" floodOpacity=".22" />
          </filter>
        </defs>

        {material === "chrome" && (
          <g filter={`url(#${id}sh)`}>
            <path d={path} fill={`url(#${id}rim)`} transform="translate(3 5)" />
            <path d={path} fill={`url(#${id}c)`} stroke={`url(#${id}rim)`} strokeWidth="2" strokeLinejoin="round" />
            <path d={path} fill={`url(#${id}spec)`} style={{ mixBlendMode: "screen" }} />
            <path d={path} fill="none" stroke="#FFFFFF" strokeOpacity=".7" strokeWidth="1.5" transform="translate(-1.5 -1.5)" />
          </g>
        )}
        {material === "glass" && (
          <g filter={`url(#${id}sh)`}>
            <path d={path} fill={`url(#${id}g)`} stroke="#FFFFFF" strokeOpacity=".9" strokeWidth="2.5" strokeLinejoin="round" />
            <path d={path} fill={`url(#${id}spec)`} opacity=".7" />
          </g>
        )}
        {material === "technique" && (
          <g fill="none" stroke="var(--ink)" strokeLinejoin="round">
            {/* épure : contour, gabarit pointillé, repères de coupe, axe */}
            <rect x="28" y="-2" width="206" height="296" strokeWidth="1" strokeDasharray="3 5" opacity=".45" />
            {[[28, -2, 1, 1], [234, -2, -1, 1], [28, 294, 1, -1], [234, 294, -1, -1]].map(([x, y, sx, sy], i) => (
              <path key={i} d={`M${x} ${y + 14 * sy} V${y} H${x + 14 * sx}`} strokeWidth="1.5" />
            ))}
            <path d={path} strokeWidth="2.5" />
            <path d="M40 20 L218 163" strokeWidth="1" strokeDasharray="2 4" opacity=".5" />
            <circle cx="40" cy="20" r="5" fill="var(--signal)" stroke="none" />
          </g>
        )}
        {material === "standard" && (
          <path d={path} fill="var(--ink)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
        )}
      </svg>
    </motion.div>
  );
}
