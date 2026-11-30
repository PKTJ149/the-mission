#!/bin/sh
# One command: SmartPLAY "7 days", keynote cut (Dark Tech Keynote, 1080×1920, 24 fps, 61 s).
#   sh build.sh         voice → events → score, foley, mix → picture → master → subtitles, poster
#   sh build.sh sound   stop after the mix
# Artwork from the Figma storyboard lives in figma/ (exported with tools/figma_to_html.py + tools/figma_shot.mjs).
# Needs the Lemo-Opuscar library (LIB) with its core tier. The voice is the recorded take in ../film/assets/voice/ (ms-01 … ms-09).
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB; export DUR=61.0
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"; NAME=smartplay-missions-keynote; FPS=24; SIZE=1080x1920
mkdir -p "$HERE/out" "$HERE/vo" "$HERE/music"
for f in "$HERE"/../film/assets/voice/ms-0*.mp3; do ffmpeg -v error -y -i "$f" -ar 48000 -ac 1 "$HERE/vo/$(basename "$f" .mp3).wav"; done   # vo/timeline.json holds the start of each line
cd "$LIB"
node core/render/events.mjs "$HERE" --size $SIZE --out "$HERE/out/events.json"
"$PY" -I "$HERE/audio/compose.py" > "$HERE/out/compose.log" 2>&1
"$PY" -I "$HERE/audio/foley.py" "$HERE/out/events.json" "$HERE/music/harmony.json" "$HERE/out/sfx.wav"
"$PY" -I "$HERE/audio/mix.py" "$HERE/music/score.wav" "$HERE/out/sfx.wav" "$HERE/out/mix.wav" -3
[ "$1" = sound ] && exit 0
node core/render/video.mjs "$HERE" --fps $FPS --workers 3 --size $SIZE --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/$NAME.mp4" $FPS 0
"$PY" core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_th.srt"
ffmpeg -v error -y -ss 60.0 -i "$HERE/$NAME.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "done: $HERE/$NAME.mp4"
