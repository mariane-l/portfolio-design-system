# Travailler dans ce dépôt

- Les règles d'usage du design system sont dans `src/AGENTS.md` : lis-les d'abord.
- Une matière = un fichier (`src/materials/glass.css`, `chrome.css`, `technique.css`).
  N'écris jamais de règle `[data-material=…]` ailleurs.
- `src/vendor/liquid-glass/` est un moteur tiers (MIT) : ne pas le modifier.
  Pour le mettre à jour, recopier ses huit fichiers (liste dans son README) depuis bilalgursen/liquid-glass
  et noter le commit dans `VERSION.txt`.
- Tout nouveau composant ou fichier doit être déclaré dans `registry.json`
  (avec ses dépendances npm et ses `registryDependencies`), sinon il ne
  s'installera pas via shadcn / MCP.
- Avant de pousser : `npm run build` doit passer, et `npx shadcn@latest build`
  doit valider le registry. Cette commande régénère `public/r/` (un JSON par
  élément, lu par le MCP via le namespace `@mariane`) : commite-le avec le reste.
- Le terrain de jeu (`src/App.tsx`, `src/samples.tsx`, `src/playground.css`)
  ne fait pas partie du système : il n'est pas dans le registry.
