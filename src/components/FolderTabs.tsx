import { useEffect, useId, useState, type ReactNode } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { AnimatePresence, motion } from "motion/react";
import { useMotion } from "../system/MotionScope";

export type FolderTab<V extends string> = { value: V; label: string; content: ReactNode };

/**
 * Onglets de chapitre en dossier (signature du système).
 * L'onglet actif est une forme unique (dossier + congés de 17 px)
 * qui glisse sous les libellés et se raccorde à la feuille.
 * Le contenu de la feuille change en fondu.
 */
export function FolderTabs<V extends string>({
  tabs,
  value,
  onChange,
  label,
  before,
  after,
  sheetHead,
}: {
  tabs: FolderTab<V>[];
  value: V;
  onChange: (v: V) => void;
  label: string;
  before?: ReactNode;
  after?: ReactNode;
  sheetHead?: ReactNode;
}) {
  const id = useId();
  const m = useMotion();
  const current = tabs.find((t) => t.value === value)!;
  return (
    <Tabs.Root value={value} onValueChange={(v) => onChange(v as V)} className="folder">
      <div className="topbar">
        {before}
        <Tabs.List aria-label={label} className="chap">
          {tabs.map((t, i) => {
            const on = t.value === value;
            return (
              <Tabs.Trigger key={t.value} value={t.value} className="chap-tab" data-on={on}>
                {on && <motion.span layoutId={`${id}-folder`} className="chap-folder" transition={m.spring} />}
                <span className="chap-num">{i + 1}</span>
                <span className="chap-label">{t.label}</span>
              </Tabs.Trigger>
            );
          })}
        </Tabs.List>
        <div className="topbar-end">{after}</div>
      </div>
      <div className="sheet">
        {sheetHead}
        <div className="sheet-main">
        <AnimatePresence mode="wait" initial={false}>
          <Tabs.Content key={current.value} value={current.value} forceMount asChild>
            <motion.div
              className="sheet-body"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={m.panel}
            >
              {current.content}
            </motion.div>
          </Tabs.Content>
        </AnimatePresence>
        </div>
      </div>
    </Tabs.Root>
  );
}

/**
 * Bandeau de feuille (structure de page en onglets) : surtitre, titre, chapô
 * et réglages. Il colle en haut au scroll et devient compact : le chapô se
 * replie, le titre réduit, un trait fin le sépare du contenu. Pas de verre
 * WebGL ici : une barre d'interface doit s'effacer, pas flotter.
 */
export function SheetHead({
  kicker,
  title,
  lead,
  actions,
  threshold = 64,
}: {
  kicker?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  threshold?: number;
}) {
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const on = () => setStuck(window.scrollY > threshold);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [threshold]);
  return (
    <div className="sheet-head" data-stuck={stuck}>
      <div className="head-row">
        <div className="head-text">
          {kicker && <p className="label head-kicker">{kicker}</p>}
          <h1 className="h-display head-title">{title}</h1>
          {lead && <div className="head-lead"><p className="lead">{lead}</p></div>}
        </div>
        {actions && <div className="toolbar">{actions}</div>}
      </div>
    </div>
  );
}
