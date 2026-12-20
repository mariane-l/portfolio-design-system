import { useId, type ReactNode } from "react";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { motion } from "motion/react";
import { useMotion } from "../system/MotionScope";
import { useGlass } from "../system/Glass";
import { GlassLens } from "../vendor/liquid-glass/glass-lens";

export type SegmentedItem<V extends string> = { value: V; label?: ReactNode; icon?: ReactNode; ariaLabel?: string };

/**
 * Bascule segmentée, composant unique pour tous les choix exclusifs.
 * Piste 38 / padding 3 / rayon 12, boutons 32 / rayon 9.
 * L'indicateur actif voyage d'un bouton à l'autre. En verre, c'est la
 * lentille du moteur Liquid Glass : elle se détache, grossit et plie les
 * options qu'elle traverse, puis se repose en pastille.
 */
export function Segmented<V extends string>({
  items,
  value,
  onChange,
  label,
  fill = false,
}: {
  items: SegmentedItem<V>[];
  value: V;
  onChange: (v: V) => void;
  label: string;
  fill?: boolean;
}) {
  const id = useId();
  const m = useMotion();
  const g = useGlass("lens");
  const lens = g.active && !m.reduce;
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      onValueChange={(v) => {
        if (!v) return;
        onChange(v as V);
      }}
      aria-label={label}
      className={`seg ${fill ? "seg-fill" : ""} ${items.every((i) => i.icon && !i.label) ? "seg-icons" : ""} ${lens ? "seg-lens" : ""}`}
      {...(lens ? { "data-glass-host": "" } : {})}
    >
      {lens && <GlassLens value={value} />}
      {items.map((it) => {
        const on = it.value === value;
        return (
          <ToggleGroup.Item
            key={it.value}
            value={it.value}
            aria-label={it.ariaLabel}
            className={`seg-item ${it.icon && !it.label ? "seg-icon" : ""}`}
            data-on={on}
          >
            {on && lens && <span className="seg-hl" data-glass-highlight="" aria-hidden="true" />}
            {on && !lens && (
              <motion.span layoutId={`${id}-ind`} className="seg-ind" transition={m.spring}>
                <motion.span
                  className="seg-skin edge"
                  initial={m.reduce ? false : m.stretch}
                  animate={{ scaleX: 1, scaleY: 1 }}
                  transition={m.spring}
                />
              </motion.span>
            )}
            <span className="seg-label" data-text={typeof it.label === "string" ? it.label : undefined}>
              {it.icon}
              {it.label}
            </span>
          </ToggleGroup.Item>
        );
      })}
    </ToggleGroup.Root>
  );
}
