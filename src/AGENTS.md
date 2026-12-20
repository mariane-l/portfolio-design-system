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
import { MaterialProvider, MotionScope } from "./ds/components";

<MaterialProvider value="standard">      {/* "standard" | "glass" | "chrome" */}
  <MotionScope>…</MotionScope>
</MaterialProvider>
```

Pose aussi `data-theme="light" | "dark"` et `data-material` sur `<html>`
(même valeur que le provider). En matière Verre, ajoute un élément
`<div className="aurora" />` fixe derrière la page : le verre a besoin de
couleur derrière lui.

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

## Couleur

- Utilise les jetons (`var(--ink)`, `var(--acc)`…), jamais de valeur en dur.
- Accent : moins de 10 % de l'écran (étape en cours, chiffres clés, focus).
- Rouge (`--risk`) et vert (`--opp`) : seulement pour du sens, jamais en décoration.
- Texte ≥ 4,5:1 dans les deux thèmes et les trois matières.

## Typographie

`--font-ui` (Inter) pour tout ; `--font-display` (serif) seulement pour les
énoncés : hero, titres de section du portfolio, titres d'étude de cas,
verbatims. Pas d'italique. Chiffres tabulaires. Guillemets français.

## Matières

- **Standard** : par défaut.
- **Verre** : moteur WebGL (réfraction). Réservé à ce qui flotte ou se touche.
  Toujours quelque chose de riche derrière. Deux couches de verre au maximum.
  Le texte long reste sur un verre dense (cartes, panneaux).
  Pour une nouvelle surface : `useGlass("control" | "lens" | "thumb" | "halo" | "card" | "band" | "float")`,
  hôte avec `{...g.host}` et `{g.layer}` en premier enfant.
- **Chrome** : réservé à ce qu'on touche (bouton principal, pouces, halo,
  poignée) et à l'objet héros. Feuilles et cartes restent en Standard.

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
