import type { ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { useMotion } from "../system/MotionScope";
import { useGlass } from "../system/Glass";
import { IconButton } from "./Button";

/**
 * Panneau flottant (menu, réglages). Largeur 300, rayon 16,
 * s'ouvre sous son déclencheur, décalé de 8 px, aligné à droite.
 */
export function Panel({
  open,
  onOpenChange,
  trigger,
  children,
  width = 300,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  trigger: ReactNode;
  children: ReactNode;
  width?: number;
}) {
  const m = useMotion();
  const g = useGlass("float");
  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <AnimatePresence>
        {open && (
          <Popover.Portal forceMount>
            <Popover.Content forceMount align="end" sideOffset={8} asChild>
              <motion.div
                {...g.host}
                className="panel edge"
                style={{ width, transformOrigin: "var(--radix-popover-content-transform-origin)" }}
                initial={{ opacity: 0, scale: 0.9, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: -4, transition: { duration: 0.12 } }}
                transition={m.panel}
              >
                {g.layer}
                {children}
              </motion.div>
            </Popover.Content>
          </Popover.Portal>
        )}
      </AnimatePresence>
    </Popover.Root>
  );
}

export function PanelSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel-sec">
      <h3 className="overline">{title}</h3>
      {children}
    </section>
  );
}

/**
 * Fiche latérale : fixe à droite, largeur min(420px, 100vw − 32px),
 * rayon 16. Entrée en glissement, sortie rapide.
 */
export function Drawer({
  open,
  onOpenChange,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const m = useMotion();
  const g = useGlass("float");
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay forceMount asChild>
              <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <Dialog.Content forceMount asChild aria-describedby={undefined}>
              <motion.div
                {...g.host}
                className="drawer edge"
                initial={{ opacity: 0, x: 32 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24, transition: { duration: 0.16 } }}
                transition={m.panel}
              >
                {g.layer}
                <header className="drawer-head">
                  <div>
                    <Dialog.Title className="drawer-title">{title}</Dialog.Title>
                    {subtitle && <p className="caption">{subtitle}</p>}
                  </div>
                  <Dialog.Close asChild>
                    <IconButton label="Fermer" size="sm" className="closebtn" icon={<CloseIcon />} />
                  </Dialog.Close>
                </header>
                <div className="drawer-body">{children}</div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  );
}
