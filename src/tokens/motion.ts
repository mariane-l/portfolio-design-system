import type { Transition, TargetAndTransition } from "motion/react";

/**
 * Mouvement du système : « Liquide ».
 * Des ressorts souples, une matière qui s'étire et capte la lumière.
 * Références : Apple Liquid Glass, Arc, Opal.
 * Les durées et la courbe CSS sont dans tokens.css (--d-*, --ease).
 */
export const MOTION = {
  /** Indicateurs, curseurs, pouces : léger dépassement. */
  spring: { type: "spring", stiffness: 320, damping: 24, mass: 1 } as Transition,
  /** Panneaux, fiches, menus, changements de vue. */
  panel: { type: "spring", stiffness: 260, damping: 26 } as Transition,
  /** Appui sur un élément cliquable. */
  press: { scale: 0.95 } as TargetAndTransition,
  /** Remontée au survol, en px. */
  hoverLift: 2,
  /** Étirement d'un indicateur qui arrive à sa place. */
  stretch: { scaleX: 1.16, scaleY: 0.88 },
  /** Inclinaison maximale d'une carte vers le pointeur, en degrés. */
  tilt: 4,
  /** Durée d'un chiffre qui compte jusqu'à sa valeur, en s. */
  count: 0.9,
} as const;

export type Motion = typeof MOTION;
