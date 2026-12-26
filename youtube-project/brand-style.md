# Brand style — Hands-On AI

I want my videos to look like a well-set printed page that learned to move: warm paper, black ink, one red seal. Not a neon dashboard, not a slide deck with a gradient. If a frame would still read well printed in black and white with one red stamp, it is on brand.

## Palette

| Role | Colour | Use |
|---|---|---|
| Warm paper | `#F4EDE1` | Default background; the page everything sits on |
| Ink | `#1A1714` | Display type, body type, rules and diagrams |
| Vermillion seal | `#C73E2E` | The one accent: seal stamp, key number, active element |
| Deep teal | `#14524A` | Secondary accent: links, secondary series in a chart, 'works' states |
| Muted gold | `#C9A227` | Tertiary accent: highlights, markers, small ornaments |

Rules I hold myself to:

- One locked palette per episode. I do not recolour scenes to signal a new chapter; the seal and the type do that.
- Vermillion is scarce. One seal, or one vermillion element, per scene. If everything is red, nothing is.
- No blue-purple gradients, no glassmorphism, no glow. That look reads as generated filler, and it is the fastest way to make careful work look careless.
- Dark scenes invert to ink `#1A1714` backgrounds with paper type, keeping the same accents. I alternate paper and ink for rhythm, not decoration.

## Typography

- **Display:** a huge serif for the one idea of the scene — the number, the verdict, the tool name. It should be readable from across the room and unmistakable in a thumbnail.
- **Micro-labels:** a clean sans, small, uppercase, letter-spaced, for kickers, units, file names, and footnotes.
- **Type scale at least 3:1** between the display line and its supporting type. Equal-weight bullets are what I am designing against.
- Eight words or fewer of display text on screen at once. The narration carries the sentence; the frame carries the point.
- Code and commands sit in a monospace block on ink, with placeholders such as `YOUR_OPENROUTER_API_KEY` — never a real key, token, or account detail.

## Layout grid

- 1920×1080 canvas, generous margins (about 120 px sides), content kept above the caption band in the bottom ~150 px.
- One focus per scene. One diagram, one number, or one object — never a dashboard of competing panels.
- Storyboard-first: I write the storyboard row (time, object, action, camera, on-screen text) before I animate anything. If a scene cannot be described in one row, it is two scenes.
- Real evidence where it counts: an actual terminal line, config excerpt, or render, framed plainly on paper, beats a decorative mock-up.

## The red seal

My signature motif is a vermillion seal stamp — a small square stamp with a white character or mark, pressed onto the paper. I use it to open an episode, to mark a verdict ('installed', 'rejected', 'free — actually free'), and to close. It lands with a short press-and-settle, never a spin or a bounce. One seal per scene, placed like a signature, not confetti.

## Motion grammar

I borrow two vocabularies and keep them disciplined: huashu-art-motion's art-direction rules (concrete-object opening, one palette, one focus, storyboard-first) and a named-move vocabulary in the spirit of motion-prompt, so I can ask for a move by name and get the same move every time.

- **Concrete opening.** No title card. I open on an object or a result — a rendered phone that does not exist, a brush and a seal, a bill for $3.99 — then explain.
- **Kinetic type:** keywords enter in 0.3–0.4 s with an exponential ease and a spring settle, exit in 0.18 s, and hold at least 0.5 s so the eye can read. Enter slow, exit fast, hold.
- **Camera as punctuation:** a slow push for transitions, a punch only for a reveal or a key number, and go-and-return when I need to show a detail and come back. While the viewer is reading, the camera is perfectly still.
- **Build in narration order.** Elements appear as I name them; the active element carries the vermillion accent, finished elements settle to ink.
- **Before / after** for design claims: same content, plain treatment versus art-directed, side by side. It is the most honest shot I know.

## Thumbnails

1280×720, designed as a poster, not a screenshot:

- Paper or ink background from the palette, one huge serif line (three to five words), one vermillion seal or accent.
- One concrete object or number, large. No collage, no arrows-and-circles clutter, no shocked face.
- Text stays legible at small size: if I cannot read it at 10% zoom, I cut words, not size.
- The thumbnail and the opening frame share a motif, so clicking feels like turning the page, not changing the subject.

## Intro and outro

- **Intro (under 3 seconds):** the concrete object, the seal presses in, the episode's one-line promise in display type. No logo sting, no music swell over a blank card.
- **Outro:** the verdict restated in one line, the seal, and where the written guide lives (this repository and the blog post, linked in the description). I end on the useful thing, not on a plea.

## Captions

- White text on a dark translucent bar, low in the frame, short cues split from the narration.
- The same cues ship as an SRT file, so viewers can turn captions off, search them, or read along.
- Nothing important lives in the caption band; diagrams and code stay above it.

## Voice

I narrate with Microsoft Edge TTS, voice `en-US-AndrewNeural`, generated per segment so each scene's timing locks to its own narration. It is a synthetic voice and I do not pretend otherwise — the description credits it. Per-segment audio is also what makes the hold-frame render in [workflow.md](workflow.md) possible: I always know exactly how long each scene must hold.

## What I avoid

Blue-purple gradient slop, stock-photo backgrounds, equal-weight bullet slides, decorative 3D that proves nothing, numbers I did not measure, and any frame that needs the narration to explain what it is showing. If the frame does not carry its point silently, I redesign the frame.
