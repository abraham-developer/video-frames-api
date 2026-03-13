# Video Frames API - Documentación de Despliegue

## 🚀 API Desplegada Exitosamente

**URL**: https://video-frames.cubeark.dev

**Estado**: ✅ Activo y funcionando

**Fecha de despliegue**: 2026-03-13

## 📊 Especificaciones Técnicas

### Tecnología
- **Runtime**: Node.js 20 Alpine
- **Framework**: Express + TypeScript
- **Procesamiento de video**: FFmpeg
- **Compresión**: ADM-ZIP
- **Upload**: Multer (memory storage)

### Infraestructura
- **Docker Swarm**: Activo
- **Red**: cubeark
- **Proxy Inverso**: Traefik
- **SSL**: Let's Encrypt (vía Cloudflare)
- **Health Check**: Activo
- **Replicas**: 1
- **CPU**: Máximo 2.0 cores
- **RAM**: Máximo 2048MB

## 🔌 Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/` | Documentación de la API |
| GET | `/health` | Health check |
| POST | `/extract-frames` | Extraer frames de video |

## 📦 Uso del API

### Ejemplo Básico (cURL)

```bash
curl -X POST https://video-frames.cubeark.dev/extract-frames \
  -F "video=@mi_video.mp4" \
  -F "interval=1" \
  -F "quality=2" \
  -F "format=webp"
```

### Ejemplo con JavaScript (fetch)

```javascript
const formData = new FormData();
formData.append('video', videoFile);
formData.append('interval', '1');
formData.append('quality', '2');
formData.append('format', 'webp');

const response = await fetch('https://video-frames.cubeark.dev/extract-frames', {
  method: 'POST',
  body: formData,
});

const result = await response.json();

// Guardar ZIP
const zipBuffer = Buffer.from(result.data, 'base64');
fs.writeFileSync('frames.zip', zipBuffer);

console.log(`Frames extraídos: ${result.metadata.frameCount}`);
console.log(`Tamaño ZIP: ${(result.metadata.zipSize / 1024 / 1024).toFixed(2)} MB`);
```

### Ejemplo con Python (requests)

```python
import requests
import base64

with open('video.mp4', 'rb') as f:
    files = {'video': f}
    data = {
        'interval': '1',
        'quality': '2',
        'format': 'webp'
    }
    response = requests.post(
        'https://video-frames.cubeark.dev/extract-frames',
        files=files,
        data=data
    )

result = response.json()

# Guardar ZIP
zip_data = base64.b64decode(result['data'])
with open('frames.zip', 'wb') as f:
    f.write(zip_data)

print(f"Frames extraídos: {result['metadata']['frameCount']}")
print(f"Tamaño ZIP: {result['metadata']['zipSize'] / 1024 / 1024:.2f} MB")
```

## 📋 Respuesta del API

### Success

```json
{
  "success": true,
  "metadata": {
    "frameCount": 150,
    "format": "webp",
    "interval": 1,
    "quality": 2,
    "originalSize": 52428800,
    "zipSize": 15728640
  },
  "data": "UEsDBBQABgAIAAAAIQ..."
}
```

### Error

```json
{
  "error": "Error message",
  "message": "Detailed error description"
}
```

## 🗂️ Estructura del ZIP

```
frames.zip
├── frames/
│   ├── frame_000001.webp
│   ├── frame_000002.webp
│   └── ...
└── metadata.json
```

### metadata.json

```json
{
  "originalFilename": "video.mp4",
  "videoSize": 52428800,
  "frameCount": 150,
  "frameInterval": 1,
  "imageQuality": 2,
  "format": "webp",
  "extractedAt": "2026-03-13T14:30:00.000Z"
}
```

## ⚙️ Parámetros

| Parámetro | Tipo | Default | Descripción |
|-----------|------|---------|-------------|
| `video` | File | Requerido | Archivo de video MP4 (máximo 500MB) |
| `interval` | Number | 1 | Segundos entre frames (mínimo: 0.1) |
| `quality` | Number | 2 | Calidad de imagen 1-31 (menor es mejor) |
| `format` | String | `webp` | Formato: `jpg`, `png` o `webp` |

## 📏 Limitaciones

- Tamaño máximo del video: **500MB**
- Formatos de video: **MP4**
- Formatos de imagen: **JPG, PNG, WebP**
- Intervalo mínimo entre frames: **0.1s**
- Calidad de imagen: **1-31**

## 🛠️ Gestión del Servicio

### Ver estado del servicio

```bash
docker service ls | grep video-frames
```

### Ver logs

```bash
docker service logs -f video-frames_video-frames-api
```

### Reiniciar servicio

```bash
docker service update --force video-frames_video-frames-api
```

### Escalar servicio

```bash
docker service scale video-frames_video-frames-api=2
```

### Actualizar imagen

```bash
cd ~/github/video-frames-api
docker build -t ghcr.io/abraham-developer/video-frames-api:latest .
docker push ghcr.io/abraham-developer/video-frames-api:latest
docker service update --image ghcr.io/abraham-developer/video-frames-api:latest video-frames_video-frames-api
```

## 🧪 Pruebas

### Test de salud

```bash
curl https://video-frames.cubeark.dev/health
```

### Test de documentación

```bash
curl https://video-frames.cubeark.dev/
```

### Test de extracción de frames

```bash
# Crear video de prueba (si no tienes uno)
ffmpeg -f lavfi -i testsrc=duration=10:size=1280x720:rate=30 test.mp4

# Subir y extraer frames
curl -X POST https://video-frames.cubeark.dev/extract-frames \
  -F "video=@test.mp4" \
  -F "interval=1" \
  -F "quality=2" \
  -F "format=webp" \
  -o response.json

# Decodificar y guardar ZIP
cat response.json | jq -r '.data' | base64 -d > frames.zip

# Descomprimir
unzip frames.zip
```

## 📖 Referencias

- **Código fuente**: ~/github/video-frames-api
- **Imagen Docker**: ghcr.io/abraham-developer/video-frames-api:latest
- **Docker Swarm Stack**: video-frames
- **Servicio**: video-frames_video-frames-api

## 🎯 Recomendaciones

### Para mejor calidad
```bash
-F "quality=1" \
-F "format=png"
```

### Para mayor velocidad
```bash
-F "quality=10" \
-F "format=jpg"
```

### Para mejor balance (recomendado)
```bash
-F "quality=2" \
-F "format=webp"
```

### Para más frames
```bash
-F "interval=0.5"
```

### Para menos frames
```bash
-F "interval=2"
```

## ✅ Estado de Verificación

- [x] API creada en Node.js + Express + TypeScript
- [x] Extrae frames de videos MP4 usando FFmpeg
- [x] Comprime frames en ZIP
- [x] Codifica ZIP en base64
- [x] Dockerfile con multi-stage build
- [x] Imagen subida a GitHub Container Registry
- [x] Docker Swarm stack desplegado
- [x] Dominio video-frames.cubeark.dev configurado
- [x] Traefik configurado con HTTPS
- [x] Health check activo
- [x] Documentación completa

**Fecha de creación**: 2026-03-13
**Estado**: ✅ Producción
