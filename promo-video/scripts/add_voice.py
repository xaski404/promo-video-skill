"""Put voice-over clips (and optional music) onto an existing video file - no Remotion source needed.

Usage: python3 add_voice.py placement.json
placement.json:
{
  "video": "film.mp4",
  "output": "film_lektor.mp4",
  "clips": [ {"file": "public/vo/intro.mp3", "start": 0.6}, {"file": "public/vo/home1.mp3", "start": 9.2} ],
  "music": {"file": "music.mp3", "volume": 0.12},      # optional, looped, ducked under the voice
  "voice_volume": 1.0
}
Starts are in seconds. Prints a warning when a clip runs into the next one or past the end of the video.

Helper to plan starts:  python3 add_voice.py --scenes film.mp4
prints detected cut times (scene changes) - anchor each voice clip shortly after a cut / highlight.
"""
import json
import subprocess
import sys


def dur(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]))


if sys.argv[1] == "--scenes":
    # Score every frame and keep the strongest changes (works for hard cuts and soft fades/slides).
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", sys.argv[2], "-an", "-vf", "select='gte(scene,0)',metadata=print:key=lavfi.scene_score", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    pts, scores = [], []
    for line in out.splitlines():
        if "pts_time:" in line:
            pts.append(float(line.split("pts_time:")[1].split()[0]))
        elif "scene_score=" in line and len(scores) < len(pts):
            scores.append(float(line.split("scene_score=")[1]))
    peaks = sorted(zip(scores, pts), reverse=True)
    picked = []
    for s, t in peaks:
        if s < 0.015 or len(picked) >= 20:
            break
        if all(abs(t - p) > 1.5 for _, p in picked):
            picked.append((s, t))
    print("video length:", round(dur(sys.argv[2]), 2), "s")
    print("biggest visual changes (s):", ", ".join(f"{t:.2f}" for _, t in sorted(picked, key=lambda x: x[1])))
    print("tip: also export a frame every 2 s to see what is on screen:  ffmpeg -i VIDEO -vf fps=1/2,scale=480:-1,tile=6x6 -frames:v 1 sheet.jpg")
    sys.exit()

cfg = json.load(open(sys.argv[1], encoding="utf-8"))
vlen = dur(cfg["video"])
clips = sorted(cfg["clips"], key=lambda c: c["start"])
for i, c in enumerate(clips):
    end = c["start"] + dur(c["file"])
    nxt = clips[i + 1]["start"] if i + 1 < len(clips) else vlen
    if end > nxt:
        print(f"WARNING: {c['file']} ends at {end:.2f}s, after next start/end {nxt:.2f}s - shorten the text or move it")

inputs = ["-i", cfg["video"]]
filters = []
labels = []
for i, c in enumerate(clips):
    inputs += ["-i", c["file"]]
    ms = int(c["start"] * 1000)
    filters.append(f"[{i + 1}:a]adelay={ms}|{ms},volume={cfg.get('voice_volume', 1.0)}[v{i}]")
    labels.append(f"[v{i}]")
filters.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0[voice]")
final = "[voice]"
if cfg.get("music"):
    m = cfg["music"]
    inputs += ["-stream_loop", "-1", "-i", m["file"]]
    mi = len(clips) + 1
    filters.append("[voice]asplit=2[vo][sc]")
    filters.append(f"[{mi}:a]volume={m.get('volume', 0.12)}[mus]")
    filters.append("[mus][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[duck]")
    filters.append("[vo][duck]amix=inputs=2:normalize=0[mix]")
    final = "[mix]"
filters.append(f"{final}alimiter=limit=0.89[out]")

cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filters),
       "-map", "0:v", "-map", "[out]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", f"{vlen:.3f}", cfg["output"]]
subprocess.run(cmd, check=True)
print("written", cfg["output"])
