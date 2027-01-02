# Notes for agents

Read this before changing anything. It should save you from reading the whole codebase.
The reasoning behind past choices is in [docs/DECISIONS.md](docs/DECISIONS.md).

## What this is

A one-page portfolio with a Hanuman Ji inspired identity: obsidian, saffron and gold, and a 3D Gada.
Vite, React, strict TypeScript, Tailwind CSS, React Three Fiber, GSAP ScrollTrigger and Lenis.

## Reference site

The V3 motion design follows <https://flareshoot.com/>
(<https://www.awwwards.com/sites/flareshoot#info>). Look at it before building anything it inspired.
Reproduce behaviour with our own code, colours and wording. Never copy its code, assets or text.

## Commands

```bash
npm run dev      # http://localhost:5173
npm test         # Vitest
npm run lint     # oxlint
npm run build    # type-check and build
```

## Map

| Area | Where |
|---|---|
| Page order | `src/App.tsx` |
| Loading screen | `index.html` (markup), `src/boot.ts` (when it lifts) |
| Hero: two Gadas cross in an X, burst into light | `src/sections/Hero.tsx`, `src/war/` |
| Journey: before and after panels, Hanuman Ji's flight | `src/sections/Journey.tsx`, `src/journey/`, `src/components/scene/JourneyActor.tsx` |
| Work gallery (endless drifting row) | `src/sections/Showcase.tsx`, `src/showcase/`, `src/data/showcase.ts` |
| Selected work (filterable cards, same dialog) | `src/sections/Projects.tsx`, `src/data/projects.ts` |
| Project pages at `/work/<id>` (rewrite in `vercel.json`) | `src/work/`, `src/data/work.ts` |
| What breaks (the tower) and demo to launch: drawings on 2D canvas, redraws shared by `schedule.ts` | `src/sections/TryBreak.tsx`, `Process.tsx`, `src/breaks/` |
| "What would break first?" and the "Show me your app." ask | `src/sections/SelfCheck.tsx`, `ShowApp.tsx`, `src/breaks/checks.ts` |
| Experience layers | `src/sections/Experience.tsx`, `src/data/experience.ts` |
| Message a button carries to Contact | `src/data/draft.ts`, `src/sections/DraftNote.tsx` |
| Process, offers and FAQ | `src/sections/Process.tsx`, `Offers.tsx`, `Faq.tsx`, `src/data/services.ts` |
| Hanuman's flight poses and the mountain (Blender scripts) | `blender/pose_hanuman.py`, `blender/build_parvat.py` |
| Shatter section: glass inbox, Gada strike, manuscript card | `src/sections/Storm.tsx`, `src/storm/` |
| Webs with राम and ॐ | `src/web/` |
| The one 3D scene, and how the Gada is posed | `src/components/scene/` (`GadaRig.tsx`) |
| Gada pose for the other sections | `src/scroll/choreography.ts` |
| Navbar and snapshot (also opens work cards) | `src/components/Header.tsx`, `src/components/nav/` |
| Sounds, all synthesised | `src/audio/` |
| Analytics: section reach, time and drop-off (PostHog; see `.env.example`) | `src/analytics/` |
| Editable content | `src/data/`, `src/storm/content.ts`, `src/war/content.ts` |

## Rules that must hold

- One `<Canvas>` only, DPR capped, capped particles, no shadow maps on everything.
- 60 FPS on a GTX 1650 is the target.
- Every effect respects `prefers-reduced-motion`; WebGL failure falls back to an SVG Gada.
- Sound is off until the visitor turns it on, so autoplay rules never throw.
- Scroll scenes are pure timeline maths (`timeline.ts`) plus canvas and DOM layers. Change timing there and test it there.
- Per-frame state lives in small stores outside React (`poseStore`, `warStore`, `strikeStore`, `journeyStore`).
- Temple Brass with Forge Rim is the default look.

## Keeping these notes

When a decision changes how the site should look or behave, add it to `docs/DECISIONS.md` in the
same change, and update this map if files move. The repository is public: no personal details,
secrets or employer information in either file.
