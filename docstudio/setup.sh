#!/usr/bin/env bash
# Documentary studio setup (The Fileroom): canvas renderer, Kokoro voice, whisper check, ffmpeg.
set -e; cd "$(dirname "$0")"
command -v ffmpeg >/dev/null || (apt-get install -y -qq ffmpeg >/dev/null 2>&1 || sudo apt-get install -y -qq ffmpeg)
[ -d node_modules/@napi-rs/canvas ] && [ -d node_modules/world-atlas ] || npm install --silent
python3 -c "import kokoro_onnx, soundfile, scipy, faster_whisper" 2>/dev/null || pip install --quiet --break-system-packages kokoro-onnx soundfile scipy faster-whisper
M="${KOKORO_DIR:-$HOME/.cache/kokoro}"; mkdir -p "$M"; U=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -s "$M/kokoro-v1.0.onnx" ] || curl -sSL -o "$M/kokoro-v1.0.onnx" "$U/kokoro-v1.0.onnx"
[ -s "$M/voices-v1.0.bin" ] || curl -sSL -o "$M/voices-v1.0.bin" "$U/voices-v1.0.bin"
echo "docstudio ready"
