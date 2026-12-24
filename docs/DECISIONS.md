# Decisions

Newest first. Each entry says what was decided and why.

## V4

### Shatter in depth
The pieces are projected through a small 3D camera (`src/storm/space.ts`): they turn on all axes, show
their cut edges, catch glints, and a few large ones pass close by out of focus, as in the reference.
Still 2D canvas, so the page keeps a single WebGL context.

### Work gallery
After the journey, shipped work scrolls sideways under a sticky heading, following the reference's
"Made with" gallery. Entries live in `src/data/showcase.ts`, chosen from the owner's project index;
screens are captures of the products in `public/work/` (Loom Stay shows the app's home screen). The detailed Projects section stays.

### The journey
After the hero's flash, Hanuman Ji catches the Gada and flies the line between two before-and-after
panels, following the reference's sideways pan. Chosen choreography: out and back. He flies out,
the Sanjeevani mountain rises, he lifts it whole and carries it home. The point: bring the whole
solution, not one herb.

- The two panels are about scale (a crashing demo, then holding lakhs) and perceived value (a generic
  AI page, then a crafted one). Both mock pages are drawn in markup and labelled illustrative.
- Model: "Hanuman(Animated)" by NG Creations, CC BY 4.0, posed and simplified in Blender, with a tail
  added. The credit in the footer and `public/models/CREDITS.md` must stay. The mountain is our own.
- The model keeps its skeleton; one clip holds the ten poses and scroll picks the moment in it.
- The shatter headline now reads "Drowning in AI slop bugs?".

## V3

### Card turning (V4)
The card turns with scroll, by its button and by being taken hold of. It follows flareshoot's feel:
one continuous turn that never stops between stages, tipping back and stepping away at edge-on, a
1.35 s half turn on press, a light sweep on landing. The button sits above the card's right shoulder,
appears once the card has landed and reads "See the AI slop build" or "See the Production build".

### Glass towards the viewer (V4)
Most pieces come out towards the viewer, a few of the biggest fly past their head and blur, and small
splinters stay hanging around the edges until the card arrives.

### Flight and models (V4)
Hanuman Ji moves through ten poses scrubbed by scroll, with his palm tipped towards the viewer while
he carries, or it is seen edge-on. Both he and the mountain favour detail over download size; they
load after first paint and not at all with reduced motion.

### Work as services (V4)
A gallery card opens large and tells the project as a service a client can ask for. Timelines are
estimates and say so on screen.

### Manuscript card
The flip card in the shatter section is a pothi, an Indian palm-leaf book: wooden covers, strung
leaves, a stack of pages visible at the sides. The reference uses a clear glass slab, which ours did
not carry off, so the card got its own identity. Demo problems on one side, production on the other.

### Webs
- The webs are spread on a jittered grid, so no part of the screen is left empty.
- Lines stay faint. राम and ॐ appear at only a few joints and ride one fibre per side: they give
  the feeling and must never compete with the content. Earlier, one at every joint was too cluttered.
- A quieter web runs behind all other sections and steps aside while the hero or shatter web shows.

### Crossed clash
The Gadas meet as an X, shafts crossing below the heads, never head to head. One swings up from the
lower left, the other down from the upper right. The heads must pass each other to end up crossed, so
one Gada stands nearer the camera and the other further, shrunk or grown to match on screen.

### Hero battle
Two Gadas charge on scroll, collide, flash white and release into the shatter section.

### Shatter section
Sits after the hero. The story is "Drowning in demo bugs?" (reworded in V4) answered by "Built for Scale.", with the
Gada breaking the glass inbox.

### Navbar and snapshot
Floating pill navbar. Navbar links close an aperture, jump, and open with a focus pull.

### Sounds
Clash, strike and shatter are synthesised (nagada, shankh, temple bell), so there are no audio
files to license.

## V2
Selectable directions and lighting presets, a Gada modelled in Blender with a procedural fallback,
Temple Brass with Forge Rim as the default.

## V1
One fixed WebGL canvas with a scroll-choreographed Gada; obsidian dominant.
