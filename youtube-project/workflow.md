# Workflow — how I make an episode

I make video as code. The script, storyboard, scenes, captions, and assembly are all text and code I can diff and re-render, which means a wrong number is a one-line fix, not a re-shoot. This is the pipeline behind the videos in [previous/](previous/), and the one I use for the guide episodes in the [roadmap](README.md).

## The pipeline

### 1. Script

I start from the written guide and cut it down to what only video can show: the result, the one surprising step, the cost, the verdict. Roughly 150 words a minute of narration; a 75–95 second episode is about 200–240 words. I write numbers as words in the script ('three thousand four hundred sixty-one') so the voice reads them naturally, and keep the digits for the screen. Template: [templates/episode-script.md](templates/episode-script.md).

### 2. Storyboard

One row per scene before any animation: time, object, action, camera, on-screen text (eight words or fewer). One focus per scene, type scale at least 3:1, palette locked — the rules in [brand-style.md](brand-style.md). If the storyboard reads clearly as a table, the episode will read clearly as a film. Template: [templates/storyboard.md](templates/storyboard.md).

### 3. Narration (TTS)

Microsoft Edge TTS, `en-US-AndrewNeural`, one audio file per segment. The narration duration is the master clock: scene lengths come from the audio, never the other way round. Caption cues are split from the same text and weighted inside each segment's exact duration, then burned in and shipped as SRT.

### 4. Scenes: Remotion or HyperFrames, hold-frame style

I pick the renderer per segment:

- **Remotion** (React, frame by frame) for precision diagrams, counters, and kinetic type.
- **HyperFrames** (HTML/GSAP, seeked frame by frame) for motion-design-led scenes.
- **Blender** headless (Cycles on CPU) when a scene needs a real 3D hero render; Three.js when a fast, stylized turntable is enough.
- **ffmpeg** for everything else: cutting, holding, mixing, encoding.

The speed trick I rely on is the **hold-frame hybrid**: I render only the build-up frames of each scene — the 0.3–0.4 s where type enters and the camera moves — and let ffmpeg hold the finished frame under the narration for the rest of the segment. Most of a scene is a still page being read; rendering every held frame is paying full price for a photograph.

### 5. Assembly

ffmpeg assembles segments, burns captions (white on dark, low), mixes narration, and loudness-normalizes to about −16 LUFS. Output is 1920×1080, H.264/AAC — 24 fps for diagram-led episodes, 30 fps when the source material is screen capture or 3D.

### 6. Review and publish

I watch the assembled cut once at full size and once as a contact sheet of scene frames, checking that every number on screen matches the guide, captions do not cover content, and the thumbnail reads at small size. Then I publish with the metadata from [templates/metadata.md](templates/metadata.md): title, description with the guide and blog links, chapters, tags, SRT, and thumbnail. The episode's script, storyboard, metadata, SRT, and thumbnail are filed under `previous/` so the next episode starts from evidence, not memory. Video files themselves stay out of git; the YouTube link is the archive copy.

## Timings I measured on my machine

My rendering machine has no GPU, so CPU rendering is the honest limit and these numbers are what that actually costs:

| Production | Length | End-to-end time | Notes |
|---|---|---|---|
| 32 Video Skills fast demo (hold-frame hybrid) | 75 s | **~6 minutes** | Only 360 Remotion build-up frames rendered at 24 fps; ffmpeg held each scene under the narration |
| Same material, full-length Remotion render | 139 s | 12 m 44 s render alone | Every frame rendered; the cut I chose not to publish |
| huashu-art-motion demo | 94 s | **~11 minutes** | Art-directed scenes, hold-frame assembly, captions burned in plus SRT |

The lesson I plan around: a diagram-led episode of 75–95 seconds is a ~6–11 minute production once the script and storyboard are locked. The writing is the slow part, and it should be — the render is just arithmetic.

## Rules I keep

- Audit, pin, demo, then sync: any tool or skill that enters the pipeline is read first, pinned to the version I checked, and proven in a demo before it becomes part of how I work.
- Placeholders only for keys and tokens, in scripts, scenes, and descriptions alike.
- No number on screen that I did not measure or read in the tool's own documentation.
- If a 'free' route costs money, that becomes part of the episode, not a footnote.
