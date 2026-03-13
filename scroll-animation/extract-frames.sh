#!/bin/bash

# Script para extraer TODOS los frames de un video como WebP
# Uso: ./extract-frames.sh <input_video.mp4> [output_folder]

set -e

VIDEO_FILE="$1"
OUTPUT_FOLDER="${2:-frames}"

if [ -z "$VIDEO_FILE" ]; then
    echo "❌ Uso: $0 <input_video.mp4> [output_folder]"
    echo "   input_video.mp4: Ruta al archivo de video"
    echo "   output_folder: Carpeta de salida (default: frames)"
    exit 1
fi

if [ ! -f "$VIDEO_FILE" ]; then
    echo "❌ Error: El archivo '$VIDEO_FILE' no existe"
    exit 1
fi

echo "📹 Procesando video: $VIDEO_FILE"
echo "📁 Carpeta de salida: $OUTPUT_FOLDER"
echo ""

# Crear carpeta de salida
mkdir -p "$OUTPUT_FOLDER"

# Obtener metadatos del video usando ffprobe
echo "🔍 Analizando metadatos del video..."
METADATA=$(ffprobe -v error -select_streams v:0 -count_frames \
  -show_entries stream=r_frame_rate,width,height,nb_read_frames \
  -of csv=p=0 "$VIDEO_FILE")

IFS=',' read -r WIDTH HEIGHT FRAME_RATE FRAME_COUNT <<< "$METADATA"

echo "   • Resolución: ${WIDTH}x${HEIGHT}"
echo "   • Frame rate: $FRAME_RATE fps"
echo "   • Total de frames: $FRAME_COUNT"
echo ""

# Extraer todos los frames como WebP a máxima calidad
echo "🚀 Extrayendo frames (esto puede tardar un tiempo)..."
ffmpeg -i "$VIDEO_FILE" \
  -vsync 0 \
  -q:v 0 \
  -c:v libwebp \
  -pix_fmt yuv420p \
  "$OUTPUT_FOLDER/frame_%04d.webp" \
  2>&1 | grep -E "(frame=|fps=)" | tail -5

# Contar frames extraídos
EXTRACTED_COUNT=$(ls -1 "$OUTPUT_FOLDER"/frame_*.webp 2>/dev/null | wc -l)

echo ""
echo "✅ Extracción completada!"
echo "   • Frames extraídos: $EXTRACTED_COUNT"
echo "   • Carpeta: $OUTPUT_FOLDER/"
echo ""

# Crear archivo de metadatos en JSON
METADATA_JSON=$(cat <<EOF
{
  "videoFile": "$VIDEO_FILE",
  "resolution": {
    "width": $WIDTH,
    "height": $HEIGHT
  },
  "frameRate": $FRAME_RATE,
  "frameCount": $EXTRACTED_COUNT,
  "extractedAt": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")"
}
EOF
)

echo "$METADATA_JSON" > "$OUTPUT_FOLDER/metadata.json"
echo "📄 Metadatos guardados en: $OUTPUT_FOLDER/metadata.json"
echo ""
echo "✨ Listo para usar en el proyecto de scroll-animation!"
