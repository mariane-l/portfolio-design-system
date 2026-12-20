import { useCallback, useEffect, useRef, useState, type ReactNode, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, LayoutGroup, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useMotion } from "../../system/MotionScope";
import { useGlass } from "../../system/Glass";
import { Button, trackPointer } from "../Button";
import { Segmented } from "../Segmented";
import { Tag, Stat } from "../Small";

/* ------------------------------------------------------------
   Hero : énoncé en serif, une phrase de positionnement, deux actions,
   et un emplacement pour l'objet héros (le seul éclat de l'écran).
   ------------------------------------------------------------ */
export function Hero({ eyebrow, title, intro, actions, object }: { eyebrow?: ReactNode; title: ReactNode; intro: ReactNode; actions?: ReactNode; object?: ReactNode }) {
  const m = useMotion();
  const enter = (i: number) => ({
    initial: m.reduce ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { ...m.panel, delay: 0.06 * i },
  });
  return (
    <section className="hero">
      <div className="hero-text">
        {eyebrow && <motion.div className="hero-eyebrow" {...enter(0)}>{eyebrow}</motion.div>}
        <motion.h2 className="hero-title" {...enter(1)}>{title}</motion.h2>
        <motion.p className="hero-intro" {...enter(2)}>{intro}</motion.p>
        {actions && <motion.div className="hero-actions" {...enter(3)}>{actions}</motion.div>}
      </div>
      {object && <div className="hero-stage">{object}</div>}
    </section>
  );
}

/** Titre de section : la phrase dit ce qu'il faut retenir. */
export function SectionHeader({ title, intro, aside }: { title: ReactNode; intro?: ReactNode; aside?: ReactNode }) {
  return (
    <header className="section-head">
      <div>
        <h2 className="section-title">{title}</h2>
        {intro && <p className="lead">{intro}</p>}
      </div>
      {aside}
    </header>
  );
}

/* ------------------------------------------------------------
   Carte projet : visuel en haut (rayon 9, inset 3 px pour rester
   concentrique avec la carte de 12), puis titre, client, année.
   Survol : inclinaison, reflet, le visuel se rapproche.
   ------------------------------------------------------------ */
export type Project = { id: string; title: string; client: string; year: string; kind: string; tags: string[]; cover: ReactNode };

export function ProjectCard({ p, onOpen }: { p: Project; onOpen?: (p: Project) => void }) {
  const m = useMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useTransform(useSpring(py, { stiffness: 200, damping: 20 }), (v) => v * -m.tilt);
  const rotateY = useTransform(useSpring(px, { stiffness: 200, damping: 20 }), (v) => v * m.tilt);
  const [hover, setHover] = useState(false);
  // Verre : pas de dalle autour de l'image. L'image occupe toute la carte et la
  // légende est une plaque de verre posée dessus : elle réfracte la couverture.
  // Autres matières : carte classique, pastille « ouvrir » sur l'image.
  const g = useGlass("card", { tint: 0.66 });
  const plate = g.active;
  const onMove = (e: PointerEvent<HTMLElement>) => {
    trackPointer(e);
    if (m.reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  return (
    <motion.button
      type="button"
      layout
      className={`pcard card card-int edge${plate ? " pcard-plate" : ""}`}
      style={m.reduce ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
      initial={m.reduce ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -m.hoverLift }}
      whileTap={{ scale: 0.99 }}
      transition={m.panel}
      onPointerMove={onMove}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => { setHover(false); px.set(0); py.set(0); }}
      onClick={() => onOpen?.(p)}
    >
      <span className="pcard-cover">
        <motion.span className="pcard-cover-in" animate={{ scale: hover && !m.reduce ? 1.04 : 1 }} transition={m.panel}>{p.cover}</motion.span>
        {!plate && (
          <motion.span className="pcard-open" aria-hidden="true"
            animate={{ x: hover ? 0 : -2, y: hover ? 0 : 2, opacity: hover ? 1 : 0.88 }} transition={m.spring}>
            <span className="pcard-open-ic">→</span>
          </motion.span>
        )}
      </span>
      <motion.span className="pcard-body" {...g.host} animate={plate && !m.reduce ? { y: hover ? -4 : 0 } : undefined} transition={m.spring}>
        {g.layer}
        <span className="pcard-top">
          <span className="pcard-title">{p.title}</span>
          {plate && <motion.span className="pcard-arrow" aria-hidden="true" animate={{ x: hover ? 3 : 0 }} transition={m.spring}>→</motion.span>}
        </span>
        <span className="pcard-meta">{p.client} · {p.year}</span>
        <span className="pcard-tags">{p.tags.map((t) => <Tag key={t}>{t}</Tag>)}</span>
      </motion.span>
    </motion.button>
  );
}

/** Grille filtrable : les cartes se réorganisent en glissant. */
export function ProjectGrid({ projects, filters, onOpen }: { projects: Project[]; filters: string[]; onOpen?: (p: Project) => void }) {
  const [f, setF] = useState("Tous");
  const shown = f === "Tous" ? projects : projects.filter((p) => p.kind === f);
  return (
    <div className="pgrid-wrap">
      <Segmented label="Filtrer les projets" value={f} onChange={setF} items={["Tous", ...filters].map((v) => ({ value: v, label: v }))} />
      <LayoutGroup>
        <motion.div layout className="pgrid">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p) => <ProjectCard key={p.id} p={p} onOpen={onOpen} />)}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>
    </div>
  );
}

/* ------------------------------------------------------------
   En-tête d'étude de cas : titre, résumé, fiche (rôle, durée…).
   ------------------------------------------------------------ */
export function CaseHeader({ kicker, title, summary, meta }: { kicker?: ReactNode; title: string; summary: ReactNode; meta: { label: string; value: ReactNode }[] }) {
  return (
    <header className="case-head">
      {kicker && <div className="hero-eyebrow">{kicker}</div>}
      <h2 className="case-title">{title}</h2>
      <p className="case-summary">{summary}</p>
      <dl className="case-meta">
        {meta.map((x) => (
          <div key={x.label}>
            <dt>{x.label}</dt>
            <dd>{x.value}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}

/** Rangée de chiffres clés, qui comptent en entrant à l'écran. */
export function FigureRow({ items, note }: { items: { value: number; unit?: string; label: string }[]; note?: string }) {
  return (
    <div>
      <div className="figures">
        {items.map((it) => <Figure key={it.label} {...it} />)}
      </div>
      {note && <p className="sample">{note}</p>}
    </div>
  );
}

function Figure(it: { value: number; unit?: string; label: string }) {
  const g = useGlass("card", { tint: 0.62 });
  return <div className="figure edge" {...g.host}>{g.layer}<Stat {...it} /></div>;
}

/* ------------------------------------------------------------
   Avant / après : poignée à glisser (souris, doigt, flèches).
   La poignée s'étire quand on la saisit (Liquide).
   ------------------------------------------------------------ */
export function CompareSlider({ before, after, labels = ["Avant", "Après"], caption }: { before: ReactNode; after: ReactNode; labels?: [string, string]; caption?: ReactNode }) {
  const m = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  const g = useGlass("control", { swell: false, live: true });
  const [v, setV] = useState(50);
  const [grab, setGrab] = useState(false);
  const move = useCallback((clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    setV(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)));
  }, []);
  useEffect(() => {
    if (!grab) return;
    const mv = (e: globalThis.PointerEvent) => move(e.clientX);
    const up = () => setGrab(false);
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
    return () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
  }, [grab, move]);
  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === "ArrowLeft") { setV((x) => Math.max(0, x - step)); e.preventDefault(); }
    if (e.key === "ArrowRight") { setV((x) => Math.min(100, x + step)); e.preventDefault(); }
    if (e.key === "Home") setV(0);
    if (e.key === "End") setV(100);
  };
  return (
    <figure className="media">
      <div ref={ref} className="compare" onPointerDown={(e) => { setGrab(true); move(e.clientX); }}>
        <div className="compare-layer">{after}</div>
        <div className="compare-layer compare-before" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }}>{before}</div>
        <CompareLabel side="l">{labels[0]}</CompareLabel>
        <CompareLabel side="r">{labels[1]}</CompareLabel>
        <div className="compare-line" style={{ left: `${v}%` }}>
          <motion.div
            role="slider"
            tabIndex={0}
            aria-label={`${labels[0]} / ${labels[1]}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(v)}
            aria-valuetext={`${Math.round(v)} % ${labels[0].toLowerCase()}`}
            {...g.host}
            className="compare-handle edge"
            onKeyDown={onKey}
            animate={grab && !m.reduce ? { scaleY: 1.25, scaleX: 0.9 } : { scaleY: 1, scaleX: 1 }}
            transition={m.spring}
          >
            {g.layer}
            <span aria-hidden="true">‹ ›</span>
          </motion.div>
        </div>
      </div>
      {caption && <figcaption className="caption">{caption}</figcaption>}
    </figure>
  );
}

function CompareLabel({ side, children }: { side: "l" | "r"; children: ReactNode }) {
  const g = useGlass("control", { swell: false });
  return <span className={`compare-label compare-label-${side}`} {...g.host}>{g.layer}<span className="glass-txt">{children}</span></span>;
}

/** Cadre de média avec légende. */
export function MediaFrame({ children, caption }: { children: ReactNode; caption?: ReactNode }) {
  return (
    <figure className="media">
      <div className="media-frame">{children}</div>
      {caption && <figcaption className="caption">{caption}</figcaption>}
    </figure>
  );
}

/** Verbatim de recherche : toujours sourcé. */
export function Quote({ children, source }: { children: ReactNode; source: ReactNode }) {
  return (
    <figure className="quote">
      <blockquote>« {children} »</blockquote>
      <figcaption className="caption">{source}</figcaption>
    </figure>
  );
}

/** Encart teinté (« À retenir », « Ce que j'ai appris »), barre gauche 3 px. */
export function Insight({ title, children, tone = "accent" }: { title: string; children: ReactNode; tone?: "accent" | "opp" | "risk" }) {
  const g = useGlass("card", { tint: 0.7 });
  return (
    <aside className={`insight insight-${tone}`} {...g.host}>
      {g.layer}
      <h3 className="insight-title">{title}</h3>
      <div className="insight-body">{children}</div>
    </aside>
  );
}

/* ------------------------------------------------------------
   Toast : confirmation discrète, en bas, qui disparaît seule.
   ------------------------------------------------------------ */
export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const t = useRef<number | undefined>(undefined);
  const show = (text: string) => {
    setMsg(text);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setMsg(null), 2200);
  };
  return { msg, show };
}

export function Toast({ msg }: { msg: string | null }) {
  const m = useMotion();
  const g = useGlass("float");
  return (
    <div className="toast-zone" role="status" aria-live="polite">
      <AnimatePresence>
        {msg && (
          <motion.div
            key={msg}
            {...g.host}
            className="toast edge"
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.15 } }}
            transition={m.spring}
          >
            {g.layer}
            {msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Bloc contact : une phrase, l'adresse à copier, des liens. */
export function ContactBlock({ title, email, links, onCopied }: { title: ReactNode; email: string; links: { label: string; href: string }[]; onCopied: (t: string) => void }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      onCopied("Adresse copiée");
    } catch {
      onCopied("Copie impossible : sélectionne l'adresse");
    }
  };
  const g = useGlass("card", { tint: 0.62 });
  return (
    <section className="contact edge" {...g.host}>
      {g.layer}
      <h2 className="contact-title">{title}</h2>
      <div className="contact-row">
        <span className="contact-mail">{email}</span>
        <Button onClick={copy} icon={<CopyIcon />}>Copier l'adresse</Button>
      </div>
      <nav className="contact-links" aria-label="Liens">
        {links.map((l) => <a key={l.label} href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a>)}
      </nav>
    </section>
  );
}

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <rect x="5.5" y="5.5" width="8" height="8" rx="2" /><path d="M10.5 3.5v-.5a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" />
    </svg>
  );
}
