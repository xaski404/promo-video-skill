"""Generate voice-over clips with ElevenLabs (one MP3 per scene segment) plus timing data.

Usage:  python3 voiceover.py script.json [segment_key ...]
script.json:
{
  "voice_id": "nPczCjzI2devNBz1zQrb",          # e.g. Brian (male, ad/narration)
  "model_id": "eleven_multilingual_v2",
  "language_code": "pl",
  "segments": [ {"key": "intro", "text": "Twoja Firma."}, ... ]
}
Writes public/vo/<key>.mp3 and src/vo.json ({key: {dur, speechEnd, text, words}}).
Pass segment keys to regenerate only those clips.

API key: read from ELEVENLABS_API_KEY. In Claude Code cloud sessions the key is
usually injected by the network proxy - then set ELEVENLABS_API_KEY=proxy-injected.
The key needs the "Text to Speech" permission. Never paste keys into chat.
"""
import base64
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request

cfg = json.load(open(sys.argv[1], encoding="utf-8"))
only = set(sys.argv[2:])
key = os.environ.get("ELEVENLABS_API_KEY")
if not key:
    sys.exit("Set ELEVENLABS_API_KEY (or 'proxy-injected' when a proxy adds the real key).")

os.makedirs("public/vo", exist_ok=True)
try:
    out = json.load(open("src/vo.json", encoding="utf-8"))
except Exception:
    out = {}

segs = cfg["segments"]
texts = [s["text"] for s in segs]


def words_from_alignment(al):
    """Turn character timings into word start/end times (seconds)."""
    chars, starts, ends = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    words, cur, ws = [], "", None
    for c, s, e in zip(chars, starts, ends):
        if c.isspace():
            if cur:
                words.append({"w": cur, "start": ws, "end": prev_end})
            cur, ws = "", None
        else:
            if not cur:
                ws = s
            cur += c
            prev_end = e
    if cur:
        words.append({"w": cur, "start": ws, "end": prev_end})
    return words


for i, s in enumerate(segs):
    if only and s["key"] not in only:
        continue
    body = {
        "text": s["text"],
        "model_id": cfg.get("model_id", "eleven_multilingual_v2"),
        "language_code": cfg.get("language_code", "pl"),
        "voice_settings": cfg.get("voice_settings", {"stability": 0.5, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True}),
        # neighbouring text keeps intonation continuous between clips
        "previous_text": texts[i - 1] if i else None,
        "next_text": texts[i + 1] if i + 1 < len(texts) else None,
    }
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{cfg['voice_id']}/with-timestamps?output_format=mp3_44100_128"
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "xi-api-key": key})
    try:
        d = json.load(urllib.request.urlopen(req))
    except urllib.error.HTTPError as e:
        sys.exit(f"{s['key']}: HTTP {e.code} {e.read()[:300]!r}")
    mp3 = f"public/vo/{s['key']}.mp3"
    open(mp3, "wb").write(base64.b64decode(d["audio_base64"]))
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]))
    al = d.get("alignment") or {}
    words = words_from_alignment(al) if al else []
    out[s["key"]] = {"dur": round(dur, 3), "speechEnd": round(words[-1]["end"], 3) if words else dur, "text": s["text"], "words": words}
    print(f"{s['key']}: {dur:.2f}s, {len(s['text'])} chars")

json.dump(out, open("src/vo.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("total chars:", sum(len(t) for t in texts))
