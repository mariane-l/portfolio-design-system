import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  MotionScope, MOTION, MaterialProvider, type TechniqueVariant,
  Button, IconButton, Segmented, Switch, FolderTabs, SheetHead, Card, Panel, PanelSection, Drawer, Tag, Stepper, Stat,
  HeroObject, Hero, SectionHeader, ProjectGrid, ProjectCard, CaseHeader, FigureRow, CompareSlider, MediaFrame, Insight,
  Toast, useToast, ContactBlock,
  SiteHeader, CommandPalette, CommandTrigger, useCommandK, type Command, ReadingProgress, Toc, Accordion, Breadcrumb, NextProject,
  Gallery, ImpactStat, DeviceMockup, Testimonial,
  Tooltip, LinkPreview, MagneticButton, CustomCursor, ThemeToggle, BackToTop, PageTransition, usePageTurn,
} from "./components";
import { PROJECTS, WireBefore, WireAfter, WireFlow, PhoneScreen } from "./samples";
import "./playground.css";

type Theme = "light" | "dark";
type Material = "standard" | "glass" | "chrome" | "technique";
type Backdrop = "riche" | "aplat";
type TabId = "composants" | "pages" | "fondations";

export type Settings = { tab: TabId; material: Material; theme: Theme; reduce: boolean; technique: TechniqueVariant; backdrop: Backdrop };
export const DEFAULTS: Settings = { tab: "composants", material: "standard", theme: "light", reduce: false, technique: "relief", backdrop: "riche" };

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
  const [cmdk, setCmdk] = useState(false);
  useCommandK(setCmdk);
  const go = (tab: TabId, id?: string) => {
    set("tab", tab);
    window.setTimeout(() => (id ? document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }) : window.scrollTo({ top: 0, behavior: "smooth" })), 380);
  };
  const commands: Command[] = [
    { id: "c1", group: "Pages", label: "Composants", onSelect: () => go("composants") },
    { id: "c2", group: "Pages", label: "Navigation et structure", keywords: "en-tête menu", onSelect: () => go("composants", "sec-nav") },
    { id: "c3", group: "Pages", label: "Pages du portfolio", onSelect: () => go("pages") },
    { id: "c4", group: "Pages", label: "Mouvement", onSelect: () => go("fondations", "sec-motion") },
    { id: "c5", group: "Pages", label: "Fondations", onSelect: () => go("fondations") },
    { id: "p1", group: "Projets d'exemple", label: "Simplifier un parcours de réservation", hint: "Étude de cas", keywords: "mobilité réservation", onSelect: () => go("pages", "case") },
    { id: "p2", group: "Projets d'exemple", label: "Projets choisis", hint: "Grille", onSelect: () => go("pages", "work") },
    { id: "a1", group: "Actions", label: s.theme === "dark" ? "Passer en thème clair" : "Passer en thème sombre", keywords: "theme mode nuit", onSelect: () => set("theme", s.theme === "dark" ? "light" : "dark") },
    ...MATERIAL_ITEMS.map((mi) => ({ id: `m-${mi.value}`, group: "Actions", label: `Matière : ${mi.label}`, keywords: "matiere material", onSelect: () => set("material", mi.value) })),
  ];

  const head = <PlaygroundHead s={s} set={set} />;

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
      <Chapters s={s} set={set} head={head} settings={settings} commands={commands} cmdk={cmdk} setCmdk={setCmdk} />
    </MotionScope>
    </MaterialProvider>
  );
}

/* Les chapitres vivent sous MaterialProvider : en verre, changer de chapitre lance la vague. */
function Chapters({ s, set, head, settings, commands, cmdk, setCmdk }: {
  s: Settings; set: <K extends keyof Settings>(k: K, v: Settings[K]) => void; head: ReactNode; settings: ReactNode;
  commands: Command[]; cmdk: boolean; setCmdk: (v: boolean) => void;
}) {
  const turn = usePageTurn();
  return (
    <>
      <FolderTabs<TabId>
        label="Chapitres du design system"
        value={s.tab}
        onChange={(v) => turn(() => set("tab", v), document.activeElement)}
        before={<span className="logo">Portfolio</span>}
        after={settings}
        sheetHead={head}
        tabs={[
          { value: "composants", label: "Composants", content: <Components material={s.material} theme={s.theme} onTheme={(t) => set("theme", t)} onPalette={() => setCmdk(true)} /> },
          { value: "pages", label: "Pages", content: <Pages material={s.material} /> },
          { value: "fondations", label: "Fondations", content: <Foundations theme={s.theme} material={s.material} /> },
        ]}
      />
      <CommandPalette open={cmdk} onOpenChange={setCmdk} commands={commands} />
      <BackToTop />
    </>
  );
}


function PlaygroundHead({ s, set }: { s: Settings; set: <K extends keyof Settings>(k: K, v: Settings[K]) => void }) {
  const material = s.material;
  return (
    <SheetHead
      kicker="Portfolio · base de composants v0.12"
      title="Design system"
      lead="Une géométrie, quatre matières, un mouvement liquide. Choisis une matière ; le verre s'adapte au thème."
      actions={<>
        <div className="tool">
          <span className="label">Matière</span>
          <Segmented label="Matière" items={MATERIAL_ITEMS} value={material} onChange={(v) => set("material", v)} />
        </div>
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
      </>}
    />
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

function Section({ id, title, intro }: { id: string; title: string; intro: string }) {
  return (
    <header className="grid-sec" id={id}>
      <h2 className="grid-h">{title}</h2>
      <p className="grid-intro">{intro}</p>
    </header>
  );
}

function Components({ material, theme, onTheme, onPalette }: { material: Material; theme: Theme; onTheme: (t: Theme) => void; onPalette: () => void }) {
  const n = NOTES;
  const toast = useToast();
  const [view, setView] = useState<"liste" | "grille" | "carte">("grille");
  const [zoom, setZoom] = useState<"moins" | "plus">("moins");
  const [sw1, setSw1] = useState(true);
  const [sw2, setSw2] = useState(false);
  const [step, setStep] = useState(1);
  const [menu, setMenu] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [replay, setReplay] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const links = [
    { label: "Projets", href: "#sec-nav", active: true },
    { label: "À propos", href: "#sec-nav" },
    { label: "Notes", href: "#sec-nav" },
    { label: "Contact", href: "#sec-nav" },
  ];

  return (
    <div className="grid">
      {material === "glass" && <GlassCompare />}
      {material === "chrome" && <ChromeCompare />}

      <Section id="sec-actions" title="Actions et choix" intro="Ce qu'on touche : agir, choisir, avancer." />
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
      <Spec title="Stepper" note={n.step} wide>
        <Stepper label="Étapes du projet" steps={["Comprendre", "Explorer", "Concevoir", "Livrer"]} current={step} onChange={setStep} />
      </Spec>
      <Spec title="Bouton magnétique" note="Attiré par le pointeur dans un rayon, revient en ressort. Inactif au doigt.">
        <MagneticButton icon={<MailIcon />}>Me contacter</MagneticButton>
      </Spec>

      <Section id="sec-contenus" title="Contenus" intro="Grouper, chiffrer, qualifier, déplier." />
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
      <Spec title="Chiffre d'impact" note="Préfixe, unité, avant → après. La source est obligatoire.">
        <div className="spec-fill"><ImpactStat prefix="+" value={32} unit="%" label="de réservations terminées" from="de 41 % à 54 %" source="Chiffre d'exemple." /></div>
      </Spec>
      <Spec title="Étiquettes" note="Statiques. La couleur dit quelque chose, et toujours avec un libellé.">
        <Tag>Neutre</Tag>
        <Tag tone="accent">Accent</Tag>
        <Tag tone="opp" icon="↗">Opportunité</Tag>
        <Tag tone="risk" icon="!">Risque</Tag>
      </Spec>
      <Spec title="Encart" note="« À retenir », « Ce que j'ai appris » : une phrase, une barre de couleur.">
        <div className="spec-fill"><Insight title="Ce que j'en ai retenu">Une seule phrase qui dit l'apprentissage. Texte d'exemple.</Insight></div>
      </Spec>
      <Spec title="Accordéon" note="FAQ, méthode, détails : une question par ligne, le + pivote en ×." wide>
        <div className="spec-fill">
          <Accordion items={[
            { value: "q1", title: "Sur quels types de projets interviens-tu ?", content: "Texte d'exemple : produits numériques, de la recherche au design system." },
            { value: "q2", title: "Comment se passe une mission ?", content: "Texte d'exemple : cadrage, recherche, conception, tests, passation." },
            { value: "q3", title: "Peux-tu travailler avec une équipe existante ?", content: "Texte d'exemple : oui, en binôme avec le produit et le développement." },
          ]} />
        </div>
      </Spec>
      <Spec title="Témoignage" note="Toujours sourcé ; marqué « exemple » tant qu'il n'est pas réel.">
        <div className="spec-fill"><Testimonial sample quote="Un parcours qu'on peut expliquer en une phrase." name="Prénom Nom" role="Client d'exemple" /></div>
      </Spec>

      <Section id="sec-nav" title="Navigation et structure" intro="Se repérer, aller ailleurs, chercher." />
      <Spec wide title="En-tête de site" note="Une pastille flottante : marque, liens centrés, recherche et thème. Fais défiler le cadre : elle se cache en descendant, revient en remontant. Sur petit écran, un menu plein écran.">
        <div className="nav-frame" ref={scroller}>
          <SiteHeader fixed={false} scrollRef={scroller} brand="Mariane" links={links}
            actions={<><CommandTrigger compact onClick={onPalette} /><ThemeToggle theme={theme} onChange={onTheme} /></>} />
          <div className="nav-filler">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="nav-block">{i === 0 ? "Contenu d'exemple : fais défiler" : ""}</div>)}
          </div>
        </div>
      </Spec>
      <Spec title="Palette de commandes" note="⌘ K ou Ctrl K, partout dans cette page : projets, chapitres, actions. Flèches et Entrée.">
        <CommandTrigger onClick={onPalette} />
      </Spec>
      <Spec title="Onglets en dossier" note="En haut de page : l'onglet actif est une seule forme qui glisse et se raccorde à la feuille.">
        <p className="pointer">↑ Chapitres de cette page</p>
      </Spec>
      <Spec title="Fil d'Ariane" note="Où je suis, d'où je viens. Le dernier élément n'est pas un lien.">
        <Breadcrumb items={[{ label: "Accueil", href: "#sec-nav" }, { label: "Projets", href: "#sec-nav" }, { label: "Parcours de réservation" }]} />
      </Spec>
      <Spec title="Sommaire et progression" note="Le sommaire suit la section lue ; un trait en haut d'écran suit la lecture (voir l'étude de cas, onglet Pages).">
        <Toc items={[{ id: "sec-actions", label: "Actions et choix" }, { id: "sec-contenus", label: "Contenus" }, { id: "sec-nav", label: "Navigation" }, { id: "sec-medias", label: "Médias" }]} />
      </Spec>
      <Spec wide title="Projet suivant" note="En fin d'étude de cas. En verre, le texte est une plaque posée sur la couverture.">
        <div className="spec-fill"><NextProject href="#sec-nav" title="Cartographie de services" meta="Secteur public · exemple" cover={PROJECTS[1].cover} /></div>
      </Spec>

      <Section id="sec-surfaces" title="Superpositions" intro="Ce qui s'ouvre par-dessus la page, puis se referme." />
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
      <Spec title="Infobulle" note="Après 400 ms au survol, tout de suite au clavier. Un mot, jamais une phrase cachée.">
        <Tooltip content="Copier le lien"><IconButton label="Copier le lien" icon={<LinkIcon />} /></Tooltip>
        <Tooltip content="Temps de lecture estimé"><span className="tip-term" tabIndex={0}>6 min</span></Tooltip>
      </Spec>
      <Spec title="Lien avec aperçu" note="Le lien reste un lien ; la carte montre où il mène.">
        <p className="lp-demo">Voir aussi le <LinkPreview href="https://exemple.fr/cartographie" title="Cartographie de services" description="Étude de cas d'exemple." image={PROJECTS[1].cover}>projet de cartographie</LinkPreview>.</p>
      </Spec>
      <Spec title="Notification" note="Une confirmation discrète, en bas, qui disparaît seule.">
        <Button variant="secondary" onClick={() => toast.show("Lien copié")}>Afficher une notification</Button>
      </Spec>

      <Section id="sec-medias" title="Médias" intro="Montrer le travail : projets, écrans, avant / après." />
      <Spec wide title="Carte projet" note="Filtrable en grille ; la couverture s'agrandit doucement au survol.">
        <div className="spec-fill"><div className="pgrid pgrid-demo">{PROJECTS.slice(0, 2).map((p) => <ProjectCard key={p.id} p={p} />)}</div></div>
      </Spec>
      <Spec title="Galerie" note="La vignette s'agrandit jusqu'à la visionneuse. Flèches ← → et Échap.">
        <div className="spec-fill"><Gallery columns={2} items={[
          { id: "cg1", content: PROJECTS[0].cover, alt: "Écrans mobiles", caption: "Exploration. Exemple." },
          { id: "cg2", content: PROJECTS[1].cover, alt: "Cartographie", caption: "Cartographie. Exemple." },
        ]} /></div>
      </Spec>
      <Spec wide title="Avant / après" note="Glisse la poignée, ou utilise les flèches du clavier.">
        <div className="spec-fill"><CompareSlider before={<WireBefore />} after={<WireAfter />} caption="Écrans d'exemple." /></div>
      </Spec>
      <Spec title="Appareils" note="Téléphone ou navigateur autour d'une capture.">
        <div className="spec-fill devices devices-mini">
          <DeviceMockup device="phone" label="Écran mobile d'exemple"><PhoneScreen /></DeviceMockup>
        </div>
      </Spec>
      <Spec wide title="Navigateur et cadre de média" note="Une capture web dans sa fenêtre ; un visuel seul dans un cadre légendé.">
        <div className="spec-fill media-pair">
          <DeviceMockup device="browser" url="exemple.fr/reserver" label="Écran web d'exemple"><WireAfter /></DeviceMockup>
          <MediaFrame caption="Visuel d'exemple."><WireFlow /></MediaFrame>
        </div>
      </Spec>
      <Spec wide title="Bloc contact" note="Une phrase, l'adresse à copier, des liens.">
        <div className="spec-fill"><ContactBlock title="Un projet, une question ? Écris-moi." email="adresse@exemple.fr" links={[{ label: "LinkedIn", href: "https://www.linkedin.com" }]} onCopied={toast.show} /></div>
      </Spec>

      <MicroSpecs theme={theme} onTheme={onTheme} />

      <Drawer open={drawer} onOpenChange={setDrawer} title="Refonte d'un parcours" subtitle="Étude de cas · contenu d'exemple">
        <div className="row"><Tag tone="accent">Recherche</Tag><Tag>Cartographie</Tag><Tag>Prototype</Tag></div>
        <Stat value={5} label="parcours redessinés" />
        <p>Une fiche latérale s'ouvre par-dessus la page sans la quitter. Elle garde son propre défilement, et Échap la ferme.</p>
        <Button variant="secondary" onClick={() => setDrawer(false)}>Fermer</Button>
      </Drawer>
      <Toast msg={toast.msg} />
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

      <CaseStudy />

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

const CASE_TOC = [
  { id: "cs-contexte", label: "Contexte" },
  { id: "cs-recherche", label: "Recherche" },
  { id: "cs-conception", label: "Conception" },
  { id: "cs-resultats", label: "Résultats" },
];

function CaseStudy() {
  const ref = useRef<HTMLDivElement>(null);
  const [inCase, setInCase] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInCase(e.isIntersecting), { threshold: 0 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div id="case" className="case" ref={ref}>
      {inCase && <ReadingProgress target={ref} label="Progression dans l'étude de cas" />}
      <SectionHeader title="Gabarit d'étude de cas" intro="Tous les blocs d'une étude de cas, dans l'ordre du récit. Le trait en haut de l'écran suit la lecture." />
      <Breadcrumb items={[{ label: "Accueil", href: "#top" }, { label: "Projets", href: "#work" }, { label: "Parcours de réservation" }]} />
      <div className="case-layout">
        <Toc items={CASE_TOC} />
        <div className="case-grid">
          <section id="cs-contexte" className="case-sec">
            <CaseHeader
              kicker={<><Tag>Produit</Tag><Tag>Recherche</Tag></>}
              title="Simplifier un parcours de réservation"
              summary="Le problème en une phrase, ce que j'ai fait, et ce qui a changé. Le reste de la page déroule le récit."
              meta={[{ label: "Rôle", value: "Lead product designer" }, { label: "Durée", value: "8 semaines" }, { label: "Équipe", value: "3 personnes" }, { label: "Livrables", value: "Cartographie, prototype" }]}
            />
          </section>
          <section id="cs-recherche" className="case-sec">
            <h3 className="case-h">Recherche</h3>
            <FigureRow note="Chiffres d'exemple." items={[{ value: 12, label: "entretiens menés" }, { value: 5, label: "écrans redessinés" }, { value: 3, label: "pistes retenues" }]} />
            <Insight title="Ce que j'en ai retenu">Une seule phrase qui dit l'apprentissage, et ce qu'il a changé dans la conception.</Insight>
          </section>
          <section id="cs-conception" className="case-sec">
            <h3 className="case-h">Conception</h3>
            <CompareSlider before={<WireBefore />} after={<WireAfter />} caption="Glisse la poignée, ou utilise les flèches du clavier. Écrans d'exemple." />
            <div className="devices">
              <DeviceMockup device="phone" label="Écran mobile d'exemple"><PhoneScreen /></DeviceMockup>
              <DeviceMockup device="browser" url="exemple.fr/reserver" label="Écran web d'exemple"><WireAfter /></DeviceMockup>
            </div>
            <Gallery columns={3} items={[
              { id: "g1", content: PROJECTS[0].cover, alt: "Écrans mobiles", caption: "Exploration mobile. Visuel d'exemple." },
              { id: "g2", content: PROJECTS[1].cover, alt: "Cartographie", caption: "Cartographie du service. Visuel d'exemple." },
              { id: "g3", content: <WireFlow />, alt: "Parcours cible", caption: "Parcours cible. Visuel d'exemple." },
            ]} />
          </section>
          <section id="cs-resultats" className="case-sec">
            <h3 className="case-h">Résultats</h3>
            <div className="impacts">
              <ImpactStat prefix="+" value={32} unit="%" label="de réservations terminées" from="de 41 % à 54 % des parcours" source="Chiffre d'exemple, à remplacer par la source réelle." />
              <ImpactStat prefix="−" value={1.8} decimals={1} unit="min" label="pour réserver" from="de 4,2 à 2,4 minutes" source="Chiffre d'exemple." />
            </div>
            <Testimonial sample quote="On a enfin un parcours qu'on peut expliquer en une phrase, et les équipes l'ont adopté sans formation." name="Prénom Nom" role="Responsable produit, client d'exemple" />
            <NextProject href="#work" title="Cartographie de services" meta="Secteur public · 2026 · exemple" cover={PROJECTS[1].cover} />
          </section>
        </div>
      </div>
    </div>
  );
}

/* Micro-détails (onglet Composants) */
function MicroSpecs({ theme, onTheme }: { theme: Theme; onTheme: (t: Theme) => void }) {
  const zone = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState<"a" | "b" | "c">("a");
  const turn = usePageTurn();
  const PAGES = { a: "Accueil", b: "Projets", c: "À propos" } as const;
  return (
    <>
      <Section id="sec-micro" title="Micro-détails" intro="De petits gestes, jamais gratuits. Tous se coupent quand on réduit les animations." />
      <Spec title="Curseur personnalisé" note="Survole la zone : un point, un anneau qui suit et grandit sur ce qui se clique.">
        <div className="cursor-zone" ref={zone}>
          <CustomCursor scope={zone} />
          <Button variant="secondary">Un bouton</Button>
          <span className="cursor-card" data-cursor="Voir">Une image</span>
        </div>
      </Spec>
      <Spec title="Bascule de thème" note="Le soleil devient une lune. Elle change vraiment le thème de la page.">
        <ThemeToggle theme={theme} onChange={onTheme} />
      </Spec>
      <Spec title="Retour en haut" note="Apparaît en bas à droite après 600 px de défilement ; l'anneau dit où l'on en est.">
        <p className="pointer">↘ Fais défiler la page</p>
      </Spec>
      <Spec wide title="Transition entre pages" note="Standard et Technique : un voile balaie. Verre : la vague du moteur Liquid Glass traverse tout l'écran depuis le bouton pressé (comme en changeant de chapitre). Chrome : une lame de métal poli traverse la page.">
        <div className="pt-demo">
          <Segmented label="Page" value={page} onChange={(v) => turn(() => setPage(v), document.activeElement)} items={(Object.keys(PAGES) as (keyof typeof PAGES)[]).map((k) => ({ value: k, label: PAGES[k] }))} />
          <div className="pt-frame">
            <PageTransition id={page}>
              <div className="pt-page"><p className="overline">Page d'exemple</p><p className="pt-title">{PAGES[page]}</p></div>
            </PageTransition>
          </div>
        </div>
      </Spec>
    </>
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
      <h2 className="spec-title">Verre · un réglage par thème</h2>
      <div className="cmp cmp-1"><CompareColumn title="Verre" note="Clair : équilibré (contour et ombre fins, fond givré), interrupteurs en expressif. Sombre : expressif partout. Change de thème dans les réglages pour comparer."><DemoControls /></CompareColumn></div>
      <p className="spec-note">Lisibilité tenue dans les deux thèmes : voile et givre minimaux sous le texte, verre sombre plus dense, verre sobre si le système demande plus de contraste, pas de verre WebGL s'il demande moins de transparence. Passe le fond en « Aplat » pour tester sur une couleur unie.</p>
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
      <section className="found-intro">
        <p className="lead">Les fondations : ce qui ne change jamais d'un écran à l'autre. Couleurs, typographie, matières, formes et mouvement. Les composants n'utilisent que ces jetons.</p>
      </section>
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
              <tr><td>Verre</td><td>Liquid glass complet sur une aurore : feuille givrée, panneaux et étiquettes en verre, réfraction WebGL sur ce qui se touche ou flotte, lentille qui grossit en passant d'une option à l'autre (bascule, stepper), vague « Sweep » entre les pages. Équilibré en clair (interrupteurs expressifs), expressif en sombre</td><td>Toute l'interface. Sur une image, le verre est une plaque posée dessus, jamais un cadre autour</td></tr>
              <tr><td>Technique</td><td>Fond minéral, mono en capitales pour libellés et chiffres, orange de signal en aplat. Relief : surfaces en relief doux, creux pour pistes et appui. Trait : traits fins à l'encre, repères de coupe, états inversés, ombre portée dure</td><td>Toute l'interface ; même géométrie que les autres matières</td></tr>
              <tr><td>Chrome</td><td>Deux matières qui se répondent. Le métal (satiné, reflet d'environnement, éclat qui suit le pointeur) pour ce qu'on touche. Le film rayon X (translucide, bleuté, liserés néon) pour tout le reste : feuille, cartes, panneaux, pistes. Transition de page en reflet de métal qui balaie</td><td>Métal : bouton principal, pouces, halo, poignée, indicateurs, objet héros. Rayon X : surfaces et contenus</td></tr>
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
      <section id="sec-motion">
        <h2 className="h-section">Mouvement</h2>
        <MotionDoc />
      </section>
    </div>
  );
}

/* ---------- Icônes ---------- */
const I = (d: string) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
function PlayIcon() { return I("M5 3.5v9l7-4.5z"); }
function LinkIcon() { return I("M6.5 9.5l3-3M7 4.5l1-1a2.5 2.5 0 0 1 3.5 3.5l-1 1M9 11.5l-1 1A2.5 2.5 0 0 1 4.5 9l1-1"); }
function MailIcon() { return I("M2.5 4.5h11v7h-11zM2.5 4.5l5.5 4 5.5-4"); }
function MinusIcon() { return I("M3.5 8h9"); }
function PlusIcon() { return I("M8 3.5v9M3.5 8h9"); }
function BackIcon() { return I("M10 3.5L5.5 8l4.5 4.5"); }
function RingIcon() { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="8" cy="8" r="4.5" /></svg>; }
function DotsIcon() {
  return <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><circle cx="4.5" cy="10" r="1.7" /><circle cx="10" cy="10" r="1.7" /><circle cx="15.5" cy="10" r="1.7" /></svg>;
}
