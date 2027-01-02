# Decisions

Newest first. Each entry says what was decided and why.

## V4

### Every project has its own roof and colour
The Work cards and the scrolling row show each project as a house: a roof that hints at what it does
over its screen, framed in the colour of its own interface (`src/showcase/themes.ts`). Under the
screen is a basement showing what holds it up (`Basement.tsx`). The house is shaped as in the second
design, stands by itself with side walls seen from the middle of the street, and only the words below
it sit on a card. Roof and basement move only while the card is pointed at or focused, and stay still
for reduced motion. The row's cards are sized by screen height so that they fit on one screen.

### Ideas brought over from a second design
Process, offers, FAQ, a page per project and "Try to break it" come from another version of this
portfolio, redrawn in this site's colours. The tower ("What breaks after the demo": four rooms, then
a hall that fills as users rise) and the four-drawing street ("From demo to launch") are laid out as
they are there, not condensed, even though the page grows longer. Project pages are picked by address
in `main.tsx`, with no router, and load no 3D. "What would break first?" (the self-check list) and the
"Show me your app." ask before Contact are part of the page. These sections paint no background of
their own, so the page's glow, web and Gada carry on behind them.

The drawings are drawn by the processor, take turns within a frame budget and mostly hold still while
the page scrolls: repainting them at full rate made the tower stutter on integrated graphics.

Every house in the two project rows has a roof that moves when pointed at, and in Work the words
under a house open the project too.

Experience and education are drawn as layers of ground after About. Profile links live in Contact,
not the navbar, which instead has "Switch taste", leading to the second design at `/another-taste/`, which leads
back the same way; those pages are a built copy and are not committed until they are meant to go live.

### Getting in quickly
The loading screen waits only for the Gada; the flight's models arrive after it lifts, on every
device. It is left out on project pages and on a return visit in the same tab. Nothing outside
`components/scene` may import the 3D engine, or all of it lands in the first download; ask for a
frame through `scene/redraw.ts`.

### Starting a conversation
The offer, check-list and launch-audit buttons lead to Contact with the message ready (`data/draft.ts`),
not straight to a mail app, which many desktops do not have set up. Experience opens with "A demo only
has to work once."

### Studio is for visitors
The Studio button shows on the public site, not only in development. The default sound mood is Warm
Tanpura Pulse. Only what a visitor picks is saved, so a later change of default still reaches them.

### Analytics
PostHog, loaded after the page so it never delays it. `section_viewed` (once per visit) shows how far
people get; `section_left` (every stay: seconds, depth, whether they left the site there) shows what
holds them and where they give up; `section_action` names presses; `page_ready` times the loading
screen. Web vitals and errors are captured too. Every event carries `site: portfolio`, because the
PostHog project also receives other apps. No email address or phone number is sent by these events.
The token comes from the environment; without it the site runs with analytics off.
Opening the site once with `?internal=1` marks a browser as the owner's (`?internal=0` unmarks it);
its events carry `internal: true`, and the dashboard leaves out everyone who ever sent one.

### The shatter, measured against the reference
The reference was measured in the browser rather than judged from stills. The inbox buzzes at about
9.5 Hz, widening from a third of a pixel to four. There is almost no web at first. The symbols rush
the inbox faster at every step and bolt as the glass cracks.

### The answer, then the card
Lasers write "Built for Scale" in the middle of the screen, as the reference writes its headline:
about fourteen drifting lights each take a stretch of the words and throw two beams to where they are
writing, squares of light appear there and join into letters, then the real type fades in and a sweep
of light crosses it (`src/storm/writer.ts`). Scroll drives the writing. Its line follows, and both
clear as the card rises to take the centre. The Gada stays. The turn button and dragging work for as
long as the card is on screen, and the visitor's turn is forgotten only once the card has gone.

### What the work gallery holds
Personal projects and product builds that are live today, captured from the site or the store
listing. Dead domains and paused deployments are left out. The owner has said any project in their
index may be shown.

### Stack marks
Simple Icons (CC0). Amazon's marks are not in the set, so AWS has a plain cloud.

### Loading without stutter
The loading screen moves only `transform` and `opacity` on plain elements, so it keeps turning while
scripts are busy (an animated SVG did not). All models, the flight's included, load behind it; shaders
and textures are warmed up there, and it lifts after a few smooth frames.
On touch screens only the Gada is waited for: the flight's models are most of the download and are out
of sight until the visitor scrolls, so they are fetched once the screen has lifted. A visitor who
scrolls to the flight before they arrive sees it without them for a moment.

### Sound starts off, with a marker
Browsers will not autoplay, so every visit starts with sound off and the choice is not saved: a
saved "on" showed a button that was silent. After loading, rings and a "Turn on sound" tag mark the
button, and leave after 10 seconds of being seen, or once sound is on.

### The web charges
Behind the glass the web goes from faint to a lit, denser net with glowing joints as the
unread count climbs, as in the reference. About ten राम and ॐ
(six on phones) stream in from the sides and top to the inbox, faster as the blow nears. They replace
the ones that sat still on the joints, so the count stays low.

### A shankh announces Hanuman Ji
As he drops onto the journey, one soft conch call sounds: synthesised like the other effects, quieter
and longer than the battle conch, only with sound on, and at most once every eight seconds.

### Phones get both journey texts
Portrait screens used to drop the second text of each panel. Both now share one spot: the first leaves
with the old page and the second arrives with the new one, so nothing gets taller. The footnote sits
above the card there, out of the flight's way.

### Light first on the journey
The journey opens as the reference's does: the light line is drawn from the left on an empty screen,
and the content follows in order (heading word by word, left copy, card, the before-to-after wipe,
then the right copy), all scrubbed by scroll. Here the light carries the Gada, which leaves it for
Hanuman Ji's hand. The second panel arrives the same way as he flies out to it.

### Loading screen
A ring around ॐ covers the page until the Gada is on screen (8 s at most). It is written into
`index.html` so it shows from the first paint. No stand-in Gada is shown while loading: swapping
one model for another on screen looked broken. The SVG Gada is for WebGL failure only.

### Cards open with a snapshot
A work card opens behind the same aperture as a navbar jump. The aperture is a popover so it can
cover the dialog. Gallery styles are scoped to `.showcase-track` because the dialog lives inside
the same section.

### Shatter in depth
The pieces are projected through a small 3D camera (`src/storm/space.ts`): they turn on all axes, show
their cut edges, catch glints, and a few large ones pass close by out of focus, as in the reference.
Still 2D canvas, so the page keeps a single WebGL context.

### Work gallery
After the journey, shipped work drifts sideways for ever (55 px a second), as the reference's
"Made with" gallery does, so nobody has to scroll through every card to move on. It can be dragged,
swiped or wheeled either way; the drift stops meanwhile and returns 1.2 s after the row has come to
rest, and also waits while a card is open or has keyboard focus. With reduced motion it is a plain
row. Entries live in `src/data/showcase.ts`, chosen from the owner's project index;
screens are captures of the products in `public/work/` (Loom Stay shows the app's home screen). The detailed Projects section stays: it is the longer list, two
cards abreast to leave the Gada its side, each opening large in the same way as a gallery card.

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

## Project pages are real files

The build writes `work/<id>/index.html` for each project. The live site is served by nginx, which
does not apply the rewrites in `vercel.json`, so a rewrite alone leaves those addresses missing.

## Every button leads to Contact

No button opens a mail app by itself: a website cannot tell whether one is set up. Each leads to
Contact, carrying a message that fits it ("Get in Touch" carries none), and the Email card there opens
it filled in.

## A free plot in the work grid

The work grid ends on an empty plot, "Your app", which leads to Contact with a message ready. It is in
the grid only, not in the drifting gallery. Every project card now has its own page.
