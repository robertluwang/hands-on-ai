# Narration — Muse video workflow and skills review

Voice: Edge TTS en-US-AndrewNeural, per-segment. Words: 317. Target 2:00–2:30.

## 1. Hook (32 words)

One hundred four skills. Three renderers. One pipeline. This is how Muse makes video as code on my machine — and two published videos already prove the workflow works end to end.

## 2. Inventory map (31 words)

Of forty-five custom skills, thirty-two are video-relevant. They sit in four groups: pipeline, renderers, 3D, and vocabulary. Every community skill is pinned to an audited commit — no blind pulls, ever.

## 3. Architecture (29 words)

The architecture is layered. Explain-video is the outer workflow. HyperFrames, Remotion, Blender, and Three.js render segments. FFmpeg cuts and encodes. The real question is: where does the cut live?

## 4. Deck vs dynamic edit (34 words)

Version one recorded an HTML deck: two minutes thirty-three. Version two used a dynamic edit — ten segments, each with its own visual source and narration. It was judged much better, in one day.

## 5. Renderer face-off (31 words)

HyperFrames seeks a paused GSAP timeline frame by frame. Remotion makes every frame a React function. FFmpeg assembles finished segments fast. Motion design, precision charts, or speed — pick per segment.

## 6. Speed bars (31 words)

Determinism costs time. Blender Cycles took about twenty-two seconds per frame. Three.js took about one point three. A HyperFrames rebuild took twelve minutes four. This Remotion demo? Ninety seconds for six.

## 7. 3D lane (32 words)

In the 3D lane, Blender is the hero: realistic, headless, CPU only. Three.js is the sprinter: stylized turntables, roughly sixteen times faster. Hero realism or fast diagram — never both by accident.

## 8. Safety fences (33 words)

Safety fences come first. Telemetry off. No floating latest installs. Remotion is free for teams up to three. Media-use is excluded, secret scans stay clean, and sync happens only after a demo impresses.

## 9. Honest limits (31 words)

Honest limits: no GPU, so Eevee fails headless. Chrome downloads stall through the proxy, so Playwright Chromium renders instead. Caption overlap and loudness fixes are still owed on the HyperFrames trial.

## 10. Close (33 words)

So the rule is simple: audit, pin, demo, then sync. One hundred two skills are public; two stay gated. The pipeline is code — diff it and re-render it when a number changes.
