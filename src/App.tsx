import { useEffect, useState, type ReactNode } from "react";
import {
  MotionScope, MOTION, MaterialProvider, useGlass, GlassLevelProvider, type GlassLevel, type TechniqueVariant,
  Button, IconButton, Segmented, Switch, FolderTabs, Card, Panel, PanelSection, Drawer, Tag, Stepper, Stat,
  HeroObject, Hero, SectionHeader, ProjectGrid, CaseHeader, FigureRow, CompareSlider, MediaFrame, Quote, Insight,
  Toast, useToast, ContactBlock,
} from "./components";
import { PROJECTS, WireBefore, WireAfter, WireFlow } from "./samples";
import "./playground.css";

type Theme = "light" | "dark";
type Material = "standard" | "glass" | "chrome" | "technique";
type Backdrop = "riche" | "aplat";
type TabId = "composants" | "pages" | "mouvement" | "fondations";

export type Settings = { tab: TabId; material: Material; theme: Theme; reduce: boolean; glass: GlassLevel; technique: TechniqueVariant; backdrop: Backdrop };
export const DEFAULTS: Settings = { tab: "composants", material: "standard", theme: "light", reduce: false, glass: "equilibre", technique: "relief", backdrop: "riche" };

const MATERIAL_ITEMS: { value: Material; label: string }[] = [
  { value: "standard", label: "Standard" },
  { value: "glass", label: "Verre" },
  { value: "chrome", label: "Chrome" },
  { value: "technique", label: "Technique" },
];
const TECH_ITEMS: { value: TechniqueVariant; label: string }[] = [
  { value: "relief", label: "Relief" },
  { value: "trait", label: "Trait" },
];
const BACKDROP_ITEMS: { value: Backdrop; label: string }[] = [
  { value: "riche", label: "Riche" },
  { value: "aplat", label: "Aplat" },
];
const LEVEL_ITEMS: { value: GlassLevel; label: string }[] = [
  { value: "subtil", label: "Subtil" },
  { value: "equilibre", label: "Équilibré" },
  { value: "affirme", label: "Affirmé" },
  { value: "expressif", label: "Expressif" },
];


export default function App({ initial }: { initial: Settings }) {
  const [s, setS] = useState<Settings>(initial);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((o) => ({ ...o, [k]: v }));

  useEffect(() => {
    const r = document.documentElement;
    r.dataset.theme = s.theme;
    r.dataset.material = s.material;
    r.dataset.technique = s.technique;
    r.dataset.backdrop = s.backdrop;
    (window as any).claude?.hot?.snapshot?.(() => s);
  }, [s]);

  const [settingsOpen, setSettingsOpen] = useState(false);

  const head = <SheetHead s={s} set={set} />;

  const settings = (
    <Panel
      open={settingsOpen}
      onOpenChange={setSettingsOpen}
      trigger={<IconButton label="Réglages" icon={<DotsIcon />} aria-expanded={settingsOpen} />}
    >
      <PanelSection title="Affichage">
        <Switch label="Thème sombre" checked={s.theme === "dark"} onChange={(v) => set("theme", v ? "dark" : "light")} />
        <div className="field">
          <span className="label-ui">Matière</span>
          <Segmented fill label="Matière" items={MATERIAL_ITEMS} value={s.material} onChange={(v) => set("material", v)} />
        </div>
        {s.material === "glass" && (
          <div className="field">
            <span className="label-ui">Intensité du verre</span>
            <Segmented fill label="Intensité du verre" items={LEVEL_ITEMS} value={s.glass} onChange={(v) => set("glass", v)} />
          </div>
        )}
        <div className="field">
          <span className="label-ui">Fond de test</span>
          <Segmented fill label="Fond de test" items={BACKDROP_ITEMS} value={s.backdrop} onChange={(v) => set("backdrop", v)} />
        </div>
        {s.material === "technique" && (
          <div className="field">
            <span className="label-ui">Variante technique</span>
            <Segmented fill label="Variante technique" items={TECH_ITEMS} value={s.technique} onChange={(v) => set("technique", v)} />
          </div>
        )}

      </PanelSection>
      <PanelSection title="Mouvement">
        <Switch label="Réduire les animations" hint="Simule le réglage du système" checked={s.reduce} onChange={(v) => set("reduce", v)} />
      </PanelSection>
    </Panel>
  );

  return (
    <MaterialProvider value={s.material}>
    <MotionScope reduce={s.reduce}>
      <GlassLevelProvider value={s.glass}>
      <FolderTabs<TabId>
        label="Chapitres du design system"
        value={s.tab}
        onChange={(v) => set("tab", v)}
        before={<span className="logo">Portfolio</span>}
        after={settings}
        sheetHead={head}
        tabs={[
          { value: "composants", label: "Composants", content: <Components material={s.material} /> },
          { value: "pages", label: "Pages", content: <Pages material={s.material} /> },
          { value: "mouvement", label: "Mouvement", content: <MotionDoc /> },
          { value: "fondations", label: "Fondations", content: <Foundations theme={s.theme} material={s.material} /> },
        ]}
      />
      </GlassLevelProvider>
    </MotionScope>
    </MaterialProvider>
  );
}


function SheetHead({ s, set }: { s: Settings; set: <K extends keyof Settings>(k: K, v: Settings[K]) => void }) {
  const material = s.material;
  // Verre WebGL seulement une fois le bandeau figé : au repos, il garde le verre CSS
  // pour rester raccordé à l'onglet en dossier (règle de « 08 Liquid glass »).
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const on = () => setStuck(window.scrollY > 64);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const g = useGlass("band", { disabled: !stuck });
  return (
    <div className="sheet-head" {...g.host}>
      {g.layer}
      <div className="head-row">
        <div>
          <p className="label">Portfolio · base de composants v0.8</p>
          <h1 className="h-display">Design system</h1>
          <p className="lead">Une géométrie, quatre matières, un mouvement liquide. Choisis une matière, puis règle son intensité ou sa variante.</p>
        </div>
        <div className="toolbar">
          <div className="tool">
            <span className="label">Matière</span>
            <Segmented label="Matière" items={MATERIAL_ITEMS} value={material} onChange={(v) => set("material", v)} />
          </div>
          {material === "glass" && (
            <div className="tool">
              <span className="label">Intensité</span>
              <Segmented label="Intensité du verre" items={LEVEL_ITEMS} value={s.glass} onChange={(v) => set("glass", v)} />
            </div>
          )}
          {material === "glass" && (
            <div className="tool">
              <span className="label">Fond</span>
              <Segmented label="Fond de test" items={BACKDROP_ITEMS} value={s.backdrop} onChange={(v) => set("backdrop", v)} />
            </div>
          )}
          {material === "technique" && (
            <div className="tool">
              <span className="label">Variante</span>
              <Segmented label="Variante technique" items={TECH_ITEMS} value={s.technique} onChange={(v) => set("technique", v)} />
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ */

function Spec({ title, note, children, wide = false }: { title: string; note: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <section className={`spec ${wide ? "spec-wide" : ""}`}>
      <h2 className="spec-title">{title}</h2>
      <div className="spec-stage">{children}</div>
      <p className="spec-note">{note}</p>
    </section>
  );
}

const NOTES = {
  btn: "Reflet qui suit le pointeur, remontée de 2 px, appui à 95 %.",
  seg: "L'indicateur s'étire en arrivant puis reprend sa forme.",
  sw: "Le pouce s'allonge comme une goutte quand on appuie.",
  card: "Inclinaison vers le pointeur, reflet qui suit.",
  pop: "Le panneau grandit depuis son bouton, avec un ressort souple.",
  step: "Le halo rebondit légèrement en arrivant, le trait se remplit.",
  stat: "Compte jusqu'à sa valeur en 900 ms.",
};

function Components({ material }: { material: Material }) {
  const n = NOTES;
  const [view, setView] = useState<"liste" | "grille" | "carte">("grille");
  const [zoom, setZoom] = useState<"moins" | "plus">("moins");
  const [sw1, setSw1] = useState(true);
  const [sw2, setSw2] = useState(false);
  const [step, setStep] = useState(1);
  const [menu, setMenu] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [replay, setReplay] = useState(0);

  return (
    <div className="grid">
      {material === "glass" && <GlassCompare />}
      {material === "chrome" && <ChromeCompare />}
      <Spec title="Boutons" note={n.btn}>
        <Button icon={<PlayIcon />}>Présenter</Button>
        <Button variant="secondary">Secondaire</Button>
        <Button variant="ghost">Fantôme</Button>
        <Button size="sm">Voir</Button>
        <Button variant="secondary" disabled>Désactivé</Button>
      </Spec>

      <Spec title="Bascule segmentée" note={n.seg}>
        <div className="stack">
          <Segmented label="Affichage" value={view} onChange={setView}
            items={[{ value: "liste", label: "Liste" }, { value: "grille", label: "Grille" }, { value: "carte", label: "Carte" }]} />
          <div className="row">
            <Segmented label="Zoom" value={zoom} onChange={setZoom}
              items={[{ value: "moins", icon: <MinusIcon />, ariaLabel: "Dézoomer" }, { value: "plus", icon: <PlusIcon />, ariaLabel: "Zoomer" }]} />
            <span className="inert">100 %</span>
          </div>
        </div>
      </Spec>

      <Spec title="Interrupteur" note={n.sw}>
        <div className="stack stack-w">
          <Switch label="Mode présentation" hint="Masque les outils d'édition" checked={sw1} onChange={setSw1} />
          <Switch label="Afficher les flux" checked={sw2} onChange={setSw2} />
        </div>
      </Spec>

      <Spec title="Cartes" note={n.card} wide>
        <div className="cards">
          <Card interactive onClick={() => setDrawer(true)}>
            <div className="card-top"><Tag tone="accent">Étude de cas</Tag><span className="caption">2026</span></div>
            <h3 className="card-title">Refonte d'un parcours</h3>
            <p className="card-text">Montrer en une carte ce qui change pour l'utilisateur, avant et après.</p>
          </Card>
          <Card interactive tone="opp" onClick={() => setDrawer(true)}>
            <div className="card-top"><Tag tone="opp" icon="↗">Levier</Tag></div>
            <h3 className="card-title">Sur quoi agir</h3>
            <p className="card-text">Une carte teintée pour un message positif, toujours doublé d'un libellé.</p>
          </Card>
          <Card>
            <div className="card-top"><Tag>Statique</Tag></div>
            <h3 className="card-title">Carte de contenu</h3>
            <p className="card-text">Sans interaction, elle ne bouge pas. Le mouvement est réservé à ce qu'on peut toucher.</p>
          </Card>
        </div>
        <p className="sample">Contenus d'exemple.</p>
      </Spec>

      <Spec title="Chiffre clé" note={n.stat}>
        <div className="stack">
          <Stat value={38} unit="%" label="chiffre clé d'exemple" replayKey={replay} />
          <Button size="sm" variant="secondary" onClick={() => setReplay((r) => r + 1)}>Rejouer</Button>
        </div>
      </Spec>

      <Spec title="Stepper" note={n.step} wide>
        <Stepper label="Étapes du projet" steps={["Comprendre", "Explorer", "Concevoir", "Livrer"]} current={step} onChange={setStep} />
      </Spec>

      <Spec title="Panneau et fiche" note={n.pop}>
        <div className="row">
          <Panel open={menu} onOpenChange={setMenu} width={240}
            trigger={<Button variant="secondary" aria-expanded={menu}>Ouvrir un menu</Button>}>
            <PanelSection title="Partager">
              <Button variant="ghost" className="menu-item" onClick={() => setMenu(false)}>Copier le lien</Button>
              <Button variant="ghost" className="menu-item" onClick={() => setMenu(false)}>Exporter en PDF</Button>
            </PanelSection>
          </Panel>
          <Button onClick={() => setDrawer(true)}>Ouvrir une fiche</Button>
        </div>
      </Spec>

      <Spec title="Étiquettes" note="Statiques. La couleur dit quelque chose, et toujours avec un libellé.">
        <Tag>Neutre</Tag>
        <Tag tone="accent">Accent</Tag>
        <Tag tone="opp" icon="↗">Opportunité</Tag>
        <Tag tone="risk" icon="!">Risque</Tag>
      </Spec>

      <Spec title="Onglets en dossier" note="En haut de page : l'onglet actif est une seule forme qui glisse et se raccorde à la feuille." >
        <p className="pointer">↑ Chapitres de cette page</p>
      </Spec>

      <Drawer open={drawer} onOpenChange={setDrawer} title="Refonte d'un parcours" subtitle="Étude de cas · contenu d'exemple">
        <div className="row"><Tag tone="accent">Recherche</Tag><Tag>Cartographie</Tag><Tag>Prototype</Tag></div>
        <Stat value={5} label="parcours redessinés" />
        <p>Une fiche latérale s'ouvre par-dessus la page sans la quitter. Elle garde son propre défilement, et Échap la ferme.</p>
        <Button variant="secondary" onClick={() => setDrawer(false)}>Fermer</Button>
      </Drawer>
    </div>
  );
}

function Pages({ material }: { material: Material }) {
  const toast = useToast();
  const goCase = () => document.getElementById("case")?.scrollIntoView({ behavior: "smooth", block: "start" });
  return (
    <div className="pages">
      <p className="sample sample-top">Textes, projets et chiffres d'exemple, à remplacer.</p>
      <Hero
        eyebrow={<><Tag tone="accent">Product designer</Tag><span>Paris · conseil</span></>}
        title="Des produits calmes, précis, et qui racontent une histoire."
        intro="Je conçois des interfaces utiles d'abord, mémorables ensuite : de la recherche au prototype, jusqu'au design system."
        actions={<><Button onClick={() => document.getElementById("work")?.scrollIntoView({ behavior: "smooth" })}>Voir les projets</Button><Button variant="secondary" onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}>Me contacter</Button></>}
        object={<HeroObject material={material} />}
      />

      <div id="work">
        <SectionHeader title="Projets choisis" intro="Filtre par type : les cartes se réorganisent en glissant." />
        <ProjectGrid projects={PROJECTS} filters={["Produit", "Recherche", "Design system"]} onOpen={goCase} />
      </div>

      <div id="case" className="case">
        <SectionHeader title="Gabarit d'étude de cas" intro="Tous les blocs d'une étude de cas, dans l'ordre du récit." />
        <CaseHeader
          kicker={<><Tag>Produit</Tag><Tag>Recherche</Tag></>}
          title="Simplifier un parcours de réservation"
          summary="Le problème en une phrase, ce que j'ai fait, et ce qui a changé. Le reste de la page déroule le récit."
          meta={[{ label: "Rôle", value: "Lead product designer" }, { label: "Durée", value: "8 semaines" }, { label: "Équipe", value: "3 personnes" }, { label: "Livrables", value: "Cartographie, prototype" }]}
        />
        <div className="case-grid">
          <FigureRow note="Chiffres d'exemple." items={[{ value: 12, label: "entretiens menés" }, { value: 5, label: "écrans redessinés" }, { value: 3, label: "pistes retenues" }]} />
          <CompareSlider before={<WireBefore />} after={<WireAfter />} caption="Glisse la poignée, ou utilise les flèches du clavier. Écrans d'exemple." />
          <div className="case-two">
            <Quote source="Verbatim d'exemple · entretien n° 4">Je ne sais jamais par où commencer, tout est au même niveau.</Quote>
            <Insight title="Ce que j'en ai retenu">Une seule phrase qui dit l'apprentissage, et ce qu'il a changé dans la conception.</Insight>
          </div>
          <MediaFrame caption="Le parcours cible en quatre écrans. Visuel d'exemple.">
            <WireFlow />
          </MediaFrame>
        </div>
      </div>

      <div id="contact">
        <ContactBlock
          title="Un projet, une question ? Écris-moi."
          email="adresse@exemple.fr"
          links={[{ label: "LinkedIn", href: "https://www.linkedin.com" }, { label: "Read.cv", href: "https://read.cv" }]}
          onCopied={toast.show}
        />
      </div>
      <Toast msg={toast.msg} />
    </div>
  );
}

/* Comparateurs : les mêmes contrôles, côte à côte, à chaque niveau. */
function CompareColumn({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <div className="cmp-col">
      <div className="cmp-head"><span className="cmp-title">{title}</span><span className="caption">{note}</span></div>
      <div className="cmp-stage">{children}</div>
    </div>
  );
}
function DemoControls({ icons = false }: { icons?: boolean }) {
  const [v, setV] = useState<"a" | "b" | "c">("b");
  const [t, setT] = useState<"back" | "add" | "home">("add");
  const [on, setOn] = useState(true);
  return (
    <>
      <div className="row"><Button icon={<PlayIcon />}>Explorer</Button><Button variant="secondary">Annuler</Button></div>
      {icons ? (
        <Segmented label="Barre d'outils" value={t} onChange={setT}
          items={[{ value: "back", icon: <BackIcon />, ariaLabel: "Retour" }, { value: "add", icon: <PlusIcon />, ariaLabel: "Ajouter" }, { value: "home", icon: <RingIcon />, ariaLabel: "Accueil" }]} />
      ) : (
        <Segmented label="Vue" value={v} onChange={setV} items={[{ value: "a", label: "Liste" }, { value: "b", label: "Grille" }, { value: "c", label: "Carte" }]} />
      )}
      <div className="cmp-switch"><Switch label="Option" checked={on} onChange={setOn} /></div>
    </>
  );
}
function GlassCompare() {
  return (
    <section className="spec spec-full">
      <h2 className="spec-title">Verre · comparer les intensités</h2>
      <div className="cmp cmp-4">
        <GlassLevelProvider value="subtil"><CompareColumn title="Subtil" note="Bord fin, verre clair, peu de couleur."><DemoControls /></CompareColumn></GlassLevelProvider>
        <GlassLevelProvider value="equilibre"><CompareColumn title="Équilibré" note="Contour et ombre de Subtil, fond givré d'Affirmé, interrupteur d'Expressif. Par défaut."><DemoControls /></CompareColumn></GlassLevelProvider>
        <GlassLevelProvider value="affirme"><CompareColumn title="Affirmé" note="Biseau épais, liseré lumineux, ombre douce."><DemoControls /></CompareColumn></GlassLevelProvider>
        <GlassLevelProvider value="expressif"><CompareColumn title="Expressif" note="Lentille épaisse, bords irisés, halo. Moments héros."><DemoControls /></CompareColumn></GlassLevelProvider>
      </div>
      <p className="spec-note">Lisibilité tenue à tous les niveaux : voile minimal sous le texte, cartes et panneaux plafonnés à « Affirmé ». Passe le fond en « Aplat » pour tester sur une couleur unie, retour à « Subtil » si le système demande plus de contraste, et pas de verre WebGL si le système demande moins de transparence.</p>
    </section>
  );
}
function ChromeCompare() {
  return (
    <section className="spec spec-full">
      <h2 className="spec-title">Chrome satiné</h2>
      <div className="cmp cmp-1"><CompareColumn title="Satiné" note="Métal brossé, double biseau, texte et icônes gravés. Bouton secondaire en métal clair."><DemoControls icons /></CompareColumn></div>
      <p className="spec-note">Survole le bouton : un reflet balaie le métal. Dans la barre d'icônes, l'icône choisie est enfoncée dans le métal ; l'interrupteur est un creux où roule la bille.</p>
    </section>
  );
}

function MotionDoc() {
  const [v, setV] = useState<"a" | "b" | "c">("a");
  const [on, setOn] = useState(false);
  return (
    <div className="motion-doc">
      <div className="motion-intro">
        <div>
          <h2 className="persona-name">Liquide</h2>
          <p className="persona-pitch">Des ressorts souples, une matière qui s'étire et capte la lumière.</p>
          <p className="caption">Références : Apple Liquid Glass, Arc, Opal</p>
          <ul className="rules">
            <li>Tout ce qu'on peut toucher répond : survol, appui, arrivée.</li>
            <li>Ce qui ne se touche pas ne bouge pas.</li>
            <li>Un dépassement léger, jamais un rebond qui se voit.</li>
            <li>Réduire les animations coupe tout et montre l'état final.</li>
          </ul>
        </div>
        <div className="persona persona-demo">
          <div className="row"><Button>Présenter</Button><Button variant="secondary">Annuler</Button></div>
          <Segmented label="Exemple" value={v} onChange={setV}
            items={[{ value: "a", label: "Initial" }, { value: "b", label: "Cible" }, { value: "c", label: "Écart" }]} />
          <Switch label="Notifications" checked={on} onChange={setOn} />
          <Card interactive>
            <h4 className="card-title">Carte</h4>
            <p className="card-text">Survole, appuie.</p>
          </Card>
        </div>
      </div>
      <h2 className="h-section">Jetons de mouvement</h2>
      <div className="scroll">
        <table className="tokens">
          <thead><tr><th>Jeton</th><th>Valeur</th><th>Usage</th></tr></thead>
          <tbody>
            <tr><td>--d-fast</td><td>220 ms</td><td>Survol, couleur, ombre</td></tr>
            <tr><td>--d-mid</td><td>380 ms</td><td>Panneau, fondu</td></tr>
            <tr><td>--d-slow</td><td>520 ms</td><td>Apparitions</td></tr>
            <tr><td>--ease</td><td>cubic-bezier(.2, .9, .25, 1.2)</td><td>Transitions CSS</td></tr>
            <tr><td>spring</td><td>raideur {fmt(MOTION.spring).r}, amorti {fmt(MOTION.spring).d}</td><td>Indicateurs, pouces, halo</td></tr>
            <tr><td>panel</td><td>raideur {fmt(MOTION.panel).r}, amorti {fmt(MOTION.panel).d}</td><td>Panneaux, fiches, changement de vue</td></tr>
            <tr><td>press</td><td>échelle 95 %</td><td>Appui</td></tr>
            <tr><td>hoverLift</td><td>{MOTION.hoverLift} px</td><td>Survol des boutons et cartes</td></tr>
            <tr><td>stretch</td><td>116 % × 88 %</td><td>Indicateur qui arrive</td></tr>
            <tr><td>tilt</td><td>{MOTION.tilt}°</td><td>Carte vers le pointeur</td></tr>
            <tr><td>count</td><td>{MOTION.count * 1000} ms</td><td>Chiffre clé</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function fmt(t: any) {
  return { r: t.stiffness, d: t.damping };
}

const COLOR_TOKENS = [
  ["--bg", "Fond de page"], ["--sheet", "Feuille"], ["--sheet2", "Feuille 2"], ["--rim", "Contour de feuille"],
  ["--ink", "Texte principal"], ["--ink2", "Texte secondaire"], ["--acc", "Accent"], ["--pri", "Bouton principal"],
  ["--opp", "Opportunité"], ["--risk", "Risque"], ["--brand", "Teinte de marque"], ["--aur-bg", "Fond aurore"],
];
const TYPE = [
  ["Titre display", "h-display", "Newsreader 400, 36 à 56 px, à valider"],
  ["Titre de page", "t-page", "Inter 600, 30 px, −0,02 em"],
  ["Titre de section", "h-section", "Inter 600, 22 px"],
  ["Énoncé de carte", "t-statement", "Inter 600, 18 px"],
  ["Corps", "t-body", "Inter 400, 15 / 1,45"],
  ["Interface", "t-ui", "Inter 500, 13 px"],
  ["Légende", "caption", "Inter 400, 12 px"],
];

function Foundations({ theme, material }: { theme: Theme; material: Material }) {
  const [vals, setVals] = useState<Record<string, string>>({});
  useEffect(() => {
    const cs = getComputedStyle(document.documentElement);
    setVals(Object.fromEntries(COLOR_TOKENS.map(([k]) => [k, cs.getPropertyValue(k).trim()])));
  }, [theme, material]);
  return (
    <div className="found">
      <section>
        <h2 className="h-section">Couleurs · palette Sable</h2>
        <p className="lead">Neutres chauds, un accent encre, un rouge et un vert accordés. L'accent couvre moins de 10 % de l'écran.</p>
        <div className="swatches">
          {COLOR_TOKENS.map(([k, name]) => (
            <div key={k} className="swatch">
              <span className="chip" style={{ background: `var(${k})` }} />
              <span className="sw-name">{name}</span>
              <code>{k} · {vals[k] ?? ""}</code>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2 className="h-section">Typographie</h2>
        <div className="type-list">
          {TYPE.map(([n, c, d]) => (
            <div key={n} className="type-row">
              <span className={c}>{n}</span>
              <span className="caption">{d}</span>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2 className="h-section">Matières</h2>
        <div className="scroll">
          <table className="tokens">
            <thead><tr><th>Matière</th><th>Ce qui change</th><th>Où</th></tr></thead>
            <tbody>
              <tr><td>Standard</td><td>Aplats, liseré 1 px, reflet interne</td><td>Partout, par défaut</td></tr>
              <tr><td>Verre</td><td>Réfraction WebGL en trois intensités (subtil, affirmé, expressif), givre au centre, bord net, voile minimal sous le texte, fond aurore</td><td>Contrôles, cartes, panneaux, bandeau figé. Texte long plafonné à « affirmé »</td></tr>
              <tr><td>Technique</td><td>Fond minéral, mono en capitales pour libellés et chiffres, orange de signal en aplat. Relief : surfaces en relief doux, creux pour pistes et appui. Trait : traits fins à l'encre, repères de coupe, états inversés, ombre portée dure</td><td>Toute l'interface ; même géométrie que les autres matières</td></tr>
              <tr><td>Chrome</td><td>Finition satinée : métal brossé, bandes qui glissent avec le pointeur, double biseau, reflet qui balaie, texte et icônes gravés, curseur chrome</td><td>Ce qu'on touche (bouton principal, pouces, halo) et l'objet héros. Feuilles et cartes restent en Standard</td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <section>
        <h2 className="h-section">Formes et hauteurs</h2>
        <div className="radii">
          {[["9", "Bouton dans une piste"], ["12", "Contrôle, carte"], ["16", "Panneau, onglet"], ["24", "Feuille"]].map(([r, d]) => (
            <div key={r} className="radius">
              <span className="radius-box" style={{ borderRadius: `${r}px` }} />
              <strong>{r} px</strong>
              <span className="caption">{d}</span>
            </div>
          ))}
          {[["38", "Contrôle"], ["32", "Bouton de piste"], ["28", "Petit bouton"]].map(([h, d]) => (
            <div key={h} className="radius">
              <span className="height-bar" style={{ height: `${h}px` }} />
              <strong>{h} px</strong>
              <span className="caption">{d}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------- Icônes ---------- */
const I = (d: string) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
function PlayIcon() { return I("M5 3.5v9l7-4.5z"); }
function MinusIcon() { return I("M3.5 8h9"); }
function PlusIcon() { return I("M8 3.5v9M3.5 8h9"); }
function BackIcon() { return I("M10 3.5L5.5 8l4.5 4.5"); }
function RingIcon() { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="8" cy="8" r="4.5" /></svg>; }
function DotsIcon() {
  return <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><circle cx="4.5" cy="10" r="1.7" /><circle cx="10" cy="10" r="1.7" /><circle cx="15.5" cy="10" r="1.7" /></svg>;
}
