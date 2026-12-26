# Narration — I Audited Six Muse Skills and Installed Three

English, 10 slides, ~155s estimated (TTS duration is the master clock).

| # | Slide | Est. start | Narration |
|---|---|---|---|
| 1 | I Audited Six Muse Skills and Installed Three | 0s | Six Muse skills were making the rounds, with the usual pitch: clone and go. I do not clone and go. A skill is instructions, and sometimes code, running on my machine. So I read all six first, and installed three. |
| 2 | Six skills, one morning of reading | 16s | The six were muse-xkit, Agent Reach, muse-skill-manager, muse-active-learning, muse-video-prompt, and awesome-muse-skills. Agent Reach was already installed since October. The other five were new to me. |
| 3 | muse-xkit: read X with no cookies | 26s | First install: muse-xkit. It reads public X posts with no API key, no login, and no cookies. One Python file, about four thousand nine hundred lines, standard library only. I wrapped it so the optional paid channels are forced off. Then I tested it live: a search returned four real posts in about fifteen seconds, and reading one post took one point one seconds. |
| 4 | muse-skill-manager: honest unknowns | 51s | Second: muse-skill-manager. A read-only inventory script, about two hundred ninety lines. It scans every skill and reports size, scripts, and health. Where it has no data, like usage frequency, it says unknown instead of inventing a number. That restraint is why I trusted it. |
| 5 | muse-video-prompt: strip the defaults | 68s | Third: muse-video-prompt. A six-part workflow for generated video, with a thirty-eight line frame extractor and no network access. But it carried the author's personal defaults, so I stripped those out. A borrowed skill should not change how my assistant talks to me. |
| 6 | Two rejections, two different reasons | 84s | Two did not make it. muse-active-learning duplicates memory I already have, and wants a wide global routing rule. And awesome-muse-skills claims three thousand four hundred sixty-one skills. A catalog is a search index, not an installer. |
| 7 | Agent Reach stays — xkit fills its gap | 98s | Agent Reach stayed. It has run since October fourth, in an isolated environment, with no login channels configured. xkit now covers the X reading gap it left open, without cookies. The two tools overlap less than the pitch suggests. |
| 8 | 72 skills on this machine | 114s | Then the full count. Seventy-two skills in total. Fifty-nine built in, thirteen custom. Seventy green, two yellow, and both yellows were built-in skills flagged only for size. Nothing of mine was flagged. |
| 9 | An inventory you can actually query | 126s | I turned that inventory into a dashboard, and published the thirteen custom skills in a public GitHub repo: robertluwang, slash, muse-custom-skills. Scanned for secrets first. Only mentions, no values. |
| 10 | Read the code first. Boring is the point. | 138s | The rules are boring, and that is the point. Read the code first. Pin the commit you audited. Strip personal defaults. Treat catalogs as indexes. Three installs, two rejections, one keep. The full audit trail is on the blog, link in the description. |
