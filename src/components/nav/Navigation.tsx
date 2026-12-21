import { useEffect, useId, useMemo, useRef, useState, type ReactNode, type RefObject, type KeyboardEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Acc from "@radix-ui/react-accordion";
import { AnimatePresence, motion, useScroll, useSpring, useMotionValueEvent } from "motion/react";
import { useMotion } from "../../system/MotionScope";
import { useGlass } from "../../system/Glass";
import { IconButton } from "../Button";

/* ============================================================
   Navigation et structure.
   Règle matière : ce qui flotte (en-tête, palette) passe en verre ;
   ce qui indique (pastille active, barre de progression, repère du
   sommaire) passe en chrome. Le reste suit les jetons.
   ============================================================ */

export type NavLink = { label: string; href: string; active?: boolean };

/* ------------------------------------------------------------
   En-tête de site : une pastille flottante. Elle se cache quand on
   descend, revient dès qu'on remonte, et devient un menu plein écran
   sur petit écran. `scrollRef` : conteneur qui défile (fenêtre par défaut).
   ------------------------------------------------------------ */
export function SiteHeader({
  brand,
  links,
  actions,
  scrollRef,
  fixed = true,
}: {
  brand: ReactNode;
  links: NavLink[];
  actions?: ReactNode;
  scrollRef?: RefObject<HTMLElement | null>;
  fixed?: boolean;
}) {
  const m = useMotion();
  const id = useId();
  const g = useGlass("float");
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const { scrollY } = useScroll(scrollRef ? { container: scrollRef as RefObject<HTMLElement> } : undefined);
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 8);
    setHidden(y > 120 && y > prev + 2);
    if (y < prev - 2) setHidden(false);
  });
  // Repère par position (deux liens peuvent viser la même adresse)
  const current = links.findIndex((l) => l.active);
  const pill = hover ?? (current >= 0 ? current : null);
  return (
    <>
      <motion.header
        className={`site-head ${fixed ? "site-head-fixed" : ""}`}
        data-scrolled={scrolled}
        animate={{ y: hidden && !open ? "-140%" : "0%" }}
        transition={m.panel}
      >
        <div className="site-pill edge" {...g.host}>
          {g.layer}
          <div className="site-start"><a className="site-brand" href="#top">{brand}</a></div>
          <nav className="site-links" aria-label="Principale" onPointerLeave={() => setHover(null)}>
            {links.map((l, i) => (
              <a key={`${l.label}-${i}`} href={l.href} className="site-link" aria-current={l.active ? "page" : undefined}
                onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}>
                {pill === i && <motion.span layoutId={`${id}-pill`} className="nav-pill" transition={m.spring} />}
                <span className="site-link-t">{l.label}</span>
              </a>
            ))}
          </nav>
          <div className="site-end">
            {actions && <div className="site-actions">{actions}</div>}
            <IconButton className="site-burger" label="Ouvrir le menu" size="sm" aria-expanded={open} icon={<BurgerIcon />} onClick={() => setOpen(true)} />
          </div>
        </div>
      </motion.header>
      <MobileMenu open={open} onOpenChange={setOpen} links={links} brand={brand} />
    </>
  );
}

function MobileMenu({ open, onOpenChange, links, brand }: { open: boolean; onOpenChange: (v: boolean) => void; links: NavLink[]; brand: ReactNode }) {
  const m = useMotion();
  const g = useGlass("float");
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Content forceMount asChild aria-describedby={undefined}>
              <motion.div className="mmenu edge" {...g.host}
                initial={m.reduce ? { opacity: 0 } : { opacity: 0, clipPath: "circle(0% at calc(100% - 40px) 40px)" }}
                animate={m.reduce ? { opacity: 1 } : { opacity: 1, clipPath: "circle(150% at calc(100% - 40px) 40px)" }}
                exit={m.reduce ? { opacity: 0 } : { opacity: 0, clipPath: "circle(0% at calc(100% - 40px) 40px)", transition: { duration: 0.25 } }}
                transition={{ duration: m.reduce ? 0.15 : 0.5, ease: [0.2, 0.9, 0.25, 1] }}
              >
                {g.layer}
                <div className="mmenu-top">
                  <Dialog.Title className="site-brand">{brand}</Dialog.Title>
                  <Dialog.Close asChild><IconButton label="Fermer le menu" size="sm" icon={<CloseIcon />} /></Dialog.Close>
                </div>
                <nav aria-label="Principale" className="mmenu-links">
                  {links.map((l, i) => (
                    <motion.a key={`${l.label}-${i}`} href={l.href} className="mmenu-link" aria-current={l.active ? "page" : undefined}
                      onClick={() => onOpenChange(false)}
                      initial={{ opacity: 0, y: m.reduce ? 0 : 18 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ ...m.panel, delay: m.reduce ? 0 : 0.12 + i * 0.05 }}>
                      <span className="mmenu-n">{String(i + 1).padStart(2, "0")}</span>{l.label}
                    </motion.a>
                  ))}
                </nav>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

/* ------------------------------------------------------------
   Palette de commandes (⌘K / Ctrl K) : chercher un projet, une page,
   une action. Flèches pour parcourir, Entrée pour ouvrir.
   ------------------------------------------------------------ */
export type Command = { id: string; label: string; group: string; hint?: string; keywords?: string; onSelect: () => void };

export function useCommandK(setOpen: (v: boolean | ((x: boolean) => boolean)) => void) {
  useEffect(() => {
    const on = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((x) => !x); }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [setOpen]);
}

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function CommandPalette({ open, onOpenChange, commands, placeholder = "Chercher un projet, une page…" }: { open: boolean; onOpenChange: (v: boolean) => void; commands: Command[]; placeholder?: string }) {
  const m = useMotion();
  const id = useId();
  const g = useGlass("float");
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const shown = useMemo(() => {
    const n = norm(q.trim());
    return n ? commands.filter((c) => norm(`${c.label} ${c.group} ${c.keywords ?? ""}`).includes(n)) : commands;
  }, [q, commands]);
  useEffect(() => { setI(0); }, [q, open]);
  useEffect(() => { if (!open) setQ(""); }, [open]);
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-i="${i}"]`)?.scrollIntoView({ block: "nearest" });
  }, [i]);
  const run = (c?: Command) => { if (!c) return; onOpenChange(false); c.onSelect(); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") { setI((x) => Math.min(shown.length - 1, x + 1)); e.preventDefault(); }
    if (e.key === "ArrowUp") { setI((x) => Math.max(0, x - 1)); e.preventDefault(); }
    if (e.key === "Enter") { run(shown[i]); e.preventDefault(); }
  };
  const groups = [...new Set(shown.map((c) => c.group))];
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay forceMount asChild>
              <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <Dialog.Content forceMount asChild aria-describedby={undefined}>
              <motion.div className="cmdk edge" {...g.host}
                initial={{ opacity: 0, scale: 0.96, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.12 } }} transition={m.panel}>
                {g.layer}
                <Dialog.Title className="sr-only">Palette de commandes</Dialog.Title>
                <div className="cmdk-in">
                  <SearchIcon />
                  <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey}
                    placeholder={placeholder} aria-label="Rechercher" role="combobox" aria-expanded="true"
                    aria-controls={`${id}-list`} aria-activedescendant={shown[i] ? `${id}-${shown[i].id}` : undefined} />
                  <kbd className="kbd">Échap</kbd>
                </div>
                <div className="cmdk-list" id={`${id}-list`} role="listbox" ref={listRef}>
                  {shown.length === 0 && <p className="cmdk-empty">Aucun résultat pour « {q} ».</p>}
                  {groups.map((gr) => (
                    <div key={gr} role="group" aria-label={gr}>
                      <p className="cmdk-group">{gr}</p>
                      {shown.filter((c) => c.group === gr).map((c) => {
                        const k = shown.indexOf(c);
                        return (
                          <div key={c.id} id={`${id}-${c.id}`} role="option" aria-selected={k === i} data-i={k}
                            className="cmdk-item" onPointerMove={() => setI(k)} onClick={() => run(c)}>
                            {k === i && <motion.span layoutId={`${id}-hl`} className="cmdk-hl nav-pill" transition={m.spring} />}
                            <span className="cmdk-label">{c.label}</span>
                            {c.hint && <span className="cmdk-hint">{c.hint}</span>}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
                <div className="cmdk-foot"><span><kbd className="kbd">↑</kbd><kbd className="kbd">↓</kbd> parcourir</span><span><kbd className="kbd">Entrée</kbd> ouvrir</span></div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

/** Bouton qui ouvre la palette et affiche son raccourci. */
export function CommandTrigger({ onClick, label = "Rechercher", compact = false }: { onClick: () => void; label?: string; compact?: boolean }) {
  const mac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
  return (
    <button type="button" className={`cmdk-trigger ${compact ? "cmdk-trigger-c" : ""}`} onClick={onClick} aria-label={compact ? `${label} (${mac ? "⌘" : "Ctrl"} K)` : undefined}>
      <SearchIcon />
      {!compact && <span>{label}</span>}
      <kbd className="kbd" aria-hidden={compact || undefined}>{mac ? "⌘K" : "Ctrl K"}</kbd>
    </button>
  );
}

/* ------------------------------------------------------------
   Progression de lecture : un trait fin en haut de l'écran.
   `target` : l'article mesuré (toute la page par défaut).
   ------------------------------------------------------------ */
export function ReadingProgress({ target, label = "Progression de lecture" }: { target?: RefObject<HTMLElement | null>; label?: string }) {
  const { scrollYProgress } = useScroll(target ? { target: target as RefObject<HTMLElement>, offset: ["start start", "end end"] } : undefined);
  const x = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  const [pct, setPct] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setPct(Math.round(v * 100)));
  return (
    <div className="readbar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <motion.div className="readbar-fill" style={{ scaleX: x }} />
    </div>
  );
}

/* ------------------------------------------------------------
   Sommaire collant : suit la section lue, un repère glisse d'un titre
   à l'autre. Les sections portent l'id donné ici.
   ------------------------------------------------------------ */
export function Toc({ items, title = "Sommaire" }: { items: { id: string; label: string }[]; title?: string }) {
  const m = useMotion();
  const uid = useId();
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const els = items.map((it) => document.getElementById(it.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) setActive(vis[0].target.id);
    }, { rootMargin: "-20% 0px -65% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);
  return (
    <nav className="toc" aria-label={title}>
      <p className="overline">{title}</p>
      <ol>
        {items.map((it) => (
          <li key={it.id}>
            <a href={`#${it.id}`} aria-current={active === it.id ? "location" : undefined} className="toc-link"
              onClick={(e) => { e.preventDefault(); document.getElementById(it.id)?.scrollIntoView({ behavior: m.reduce ? "auto" : "smooth", block: "start" }); setActive(it.id); }}>
              {active === it.id && <motion.span layoutId={`${uid}-mark`} className="toc-mark" transition={m.spring} />}
              {it.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ------------------------------------------------------------
   Accordéon (FAQ, méthode) : une question par ligne, la réponse
   s'ouvre en hauteur, le signe + pivote en ×.
   ------------------------------------------------------------ */
export function Accordion({ items, multiple = false }: { items: { value: string; title: ReactNode; content: ReactNode }[]; multiple?: boolean }) {
  const m = useMotion();
  const g = useGlass("card", { tint: 0.7 });
  const [open, setOpen] = useState<string[]>([]);
  const body = (it: (typeof items)[number]) => (
    <AnimatePresence initial={false}>
      {open.includes(it.value) && (
        <Acc.Content forceMount asChild>
          <motion.div className="acc-body" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={m.reduce ? { duration: 0 } : m.panel}>
            <div className="acc-in">{it.content}</div>
          </motion.div>
        </Acc.Content>
      )}
    </AnimatePresence>
  );
  const list = items.map((it) => (
    <Acc.Item key={it.value} value={it.value} className="acc-item">
      <Acc.Header asChild>
        <h3 className="acc-h">
          <Acc.Trigger className="acc-trigger">
            <span>{it.title}</span>
            <motion.span className="acc-sign" aria-hidden="true" animate={{ rotate: open.includes(it.value) ? 45 : 0 }} transition={m.spring}>+</motion.span>
          </Acc.Trigger>
        </h3>
      </Acc.Header>
      {body(it)}
    </Acc.Item>
  ));
  return multiple ? (
    <Acc.Root type="multiple" value={open} onValueChange={setOpen} className="acc edge" {...g.host}>{g.layer}{list}</Acc.Root>
  ) : (
    <Acc.Root type="single" collapsible value={open[0] ?? ""} onValueChange={(v) => setOpen(v ? [v] : [])} className="acc edge" {...g.host}>{g.layer}{list}</Acc.Root>
  );
}

/* ------------------------------------------------------------
   Fil d'Ariane et lien « projet suivant ».
   ------------------------------------------------------------ */
export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Fil d'Ariane" className="crumbs">
      <ol>
        {items.map((it, i) => (
          <li key={it.label}>
            {it.href && i < items.length - 1 ? <a href={it.href}>{it.label}</a> : <span aria-current="page">{it.label}</span>}
            {i < items.length - 1 && <span className="crumb-sep" aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function NextProject({ title, meta, href, cover, label = "Projet suivant" }: { title: string; meta?: string; href: string; cover: ReactNode; label?: string }) {
  const m = useMotion();
  const g = useGlass("card", { tint: 0.66 });
  const [hover, setHover] = useState(false);
  return (
    <a href={href} className={`nextp edge ${g.active ? "nextp-plate" : ""}`} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      <span className="nextp-cover">
        <motion.span className="nextp-cover-in" animate={{ scale: hover && !m.reduce ? 1.04 : 1 }} transition={m.panel}>{cover}</motion.span>
      </span>
      <span className="nextp-body" {...g.host}>
        {g.layer}
        <span className="overline">{label}</span>
        <span className="nextp-title">{title}</span>
        {meta && <span className="nextp-meta">{meta}</span>}
        <motion.span className="nextp-arrow" aria-hidden="true" animate={{ x: hover && !m.reduce ? 6 : 0 }} transition={m.spring}>→</motion.span>
      </span>
    </a>
  );
}

/* ------------------------------------------------------------ */
function BurgerIcon() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M2.5 5h11M2.5 11h11" /></svg>;
}
function CloseIcon() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>;
}
export function SearchIcon() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>;
}
