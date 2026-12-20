# Design system · règles pour les agents

Lis ce fichier avant de créer ou de modifier une interface avec ce système.
Il prime sur tes habitudes (shadcn, Tailwind, autres librairies).

## L'esprit

Calme, précis, beaucoup de vide, et un seul éclat par écran. Utile d'abord,
mémorable ensuite. Rien de corporate générique, pas de surcharge, jamais
tout au même niveau.

## Installer et brancher

```tsx
import "./ds/tokens/tokens.css";
import "./ds/components/components.css";
import "./ds/components/technique.css";
import { MaterialProvider, MotionScope } from "./ds/components";

<MaterialProvider value="standard">      {/* "standard" | "glass" | "chrome" | "technique" */}
  <MotionScope>…</MotionScope>
</MaterialProvider>
```

Pose aussi `data-theme`, `data-material` et `data-technique` sur `<html>`
(voir « Modes » plus bas). En matière Verre, le fond aurore est posé
automatiquement sur `<body>` par `components.css` : n'ajoute jamais de fond
en `position: fixed` ni en pseudo-élément, le moteur de verre ne les voit pas
correctement (un élément fixe est peint par-dessus tout le contenu réfracté).
Dans les fonds que le verre doit réfracter, écris les couleurs en clair
(hex, rgba), pas en `color-mix()`.

## Géométrie : une seule, partout

- Rayons : **9** (bouton dans une piste, petit bouton, fermer), **12** (contrôle, carte),
  **16** (panneau, onglet actif, conteneur), **24** (feuille). Rond seulement pour
  étiquettes, interrupteurs, pastilles.
- Hauteurs : contrôle **38**, bouton de piste **32**, petit bouton **28**.
- Espacements sur base 4 : 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 40.
- Jamais deux formes pour un même rôle. Jamais de pilule « parce que c'est du verre ».

## Composants : un rôle, un composant

| Besoin | Composant |
| --- | --- |
| Action | `Button` (`primary` une fois par écran, `secondary`, `ghost`, `size="sm"`) |
| Icône seule | `IconButton` (fantôme : aucun fond au repos) |
| Choix exclusif | `Segmented` (jamais de radios, jamais d'onglets pour ça) |
| Oui / non | `Switch` |
| Chapitres d'une page | `FolderTabs` |
| Contenu groupé | `Card` (`interactive` seulement si cliquable) |
| Menu, réglages | `Panel` + `PanelSection` |
| Détail sans quitter la page | `Drawer` |
| Statut | `Tag` (toujours un libellé, jamais la couleur seule) |
| Progression | `Stepper` |
| Chiffre important | `Stat` |
| Portfolio | `Hero`, `HeroObject`, `SectionHeader`, `ProjectGrid`, `ProjectCard`, `CaseHeader`, `FigureRow`, `CompareSlider`, `MediaFrame`, `Quote`, `Insight`, `Toast` + `useToast`, `ContactBlock` |

Si un besoin n'est pas couvert, propose un composant qui respecte la
géométrie ci-dessus, et signale-le au lieu de l'inventer en silence.

## Structure de page en onglets

Une page se compose de `FolderTabs` (onglets de chapitre en dossier, l'onglet
actif se raccorde à la feuille) et de `SheetHead` passé en `sheetHead` :
surtitre, titre, chapô et réglages. Au scroll, `SheetHead` colle en haut et
devient compact (titre réduit, chapô replié, trait fin dessous ; sur mobile,
réglages sur une ligne qui défile). Le bandeau n'utilise jamais le verre
WebGL : une barre d'interface s'efface, elle ne flotte pas.

```tsx
<FolderTabs label="Chapitres" value={tab} onChange={setTab}
  sheetHead={<SheetHead kicker="Portfolio" title="Projets" lead="…" actions={…} />}
  tabs={[{ value: "a", label: "Projets", content: <Projets /> }]} />
```

## Couleur

- Utilise les jetons (`var(--ink)`, `var(--acc)`…), jamais de valeur en dur.
- Accent : moins de 10 % de l'écran (étape en cours, chiffres clés, focus).
- Rouge (`--risk`) et vert (`--opp`) : seulement pour du sens, jamais en décoration.
- Texte ≥ 4,5:1 dans les deux thèmes et les trois matières.

## Typographie

`--font-ui` (Inter) pour tout ; `--font-display` (serif) seulement pour les
énoncés : hero, titres de section du portfolio, titres d'étude de cas,
verbatims. Pas d'italique. Chiffres tabulaires. Guillemets français.
En matière Technique, libellés, étiquettes, boutons et chiffres passent
automatiquement en `--font-mono` (IBM Plex Mono), en capitales : n'écris
pas de capitales en dur dans le texte.

## Matières

- **Standard** : par défaut.
- **Verre** : moteur WebGL (réfraction). Réservé à ce qui flotte ou se touche.
  Toujours quelque chose de riche derrière. Deux couches de verre au maximum.
  Le texte long reste sur un verre dense (cartes, panneaux).
  Un réglage par thème, rien à choisir : en **clair**, verre équilibré
  (bord fin, fond givré, ombre légère) et interrupteurs en verre expressif ;
  en **sombre**, verre expressif partout (lentille épaisse, bords irisés,
  voile plus dense). Le thème est lu sur `<html>` (`useTheme()`).
  Garde-fous automatiques : voile et givre minimaux sous le texte, verre sombre
  plus dense, optique réduite et voile ≥ 0,8 si `prefers-contrast: more`, pas
  de verre WebGL si `prefers-reduced-transparency`. Contraste mesuré ≥ 4,5:1
  en clair et en sombre, sur fond riche et sur aplat.
  Pour une nouvelle surface : `useGlass("control" | "lens" | "thumb" | "halo" | "card" | "band" | "float")`,
  hôte avec `{...g.host}` et `{g.layer}` en premier enfant.
  Pas de verre sur une surface qui encadre une image (carte projet) : le
  verre va sur la pastille posée dessus, où il a quelque chose à réfracter.
  Pas de verre WebGL non plus sur le bandeau de page.
- **Chrome** : réservé à ce qu'on touche (bouton principal, pouces, halo,
  poignée, barre d'icônes) et à l'objet héros. Feuilles et cartes restent en
  Standard. Finition unique : **satiné**, traité comme un reflet
  d'environnement (ciel clair, horizon sombre, sol) avec un éclat qui suit le
  pointeur (`--gx`). La zone du texte reste claire en clair et sombre en
  sombre : contraste mesuré ≥ 8:1. Le bouton secondaire est en métal doux.
  Une bascule d'icônes seules devient une barre d'icônes en métal, l'icône choisie
  enfoncée ; l'interrupteur est un creux où roule une bille.

- **Technique** : mélange de neumorphisme et de brutalisme, pour toute
  l'interface. Fond minéral, mono en capitales, un seul orange de signal
  (`--signal`) en aplat, jamais en texte fin (le texte orange utilise `--acc`).
  Deux variantes (`data-technique`) : **relief** (surfaces en relief doux,
  creux pour pistes et appui ; par défaut) et **trait** (traits fins à
  l'encre, repères de coupe sur les cartes, états inversés, ombre portée
  dure). Même géométrie que les autres matières. Contraste mesuré ≥ 5:1.

## Modes

Quatre réglages indépendants. Deux sont des décisions de design, prises une
fois pour le site ; deux appartiennent à la personne qui visite.

| Réglage | Où | Qui décide |
| --- | --- | --- |
| Matière | `data-material` sur `<html>` + `<MaterialProvider>` | Le design (une matière par défaut pour le site) |
| Variante technique | `data-technique` sur `<html>` (non imbricable) | Le design |
| Thème | `data-theme` sur `<html>`, d'après `prefers-color-scheme` | La personne (ou son système) |
| Animations, contraste, transparence | Préférences du système, lues automatiquement | La personne |

Pour un moment particulier (le hero en chrome sur une page standard, un
bloc en verre), enveloppe la section : `<MaterialProvider>` +
`data-material` sur l'élément de section. Limite actuelle : une section en Standard à l'intérieur d'une
page en Verre ou en Chrome n'est pas encore prise en charge par le CSS.
N'expose pas ces réglages de design aux visiteurs : seul le thème leur revient.

## Mouvement : « Liquide »

- Lis les ressorts dans `useMotion()` (`spring`, `panel`, `press`…), jamais de valeurs en dur.
- Tout ce qu'on peut toucher répond ; ce qui ne se touche pas ne bouge pas.
- Un dépassement léger, jamais un rebond qui se voit.
- Toujours respecter la réduction des animations (`MotionScope reduce`, `prefers-reduced-motion`).

## Accessibilité

Focus visible (contour 2 px accent). Comportements par Radix : ne réécris pas
le clavier ni l'ARIA à la main. Cibles d'au moins 28 px.

## Contenus

Ne jamais inventer de chiffres, de clients ou de témoignages présentés comme
réels. Un contenu d'exemple est signalé comme tel à l'écran.
