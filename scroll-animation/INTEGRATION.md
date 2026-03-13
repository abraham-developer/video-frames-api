# Video Frames API - Integración con Scroll-Animation

## 🎯 Diferencia: API vs Proyecto

### **API (video-frames-api)**
```
• Endpoint: /extract-frames
  - Extrae frames a intervalos (default: 1s)
  - Ejemplo: 10s video @ 1fps = 10 frames

• Endpoint: /extract-all-frames (NUEVO)
  - Extrae TODOS los frames del video
  - Compatible con scroll-animation
  - Ejemplo: 10s video @ 30fps = 300 frames
```

### **Proyecto (scroll-animation)**
```
• Script: extract-frames.sh
  - Extrae TODOS los frames (vsync 0)
  - Requiere FFmpeg instalado localmente
  - Crea metadata.json con info de video
```

## ✅ Respuesta: SÍ, el API funciona con el proyecto

El API puede generar frames compatibles con el proyecto scroll-animation.

---

## 🚀 Opciones de Uso

### **Opción 1: Script Local (FFmpeg)**

```bash
cd ~/github/video-frames-api/scroll-animation
./extract-frames.sh my-video.mp4
```

**Ventajas:**
- ⚡ Rápido (procesamiento local)
- 🔒 100% privado (sin subidas)
- 🎛️ Completo control
- ✅ Genera metadata.json completo

---

### **Opción 2: API - Endpoint /extract-all-frames (RECOMENDADO)**

```bash
# Extrae TODOS los frames compatible con scroll-animation
curl -X POST https://video-frames.cubeark.dev/extract-all-frames \
  -F "video=@my-video.mp4" \
  -F "quality=0" \
  -F "format=webp" \
  -o response.json

# Descomprimir
jq -r '.data' response.json | base64 -d > frames.zip
unzip frames.zip

# ¡Listo para usar con scroll-animation!
```

**Ventajas:**
- ☁️ No necesitas FFmpeg instalado
- 🌏 Funciona desde cualquier lugar
- 📦 Ya descomprime en estructura correcta
- ✅ Formato 4 dígitos (scroll-animation compatible)
- 🔄 Frame count correcto en metadata

---

### **Opción 3: Script de Integración (extract-via-api.sh)**

```bash
cd ~/github/video-frames-api/scroll-animation

# Script automatizado
./extract-via-api.sh my-video.mp4

# Resultado:
# • Sube video al API
# • Descarga ZIP
# • Renombra frames al formato correcto
# • ¡Listo para usar!
```

---

## 📋 Comparación de Endpoints

| Endpoint | Intervalo | Uso | Compatible con Scroll-Animation |
|----------|-----------|-----|------------------------------|
| `/extract-frames` | Personalizable | General | ❌ Necesita renombrar |
| `/extract-all-frames` | Ninguno (todos) | Scroll-animation | ✅ Sí, directamente |

### **/extract-frames**
```bash
curl -X POST https://video-frames.cubeark.dev/extract-frames \
  -F "video=@video.mp4" \
  -F "interval=1" \
  -F "quality=2" \
  -F "format=webp"
```

**Salida:**
- Frames cada X segundos
- Formato: `frame_000001.webp` (6 dígitos)
- Necesita renombrar para scroll-animation

### **/extract-all-frames (NUEVO)**
```bash
curl -X POST https://video-frames.cubeark.dev/extract-all-frames \
  -F "video=@video.mp4" \
  -F "quality=0" \
  -F "format=webp"
```

**Salida:**
- TODOS los frames del video
- Formato: `frame_0001.webp` (4 dígitos) ✅
- Estructura lista para scroll-animation

---

## 🔄 Integración Completa

### **Paso 1: Extraer frames del API**

```bash
# Usar endpoint especial para scroll-animation
curl -X POST https://video-frames.cubeark.dev/extract-all-frames \
  -F "video=@my-video.mp4" \
  -F "quality=0" \
  -F "format=webp" \
  -o response.json

# O usar script automatizado
cd ~/github/video-frames-api/scroll-animation
./extract-via-api.sh my-video.mp4
```

### **Paso 2: Descomprimir**

```bash
# Manual
jq -r '.data' response.json | base64 -d > frames.zip
unzip frames.zip

# Automático (el script lo hace por ti)
./extract-via-api.sh my-video.mp4
```

### **Paso 3: Verificar estructura**

```bash
ls frames/

# Debería verse así:
frames/
├── frame_0001.webp
├── frame_0002.webp
├── ...
├── frame_0300.webp
└── metadata.json
```

### **Paso 4: Probar en navegador**

```bash
cd ~/github/video-frames-api/scroll-animation

# Servir carpeta
npm run serve

# Abrir
# http://localhost:3000
```

---

## 📊 Estructura de Archivos Compatible

```
scroll-animation/
├── index.html              # Página principal
├── app.js                 # Sistema de animación
├── extract-frames.sh      # Script local (FFmpeg)
├── extract-via-api.sh    # Script de integración (API)
└── frames/                # Generado por API o script local
    ├── frame_0001.webp    # 4 dígitos ✅
    ├── frame_0002.webp
    ├── ...
    ├── frame_0300.webp
    └── metadata.json      # Compatible con app.js
```

---

## 🎯 Flujo de Trabajo Recomendado

### **Desarrollo Local (con FFmpeg)**

```bash
# 1. Extraer frames localmente
cd ~/github/video-frames-api/scroll-animation
./extract-frames.sh my-video.mp4

# 2. Probar animación
npm run serve
# http://localhost:3000

# 3. Iterar rápidamente
# (Sin subir archivos, más rápido)
```

### **Producción (sin FFmpeg)**

```bash
# 1. Extraer frames vía API
cd ~/github/video-frames-api/scroll-animation
./extract-via-api.sh my-video.mp4

# 2. Desplegar a hosting estático
# (Vercel, Netlify, GitHub Pages)

# 3. ¡Listo!
```

---

## 🔧 Comandos Disponibles

### **Script Local**
```bash
./extract-frames.sh video.mp4 [output_folder]

# Ejemplos
./extract-frames.sh my-video.mp4
./extract-frames.sh my-video.mp4 custom-frames
```

### **API - Endpoint /extract-all-frames**
```bash
curl -X POST https://video-frames.cubeark.dev/extract-all-frames \
  -F "video=@video.mp4" \
  -F "quality=0" \
  -F "format=webp"
```

### **Script de Integración**
```bash
./extract-via-api.sh video.mp4 [output_folder]

# Ejemplos
./extract-via-api.sh my-video.mp4
./extract-via-api.sh my-video.mp4 custom-frames
```

---

## 📖 Referencia de Métodos

### **/extract-all-frames (Nuevo)**

**Endpoint:** `POST /extract-all-frames`

**Body:**
```
video: File (REQUERIDO) - Archivo MP4
quality: Number (opcional, default: 0) - Calidad 1-31
format: String (opcional, default: webp) - jpg, png, webp
```

**Response:**
```json
{
  "success": true,
  "metadata": {
    "frameCount": 300,
    "format": "webp",
    "quality": 0,
    "originalSize": 52428800,
    "zipSize": 15728640
  },
  "data": "UEsDBBQABgAIAAAAIQ..."
}
```

**Estructura del ZIP:**
```
frames.zip
├── frames/
│   ├── frame_0001.webp  (4 dígitos ✅)
│   ├── frame_0002.webp
│   └── ...
└── metadata.json
```

---

## 💡 ¿Cuál opción usar?

| Situación | Opción Recomendada | Razón |
|-----------|-------------------|--------|
| Desarrollo rápido | Script local | Más rápido, sin subidas |
| Sin FFmpeg instalado | API /extract-all-frames | Fácil de usar |
| Hosting estático | API /extract-all-frames | No requiere FFmpeg |
| Producción | API /extract-all-frames | Escalable, confiable |
| Video muy grande | Script local | Evitar subidas grandes |
| Precisión absoluta | API /extract-all-frames | Control total del servidor |
| Iteración rápida | Script local | Sin re-subir videos |

---

## 🎨 Personalización

### **Cambiar Calidad**

```bash
# API endpoint
-F "quality=0"   # Máxima calidad
-F "quality=10"  # Alta calidad
-F "quality=20"  # Media calidad

# Script local
# Editar extract-frames.sh:
-q:v 0   # Cambiar este valor
```

### **Cambiar Formato**

```bash
# API endpoint
-F "format=webp"  # Recomendado
-F "format=png"   # Mejor calidad
-F "format=jpg"   # Más rápido

# Script local
# Editar extract-frames.sh:
frames/frame_%04d.png  # Cambiar extensión
```

---

## ✅ Resumen

**Respuesta a tu pregunta:**

✅ **SÍ, el API funciona igual que el proyecto**

✅ **El API puede generar frames compatibles con scroll-animation**

✅ **Tienes 2 opciones:**
   1. `/extract-all-frames` - Extrae TODOS los frames (recomendado)
   2. `/extract-frames` - Extrae frames a intervalos (general)

✅ **El script `extract-via-api.sh` automatiza el proceso completo**

✅ **La estructura de archivos es compatible sin modificaciones adicionales**

---

## 📚 Documentación Adicional

- `README.md` - Guía completa de scroll-animation
- `USAGE_GUIDE.md` - Comparación detallada local vs API
- `README.md` (en video-frames-api) - Documentación del API

---

**Fecha de creación:** 2026-03-13
**Estado:** ✅ API y Proyecto totalmente integrados
