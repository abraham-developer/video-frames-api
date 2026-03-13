# Video Frames API

API para extraer frames de videos MP4 y devolverlos en un archivo ZIP codificado en base64.

## 🚀 Características

- **Extracción de frames**: Extrae frames de videos MP4 a intervalos personalizables
- **Múltiples formatos**: Soporta JPG, PNG y WebP
- **Control de calidad**: Ajustable de 1-31 (menor es mejor)
- **Compresión ZIP**: Devuelve todos los frames en un solo archivo ZIP
- **Codificación base64**: El ZIP se devuelve en formato base64
- **Desplegado en Docker Swarm**: Configurado para ejecutarse en Docker Swarm con Traefik

## 📦 Uso

### Endpoint: `POST /extract-frames`

**Content-Type**: `multipart/form-data`

#### Parámetros

| Parámetro | Tipo | Opcional | Default | Descripción |
|-----------|------|----------|---------|-------------|
| `video` | File | No | - | Archivo de video MP4 (máximo 500MB) |
| `interval` | Number | Sí | 1 | Intervalo en segundos entre frames |
| `quality` | Number | Sí | 2 | Calidad de imagen 1-31 (menor es mejor) |
| `format` | String | Sí | `webp` | Formato de imagen: `jpg`, `png` o `webp` |

#### Ejemplo con cURL

```bash
curl -X POST https://video-frames.cubeark.dev/extract-frames \
  -F "video=@/path/to/video.mp4" \
  -F "interval=1" \
  -F "quality=2" \
  -F "format=webp"
```

#### Ejemplo con JavaScript (fetch)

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
```

#### Ejemplo con Python (requests)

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
```

## 📋 Respuesta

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
  "extractedAt": "2026-03-12T14:30:00.000Z"
}
```

## 🔧 Instalación Local

```bash
# Instalar dependencias
npm install

# Construir
npm run build

# Iniciar
npm start
```

## 🐳 Docker

```bash
# Construir imagen
docker build -t video-frames-api:latest .

# Ejecutar contenedor
docker run -p 3000:3000 video-frames-api:latest
```

## 🐳 Docker Swarm

```bash
# Desplegar stack
docker stack deploy -c docker-compose.yml video-frames

# Ver logs
docker service logs -f video-frames_video-frames-api

# Escalar
docker service scale video-frames_video-frames-api=2
```

## 📊 Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/` | Documentación de la API |
| GET | `/health` | Estado de salud del servicio |
| POST | `/extract-frames` | Extraer frames de video |

## ⚙️ Configuración

| Variable | Default | Descripción |
|----------|---------|-------------|
| `PORT` | 3000 | Puerto del servidor |
| `NODE_ENV` | production | Entorno de ejecución |

## 📏 Limitaciones

- Tamaño máximo del video: 500MB
- Formatos de video: MP4
- Formatos de imagen: JPG, PNG, WebP
- Intervalo mínimo entre frames: 0.1s
- Calidad de imagen: 1-31

## 🌐 Despliegue

- **Dominio**: video-frames.cubeark.dev
- **Proxy**: Traefik
- **Red**: cubeark
- **Health Check**: GET /health

## 📝 Ejemplos de Uso

### Extraer frames cada 2 segundos en alta calidad

```bash
curl -X POST https://video-frames.cubeark.dev/extract-frames \
  -F "video=@video.mp4" \
  -F "interval=2" \
  -F "quality=1" \
  -F "format=png"
```

### Extraer frames cada 0.5 segundos en baja calidad (más rápido)

```bash
curl -X POST https://video-frames.cubeark.dev/extract-frames \
  -F "video=@video.mp4" \
  -F "interval=0.5" \
  -F "quality=10" \
  -F "format=jpg"
```

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue o pull request.

## 📄 Licencia

MIT
