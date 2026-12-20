import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, animate, motion, useInView } from "motion/react";
import { useMotion } from "../../system/MotionScope";
import { useGlass } from "../../system/Glass";
import { IconButton } from "../Button";

/* ============================================================
   Présentation du travail : galerie, chiffres d'impact, appareils,
   témoignage. Le verre se pose sur ce qui a une image derrière lui.
   ============================================================ */

/* ------------------------------------------------------------
   Galerie + visionneuse plein écran. La vignette s'agrandit jusqu'à
   la visionneuse (forme partagée). Flèches ← → pour naviguer.
   ------------------------------------------------------------ */
export type GalleryItem = { id: string; content: ReactNode; caption: string; alt: string };

export function Gallery({ items, columns = 3 }: { items: GalleryItem[]; columns?: 2 | 3 | 4 }) {
  const m = useMotion();
  const uid = useId();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <ul className="gallery" style={{ ["--cols" as string]: columns }}>
        {items.map((it, i) => (
          <li key={it.id}>
            <button type="button" className="gallery-item" aria-label={`Agrandir : ${it.alt}`} onClick={() => setOpen(i)}>
              <motion.span layoutId={m.reduce ? undefined : `${uid}-${it.id}`} className="gallery-media">{it.content}</motion.span>
              <span className="gallery-zoom" aria-hidden="true"><ZoomIcon /></span>
            </button>
            <p className="caption">{it.caption}</p>
          </li>
        ))}
      </ul>
      <Lightbox items={items} index={open} onIndex={setOpen} layoutPrefix={m.reduce ? undefined : uid} />
    </>
  );
}

export function Lightbox({ items, index, onIndex, layoutPrefix }: { items: GalleryItem[]; index: number | null; onIndex: (i: number | null) => void; layoutPrefix?: string }) {
  const m = useMotion();
  const [dir, setDir] = useState(0);
  const go = (d: number) => { if (index === null) return; setDir(d); onIndex((index + d + items.length) % items.length); };
  useEffect(() => {
    if (index === null) return;
    const on = (e: KeyboardEvent) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  });
  const it = index === null ? null : items[index];
  return (
    <Dialog.Root open={index !== null} onOpenChange={(v) => !v && onIndex(null)}>
      <AnimatePresence>
        {it && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay forceMount asChild>
              <motion.div className="lb-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <Dialog.Content forceMount className="lb" aria-describedby={undefined}>
              <Dialog.Title className="sr-only">{it.alt}</Dialog.Title>
              <div className="lb-stage">
                <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                  <motion.div key={it.id} className="lb-media" layoutId={layoutPrefix ? `${layoutPrefix}-${it.id}` : undefined}
                    initial={{ opacity: 0, x: m.reduce ? 0 : dir * 40 }} animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: m.reduce ? 0 : dir * -40 }} transition={m.panel}>
                    {it.content}
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="lb-bar">
                <IconButton label="Image précédente" icon={<ArrowIcon dir={-1} />} onClick={() => go(-1)} />
                <p className="lb-cap"><span className="lb-n">{(index ?? 0) + 1} / {items.length}</span>{it.caption}</p>
                <IconButton label="Image suivante" icon={<ArrowIcon dir={1} />} onClick={() => go(1)} />
                <Dialog.Close asChild><IconButton label="Fermer" icon={<CloseIcon />} /></Dialog.Close>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

/* ------------------------------------------------------------
   Chiffre d'impact : « +32 % de conversion ». Compte en entrant à
   l'écran ; avant → après optionnel ; la source est obligatoire.
   ------------------------------------------------------------ */
export function ImpactStat({ value, prefix, unit, decimals = 0, label, from, source }: {
  value: number; prefix?: string; unit?: string; decimals?: number; label: string; from?: string; source: string;
}) {
  const m = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [n, setN] = useState(m.reduce ? value : 0);
  const g = useGlass("card", { tint: 0.62 });
  useEffect(() => {
    if (!inView) return;
    if (m.reduce) { setN(value); return; }
    const c = animate(0, value, { duration: m.count * 1.4, ease: (t) => 1 - Math.pow(1 - t, 4), onUpdate: setN });
    return () => c.stop();
  }, [inView, value, m.reduce, m.count]);
  const fmt = (x: number) => x.toLocaleString("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <div ref={ref} className="impact edge" {...g.host}>
      {g.layer}
      <p className="impact-n" aria-label={`${prefix ?? ""}${fmt(value)}${unit ? ` ${unit}` : ""} ${label}`}>
        <span aria-hidden="true">{prefix}{fmt(n)}</span>{unit && <span className="impact-u" aria-hidden="true">{unit}</span>}
      </p>
      <p className="impact-l">{label}</p>
      {from && <p className="impact-from">{from}</p>}
      <p className="caption">{source}</p>
    </div>
  );
}

/* ------------------------------------------------------------
   Appareil autour d'une capture : téléphone ou navigateur.
   En chrome, le cadre du téléphone est en métal ; en verre, la barre
   du navigateur est une lentille posée sur la page.
   ------------------------------------------------------------ */
export function DeviceMockup({ device, url, children, label }: { device: "phone" | "browser"; url?: string; children: ReactNode; label: string }) {
  const g = useGlass("control", { swell: false });
  if (device === "phone") {
    return (
      <figure className="device device-phone" aria-label={label}>
        <div className="phone-frame">
          <div className="phone-screen">{children}</div>
          <span className="phone-island" aria-hidden="true" />
        </div>
      </figure>
    );
  }
  return (
    <figure className="device device-browser" aria-label={label}>
      <div className="browser-frame">
        <div className="browser-bar">
          <span className="browser-dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="browser-url" {...g.host}>{g.layer}<span className="glass-txt">{url ?? "exemple.fr"}</span></span>
        </div>
        <div className="browser-screen">{children}</div>
      </div>
    </figure>
  );
}

/* ------------------------------------------------------------
   Témoignage : une citation, une personne, son rôle. Jamais inventé
   et présenté comme réel : `sample` affiche la mention d'exemple.
   ------------------------------------------------------------ */
export function Testimonial({ quote, name, role, sample = false }: { quote: ReactNode; name: string; role: string; sample?: boolean }) {
  const g = useGlass("card", { tint: 0.7 });
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <figure className="testi edge" {...g.host}>
      {g.layer}
      <span className="testi-mark" aria-hidden="true">«</span>
      <blockquote>{quote}</blockquote>
      <figcaption>
        <span className="testi-avatar" aria-hidden="true">{initials}</span>
        <span><span className="testi-name">{name}</span><span className="testi-role">{role}</span></span>
      </figcaption>
      {sample && <p className="sample">Témoignage d'exemple, à remplacer.</p>}
    </figure>
  );
}

/* ------------------------------------------------------------ */
function ArrowIcon({ dir }: { dir: 1 | -1 }) {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ transform: dir < 0 ? "scaleX(-1)" : undefined }}><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
}
function CloseIcon() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>;
}
function ZoomIcon() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5L9 7M2.5 13.5L7 9" /></svg>;
}
