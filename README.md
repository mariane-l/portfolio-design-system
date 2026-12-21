# Design system portfolio

Base de composants React pour mon portfolio de product designer : calme,
précise, beaucoup de vide, et un seul éclat par écran.

- **Une géométrie** : rayons 9 / 12 / 16 / 24, hauteurs 38 / 32 / 28, partout.
- **Quatre matières**, un fichier chacune dans `src/materials/` : Standard,
  Verre (liquid glass maximaliste : tout en verre épais, réfraction WebGL,
  lentille, vague Sweep ; moteur chargé seulement en Verre), Chrome (métal pour
  ce qu'on touche, film rayon X néon pour tout le reste, images en
  radiographie), Technique (neumorphique ou brutaliste, variantes relief et
  trait). Les formes ne changent jamais. Contraste du texte mesuré ≥ 5:1.
- **Un mouvement** : « Liquide », ressorts souples, matière qui s'étire et capte la lumière.
- **Deux thèmes** : clair et sombre.

Comportements accessibles par [Radix](https://www.radix-ui.com), ressorts par
[Motion](https://motion.dev), verre par le moteur
[Liquid Glass](https://github.com/bilalgursen/liquid-glass) (MIT), style à moi.

## Installer dans un projet (shadcn / MCP)

Le dépôt est un registry shadcn : `registry.json` est à la racine.

```bash
# tout le système
npx shadcn@latest add mariane-l/portfolio-design-system/design-system
# ou un élément
npx shadcn@latest add mariane-l/portfolio-design-system/segmented
```

Pour que le serveur MCP de shadcn liste et cherche les composants, déclare le
registry dans le `components.json` du projet :

```json
"registries": {
  "@mariane": "https://raw.githubusercontent.com/mariane-l/portfolio-design-system/main/public/r/{name}.json"
}
```

puis `npx shadcn@latest add @mariane/segmented`, ou en langage naturel dans
Claude Code. Les fichiers s'installent dans `src/ds/`. Avec le serveur MCP de shadcn activé
dans Claude Code, on peut aussi demander en langage naturel
(« ajoute la bascule segmentée de mariane-l/portfolio-design-system »). Les règles d'usage
pour les agents sont dans `src/AGENTS.md`, installé avec le système.

| Élément | Contenu |
| --- | --- |
| `design-system` | Tout, avec le point d'entrée `index.ts` |
| `core` | Jetons, mouvement, branchement du verre, styles |
| `liquid-glass-engine` | Moteur WebGL2 tiers (MIT) |
| `agent-rules` | `AGENTS.md` |
| `button`, `segmented`, `switch`, `folder-tabs`, `card`, `overlays`, `small` | Composants |
| `portfolio` | Hero, objet héros, cartes et grille de projets, étude de cas, avant / après, contact |

## Développer

```bash
npm install
npm run dev               # terrain de jeu
npm run build             # un seul dist/index.html autonome
npx shadcn@latest build   # valide le registry et régénère public/r (à commiter)
```

## Structure

```
src/
  tokens/tokens.css     couleurs, dimensions, durées (Standard)
  materials/            glass.css, chrome.css, technique.css : tout ce qui est propre à une matière
  tokens/motion.ts      jetons du mouvement Liquide
  system/MotionScope    racine du mouvement (réduction des animations)
  system/Glass.tsx      matière courante + branchement du verre WebGL
  vendor/liquid-glass/  moteur tiers, copié tel quel (voir son README)
  components/           Button, IconButton, Segmented, Switch, FolderTabs + SheetHead (structure de page),
                        Card, Panel, Drawer, Tag, Stepper, Stat
  components/portfolio/ HeroObject, Hero, SectionHeader, ProjectCard, ProjectGrid,
                        CaseHeader, FigureRow, CompareSlider, MediaFrame, Quote,
                        Insight, Toast + useToast, ContactBlock
  components/nav/       SiteHeader, CommandPalette + useCommandK, ReadingProgress, Toc,
                        Accordion, Breadcrumb, NextProject
  components/showcase/  Gallery + Lightbox, ImpactStat, DeviceMockup, Testimonial
  components/micro/     Tooltip, LinkPreview, Magnetic, MagneticButton, CustomCursor,
                        ThemeToggle, BackToTop, PageTransition
  AGENTS.md             règles d'usage pour les agents
  App.tsx, samples.tsx  terrain de jeu et contenus d'exemple (hors registry)
```

## Verre

En matière Verre, les surfaces passent par le moteur Liquid Glass : réfraction
sur les bords, biseau, reflets, ressort au survol et à l'appui. Branchement via
`useGlass()` avec sept réglages (`control`, `lens`, `thumb`, `halo`, `card`,
`band`, `float`) et un réglage par thème (équilibré en clair, expressif en sombre). Le moteur lit le rayon CSS de l'hôte : la géométrie est
conservée. Sans WebGL2, un verre CSS prend le relais. Teinte : `--glass-tint`
sur l'hôte.

## À venir

- Polices définitives (`--font-display`, `--font-ui`).
- Contenus réels du portfolio à la place des exemples.

## Licence

MIT, voir `LICENSE`. Le moteur de verre dans `src/vendor/liquid-glass/` garde
sa propre licence MIT (© 2026 Bilal Abdullah Gürşen).
