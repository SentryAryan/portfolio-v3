# portfolio-v3
A portfolio build to test the capability of a certain model in a certain harness.

Aryan Srivastava's 3D portfolio: one fixed WebGL canvas with a procedural Gada, choreographed by scroll.
Vite, React, TypeScript, Tailwind CSS, React Three Fiber, GSAP ScrollTrigger and Lenis.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # choreography math
npm run build    # type-check + production build into dist/
```

## Edit content

| What | Where |
|---|---|
| Name, links, LinkedIn URL | `src/data/site.ts` |
| Project cards (add `url` for a link) | `src/data/projects.ts` |
| Tech stack | `src/data/stack.ts` |
| Camera and Gada pose per section | `src/scroll/choreography.ts` |

## Use a custom Gada model

1. Put the file in `public/models/`, for example `public/models/gada.glb`.
2. Set `GADA_MODEL_URL = '/models/gada.glb'` in `src/data/site.ts`.

The model should stand upright (+Y) with the head on top. It is centred and scaled automatically,
and the procedural Gada shows while it loads or if loading fails. Draco compression is supported;
the decoder is fetched from Google's CDN by default.

## Fallbacks

- **Reduced motion:** no smooth scroll, spin, embers or choreography; the Gada stays still and dims behind text.
- **No WebGL or lost context:** a static SVG Gada replaces the canvas.
