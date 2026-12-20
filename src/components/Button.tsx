import { forwardRef, type ReactNode, type PointerEvent } from "react";
import { motion, type HTMLMotionProps } from "motion/react";
import { useMotion } from "../system/MotionScope";
import { useGlass } from "../system/Glass";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "sm";

export type ButtonProps = Omit<HTMLMotionProps<"button">, "children"> & {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  children?: ReactNode;
};

/** Suit le pointeur pour le reflet. */
export function trackPointer(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  // position verticale en %, pour faire glisser les bandes du chrome
  e.currentTarget.style.setProperty("--py", `${Math.round(((e.clientY - r.top) / r.height) * 100)}%`);
  // position horizontale en %, pour faire suivre l'éclat du chrome
  e.currentTarget.style.setProperty("--gx", `${Math.round(((e.clientX - r.left) / r.width) * 100)}%`);
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", icon, children, className = "", onPointerDown, ...rest },
  ref,
) {
  const m = useMotion();
  const g = useGlass("control", variant === "primary" ? { tint: 0.7 } : undefined);
  const glass = g.active && variant !== "ghost" && !rest.disabled;
  return (
    <motion.button
      ref={ref}
      type="button"
      {...(glass ? g.host : {})}
      className={`btn btn-${variant} btn-${size} ${variant === "ghost" ? "" : "edge"} ${icon && children ? "has-icon" : ""} ${className}`}
      whileHover={rest.disabled || glass ? undefined : { y: -m.hoverLift }}
      whileTap={rest.disabled || glass ? undefined : m.press}
      transition={m.spring}
      onPointerMove={trackPointer}
      onPointerDown={onPointerDown}
      {...rest}
    >
      {glass && g.layer}
      {icon && <span className="btn-icon" aria-hidden="true">{icon}</span>}
      {children && <span>{children}</span>}
    </motion.button>
  );
});

/** Bouton icône fantôme (« ⋯ ») : aucun fond au repos. */
export const IconButton = forwardRef<HTMLButtonElement, Omit<ButtonProps, "variant" | "children"> & { label: string; icon: ReactNode }>(
  function IconButton({ label, icon, size = "md", className = "", ...rest }, ref) {
    const m = useMotion();
    const g = useGlass("control");
    return (
      <motion.button
        ref={ref}
        type="button"
        {...g.host}
        aria-label={label}
        title={label}
        className={`iconbtn iconbtn-${size} ${className}`}
        whileTap={g.active ? undefined : m.press}
        transition={m.spring}
        {...rest}
      >
        {g.layer}
        <span aria-hidden="true">{icon}</span>
      </motion.button>
    );
  },
);
