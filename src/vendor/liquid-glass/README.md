# Liquid Glass (moteur tiers)

Fichiers copiés tels quels depuis https://github.com/bilalgursen/liquid-glass
(licence MIT, © 2026 Bilal Abdullah Gürşen, voir LICENSE), commit dans VERSION.txt.

- `engine.ts` : le moteur WebGL2 (lentille, biseau, réfraction, reflets, ressorts).
- `dom-snapshot.ts` : peint la page derrière le verre dans une texture.
- `glass-layer.tsx` : la couche React posée dans un élément hôte.

Ne pas modifier : pour une mise à jour, recopier les trois fichiers.
Notre design system s'y branche via `src/system/GlassSurface.tsx`.
