#!/bin/bash

# Script para usar video-frames-api con el proyecto scroll-animation
# Genera frames compatibles desde el API

set -e

API_URL="https://video-frames.cubeark.dev/extract-frames"
VIDEO_FILE="$1"
OUTPUT_DIR="frames"

if [ -z "$VIDEO_FILE" ]; then
  echo "❌ Uso: $0 <video.mp4> [output_folder]"
  echo "   video.mp4: Archivo de video"
  echo "   output_folder: Carpeta de salida (default: frames)"
  exit 1
fi

if [ ! -f "$VIDEO_FILE" ]; then
  echo "❌ Error: El archivo '$VIDEO_FILE' no existe"
  exit 1
fi

echo "📤 Usando video-frames-api para extraer frames"
echo "=============================================="
echo ""

echo "📹 Video: $VIDEO_FILE"
echo "📁 Output: $OUTPUT_DIR/"
echo ""

# Calcular frames aproximados (asumiendo 30fps)
# intervalo de 0.033s = ~30 fps
INTERVAL="0.033"
QUALITY="0"
FORMAT="webp"

echo "🚀 Subiendo video a la API..."
echo "   • Intervalo: ${INTERVAL}s (~30 fps)"
echo "   • Calidad: ${QUALITY} (máxima)"
echo "   • Formato: ${FORMAT}"
echo ""

# Subir video al API
curl -X POST "$API_URL" \
  -F "video=@$VIDEO_FILE" \
  -F "interval=$INTERVAL" \
  -F "quality=$QUALITY" \
  -F "format=$FORMAT" \
  -o response.json \
  --progress-bar

echo ""
echo "📦 Descomprimiendo ZIP..."
jq -r '.data' response.json | base64 -d > frames.zip

# Crear carpeta y descomprimir
rm -rf "$OUTPUT_DIR"
mkdir -p "$OUTPUT_DIR"
unzip -q frames.zip -d "$OUTPUT_DIR"

# Limpiar archivos temporales
rm response.json frames.zip

# Renombrar frames al formato correcto (4 dígitos en lugar de 6)
echo "🔄 Renombrando frames..."
cd "$OUTPUT_DIR/frames"

# El API usa 6 dígitos (frame_000001.webp)
# El proyecto necesita 4 dígitos (frame_0001.webp)
for file in frame_*.webp; do
  if [[ $file =~ frame_([0-9]+)\.webp ]]; then
    num="${BASH_REMATCH[1]}"
    # Remover ceros a la izquierda y aplicar 4 dígitos
    new_num=$(printf "%04d" $((10#$num)))
    mv "$file" "frame_${new_num}.webp"
  fi
done

# Mover frames al nivel superior
mv frame*.webp ..
rm -rf frames

cd ../..

# Contar frames extraídos
FRAME_COUNT=$(ls -1 "$OUTPUT_DIR"/frame_*.webp 2>/dev/null | wc -l)

echo ""
echo "✅ Proceso completado!"
echo "   • Frames extraídos: $FRAME_COUNT"
echo "   • Carpeta: $OUTPUT_DIR/"
echo ""
echo "📊 El proyecto scroll-animation puede usar estos frames ahora"
echo ""
echo "🚀 Para probar:"
echo "   cd ~/github/video-frames-api/scroll-animation"
echo "   npm run serve"
echo "   # Abre http://localhost:3000"
