# Liquid Glass (moteur tiers)

Fichiers copiés tels quels depuis https://github.com/bilalgursen/liquid-glass
(licence MIT, © 2026 Bilal Abdullah Gürşen, voir LICENSE), commit dans VERSION.txt.

- `engine.ts` : le moteur WebGL2 (lentille, biseau, réfraction, reflets, ressorts).
- `dom-snapshot.ts` : peint la page derrière le verre dans une texture.
- `glass-layer.tsx` : la couche React posée dans un élément hôte.
- `glass-lens.tsx` : la lentille qui voyage entre les options d'une bascule
  (utilisée par `Segmented` et `Stepper` en matière Verre).
- `glass-sweep.ts`, `glass-wave-model.ts`, `glass-wave-renderer.ts`,
  `glass-gather.ts` : la transition de page « Sweep » (vague de couleur qui
  plie la page qui part et dévoile la nouvelle), utilisée par `PageTransition`.

Ne pas modifier : pour une mise à jour, recopier ces huit fichiers.
Notre design system s'y branche via `src/system/GlassSurface.tsx`.
