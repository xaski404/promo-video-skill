---
name: promo-video
description: Make a polished promo / product-demo video of a website or web app with Remotion — browser-window walkthrough with camera moves, spotlight highlights, callout bubbles, animated cursor, typing/counting animations, laptop/tablet/phone mockups, intro and outro — with an ElevenLabs voice-over (stock or cloned voice) synced to the scenes, background music and restrained sound effects, and optionally real recordings (e.g. voicebot calls) with a live transcript. Use when the user asks for a promo video, demo video, "montaż", walkthrough of their site/app, voice-over / "podłożenie głosu" for a video, or wants to polish an existing demo video.
---

# Promo video of a website (Remotion + Playwright + ElevenLabs)

Pipeline: **plan → capture screenshots → storyboard with coordinates → (voice-over) → build scenes → QA stills → render**.
Everything lives in one Remotion project. The template in `template/` is a working project
(a generic business site — placeholder texts); copy it and adapt texts, coordinates, colors and fonts.

## Fast modes — pick the shortest path and keep the user's work to approvals

| User gives | You do | User only |
|---|---|---|
| **Just a URL** | Everything below (capture → storyboard → build → stills → render; voice if wanted) | Approves storyboard (and script) |
| **An existing video file without sound** | Mode B below — no Remotion needed | Approves script, listens |
| **An existing Remotion project** | Read `Video.tsx`/scenes, write the script per highlight/scene, generate voice, sync with `plan()`, render | Approves script |

Speed rules:
- Ask all decisions in ONE message up front (length 16:9/9:16, pages/features, voice gender+style, CTA, music yes/no).
  If the user says "decide yourself", use defaults: 16:9, 70–90 s, male ad voice Brian, CTA = phone/link from the site, no music.
- Never wait between steps you can do yourself; stop only for storyboard/script approval (and skip even that if the user said so).
- Render QA stills first (seconds), the full video once.
- Fix feedback with targeted edits / single-clip regeneration, not a rebuild.

### Mode B — voice-over for an existing rendered video
1. Inspect: `ffprobe` (length, audio?), `python3 add_voice.py --scenes film.mp4` (biggest visual changes),
   and a frame sheet every 1–2 s (`ffmpeg -i film.mp4 -vf fps=1/2,scale=480:-1,tile=6x6 -frames:v 1 sheet.jpg`).
   Look at the sheets and write down what is on screen from–to (seconds). Also check `format_tags` (e.g. "Made with Remotion").
2. Write the script per on-screen segment, sized to the segment (≈14 chars/s spoken Polish), facts only from what is visible.
3. Generate clips with `voiceover.py`, then write `placement.json` (each clip starts ~0.3 s after its segment begins)
   and run `python3 add_voice.py placement.json` → video copied untouched, voice (+ optional ducked music) mixed in.
4. Read the warnings: a clip that overlaps the next one or the end needs a shorter text (regenerate that key only).
   Spot-check frames at clip starts. The picture cannot stretch in this mode — fit the words to the picture.

## 0. Ask / decide first (Mode A — from a URL)
- URL (or local dev server) and which pages/features matter most. Target length: 60–90 s.
- Audience and main message, call to action at the end (phone, link, "zarezerwuj").
- Voice-over? If yes: language, voice (male/female, calm "ad" vs energetic), and an ElevenLabs
  API key with **Text to Speech** permission. Never ask the user to paste a key into chat —
  use a secrets form / env var. In proxied cloud sessions the key is injected; use `ELEVENLABS_API_KEY=proxy-injected`.
- Music? (User's own file, or none.)

## 1. Setup
```bash
cp -r <skill>/template my-promo && cd my-promo
cp <skill>/scripts/* .   # run all scripts from the project root so they find its node_modules
npm install            # pins Remotion 4.0.479 and TypeScript 5
npm install playwright # for capture (or use a preinstalled one)
```
Gotchas learned the hard way:
- **TypeScript must be 5.x.** TypeScript 7 breaks Remotion's bundler (`Cannot read properties of undefined (reading 'readFile')`).
- If Remotion cannot download Chrome (offline/sandbox), set `CHROME_PATH` to an existing headless Chrome,
  e.g. Playwright's `chrome-headless-shell`.
- Keep all Remotion packages on the **same exact version**.

## 2. Capture the site
Write a config like `capture.example.json` and run `node capture.js capture.json`.
It produces desktop (1440 css px, 1.5x), tablet (820, 2x) and mobile (390, 2x) full-page screenshots,
first-screen shots, and `boxes.json` with element rectangles (CSS px, desktop page coordinates).
- It clicks cookie banners (configure `cookieButtons`). Banners that appear late are a common miss —
  check the screenshots.
- It scrolls the page first so lazy images and scroll animations render.
- Watch the "requests failed for hosts" warning: images from blocked/slow hosts come out broken —
  allow the host or skip that page.
- For interactive states (e.g. a different menu tab), take an extra clipped screenshot after clicking
  and cross-fade it as an overlay in the video.
- **Always look at the screenshots** (make a downscaled overview) and verify/adjust box coordinates by
  drawing them on the image. Auto-found boxes are often off.

## 3. Plan the storyboard
One row per scene: duration, what is on screen, camera target, highlight rectangle, callout title/body,
voice line. Proven structure:
1. Intro 4 s — name/logo, letter animation over a blurred hero photo.
2. Hook 4–6 s — 2–3 questions the customer has + one pill with the answer.
3. Main page tour 25–30 s — one continuous browser shot: 5–6 highlights, cursor clicks a real control.
4. 1–2 subpages, ~10 s each (slide transition between them).
5. Devices 8–10 s — laptop + tablet + phone, each scrolling its own viewport screenshot.
6. Outro 6 s — logo, contact/CTA, URL.
Rule: one message per highlight; callout title ≤ 4 words, body ≤ 12 words; facts only from the site.

## 4. Build scenes (template components)
- `Tour.tsx` → `PageTour`: browser frame + full-page screenshot moved by a **camera**: keyframes
  `{f, x, y, w}` in page CSS px (w = visible page width → zoom). Plus `highlights`
  (`{from, to, rect, title, body, side}` → dimmed overlay with a accent-ringed hole + callout),
  `cursor` keyframes + `clicks`, `overlays` (cross-faded screenshots for UI state changes),
  `timeMap` (time-warp for voice sync, see 6).
- `Scenes.tsx` → `Intro`, `Questions`, `Devices` (CSS-drawn laptop/tablet/phone frames with
  scrolling screenshots), `Outro`. Replace the texts.
- `theme.ts` → colors and fonts. Use the site's own fonts: download the `.woff2` files it loads
  (check network requests) into `public/fonts/`, register them with `unicode-range` for latin and
  latin-ext subsets (otherwise Polish letters fall back).
- `Video.tsx` → `TransitionSeries` of scenes (fade / slide, 18 frames) and timing.
Animate only from `useCurrentFrame()` (`interpolate`, `spring`) — never CSS transitions.

## 5. Voice-over (optional)
- Write the script per segment, anchored to highlights. Spoken Polish ≈ 13–15 characters/second.
  Write numbers as words ("pięćset dziewięćdziesiąt dziewięć złotych"). 60–90 s ≈ 900–1300 chars of credits.
- Show the script to the user for approval before generating (it costs credits).
- `python3 voiceover.py script.json` → `public/vo/*.mp3` + `src/vo.json`
  (duration, speech end, per-word timings). Regenerate single clips by passing their keys.
- The script uses the `with-timestamps` endpoint and `previous_text`/`next_text` for smooth intonation.
- Default male ad voice: Brian `nPczCjzI2devNBz1zQrb`; alternatives Adam `pNInz6obpgDQGcFmaJgB`,
  George `JBFqnCBsd6RMkjVDRZzb`. Model `eleven_multilingual_v2` with `language_code`.

## 6. Sync picture to voice
`Video.tsx` has `plan({keys, anchors, end})`: each clip starts at its anchor frame (where its highlight
begins); if a clip is longer than the gap to the next anchor, later anchors are pushed back and the scene
gets longer. It returns `starts` (where to put `<Audio>` in a `<Sequence>`), `dur` (scene length) and a
`timeMap` that `PageTour` uses to stretch camera/highlight/cursor timing to match. Non-tour scenes take
`dur` as a prop so their fade-outs follow. Word timings in `vo.json` can drive exact reveals or captions.

## 7. QA and render
```bash
CHROME_PATH=... COMPOSITION_ID=Promo node render.mjs stills 60 300 600 900   # check in a contact sheet
CHROME_PATH=... COMPOSITION_ID=Promo node render.mjs video out/promo.mp4
```
Check: no cookie banners/broken images, highlights land on the right element, callouts don't cover the
highlighted thing, texts fit, no ghost text from blurred backgrounds (blur ≥ 18 px), the voice line matches
what's on screen at that moment (sample frames at voice start times — `ffmpeg -af silencedetect` lists them),
audio peaks below −1 dB. You cannot listen in a sandbox — ask the user to check pronunciation.


---

# Lessons from real projects (read before building)

## A. Voice: choice, cloning, pronunciation
- **Let the user pick by ear.** Generate the SAME sentence with 8–13 voices into one file with 1.3 s gaps
  and a timestamp list (`ffmpeg -f concat`). You cannot hear — the user decides. Good natural Polish male:
  Chris `iP95p4xoKVk53GoZ742B` (casual, "no AI feel"); Brian `nPczCjzI2devNBz1zQrb` (deep ad voice).
  Compare `eleven_multilingual_v2` vs `eleven_v3` on 2–3 favourites.
- **Cloned voice of the user** needs a paid plan (Instant Voice Clone ≥ Starter; API returns
  `ivc_not_permitted` on free). A clone made from an English recording speaks Polish with an accent —
  recommend a new Instant clone from 1–3 min (better 4–5 min) of natural Polish speech, recorded close to the phone
  in a quiet room. Provide the user with ready reading texts (tutorial tone, storytelling, ad tone).
- **Credits run out.** Free plan = 10k chars/month; a 2-min film + experiments eats it. Check the error
  `quota_exceeded`; never leave a film with mixed voices — keep partial clips aside and restore a consistent set.
- **Pronunciation = write it phonetically in the TTS text only** (screen text stays correct):
  "mObywatel" → "em Obywatel", "Retell AI" → "Ritel ej aj", "n8n" → "en osiem en", numbers in words.
- **Pacing:** `<break time="0.5s" />` between sentences, `voice_settings.speed` 0.85–0.92 for a slower hook,
  `stability ~0.35, style ~0.6` for a more energetic start; play the hook ~1.25–1.4× louder.
  To slow ONE phrase without regenerating: cut it with ffmpeg, `atempo=0.78`, add 0.25 s silence around,
  and remap the word timestamps (keep on-screen text synced to `words[].start`).
- Drive text reveals from word timestamps (`with-timestamps` → `words`), not from character ratios.

## B. Real recordings inside the film (voicebot calls, interviews)
- Keep the original audio of the recording; **no narration, music or effects under it** (user requirement).
- Transcribe with ElevenLabs STT (`POST /v1/speech-to-text`, `model_id=scribe_v1`, `diarize=true`,
  `timestamps_granularity=word`) to get speakers + word times.
- Cut at word boundaries and check what comes right after: an old narrator starting 0.3 s later will
  leak in ("old voice at 0:34") — end the cut between words, 40–80 ms fade.
- Shorten only dead air (gaps > 1 s → ~0.7 s); never cut words. Say "skrócone na potrzeby demo" on screen.
- Normalise: `highpass=f=80,loudnorm=I=-20:TP=-2:LRA=11` (narration sits ~−22 LUFS).
- Visual: phone mock-up with call timer + speaking indicator, and a live transcript panel where bubbles
  ("Agent AI" / "Klient") reveal word by word from the STT timings.

## C. Music and sound effects
- No paid music API? Generate a 30 s bed with `/v1/sound-generation` and loop it with ffmpeg.
- **High-pass the bed** (`highpass=f=170:poles=2` twice): the generated kick drum otherwise sounds like
  "someone banging a broom on the ceiling" in pauses.
- **Never use `<Audio loop volume={(f)=>...}>`** — Remotion restarts the volume callback's frame every loop
  iteration, so ducking/silencing lands at wrong times. Pre-render one continuous file
  (`ffmpeg -stream_loop N -i loop.mp3 -t <film length>`) and use a plain `<Audio>` with a global-frame callback.
- Ducking: ~0.07 under narration (10–12 frame ramps), ~0.16 elsewhere, **0 under real recordings**
  (ramp out before, back in only after the next scene starts), lift in the outro, fade out at the end.
- Be stingy with SFX: cursor clicks + typing are good; a pop on every callout and a whoosh on every fade
  are too much (users asked to remove them). One chime for 1–2 key moments, one riser before a big moment.
- Verify the mix, don't guess: `ebur128`/`volumedetect` per segment; in silent gaps of a real recording the
  film must be as quiet as the original (≈ −70 dB) — compare residuals.

## D. Animations that sell the product
- Typing into inputs: a `pageLayer` (CSS-px layer inside the page) covers the placeholder with a white box
  and types the text with a blinking caret; cross-fade to the "after submit" screenshot on the click frame.
- Streaming chat answers: white strips over each answer line retract left→right.
- Counting amounts: cover the number and count up with an ease-out, then reveal the real screenshot.
- Disable `position: sticky` and hide toasts before full-page captures, otherwise states don't align.
- Clean recreations (calendar card, sheet row, lead form) are crisper than blurry 720p screenshots, but
  they can look like mock-ups — offer a hybrid with 2–3 s of the real (masked) screenshot as proof.

## E. Privacy and honesty
- Mask personal phone numbers/e-mails (use `+48 600 000 000`), never show API keys, avoid real people's data.
- Don't put numbers that may stop working (demo hotlines, temporary URLs) into films meant to live long.
- Add a short disclaimer for prototypes ("dane fikcyjne", "nie jest oficjalną usługą …").

## F. Deliverables
- Full HD master (`crf 18`), YouTube copy (`crf 21`, `-movflags +faststart`), and a phone/Messenger copy
  under 25 MB (two-pass `-b:v 1000k -maxrate 1300k`, `yuv420p`, AAC 128k).
- YouTube description with chapters: first `0:00`, each chapter ≥ 10 s (merge short scenes).
- Keep earlier versions; name new ones `_v2`, `_v3`… and say what changed.

## G. Working with the user
- Answer in the user's language (Polish), short and concrete; no recap walls.
- When rendering takes minutes, say how long and why; send the first finished file immediately.
- Ask before anything irreversible; don't change the user's code/site when they only asked for the film —
  work on a copy of the project.
