# 🎬 Video to Scroll Animation - Complete Guide

Two ways to extract frames from videos:

1. **Local Script** (`extract-frames.sh`) - Fast, runs on your machine
2. **API Service** (`video-frames-api`) - Cloud-based, accessible via HTTP

---

## 🖥️ Option 1: Local Script (Recommended for Development)

### Prerequisites

```bash
# Install FFmpeg
# Ubuntu/Debian
sudo apt-get update && sudo apt-get install -y ffmpeg

# macOS
brew install ffmpeg

# Check installation
ffmpeg -version
ffprobe -version
```

### Usage

```bash
cd ~/github/video-frames-api/scroll-animation

# Extract all frames from video
./extract-frames.sh my-video.mp4

# Extract to custom folder
./extract-frames.sh my-video.mp4 my-frames

# Example with full path
./extract-frames.sh ~/Videos/my-project.mp4 frames/output
```

### Output

```
frames/
├── frame_0001.webp
├── frame_0002.webp
├── ...
├── frame_0300.webp
└── metadata.json
```

### Serve & Test

```bash
# Install dependencies
npm install

# Start local server
npm run serve

# Or with Python
python3 -m http.server 8000

# Open in browser
# http://localhost:3000
```

---

## 🌐 Option 2: API Service (For Production)

### Prerequisites

Video Frames API must be deployed:

```
URL: https://video-frames.cubeark.dev
Status: ✅ Active
```

### Usage with API

```bash
# 1. Upload video to API
curl -X POST https://video-frames.cubeark.dev/extract-frames \
  -F "video=@my-video.mp4" \
  -F "interval=0.1" \
  -F "quality=0" \
  -F "format=webp" \
  -o response.json

# 2. Decode and save ZIP
cat response.json | jq -r '.data' | base64 -d > frames.zip

# 3. Extract ZIP
unzip frames.zip

# 4. Rename frames to match animation system
cd frames
for i in *.webp; do
  num=$(echo $i | grep -oP '(?<=frame_)\d+(?=\.webp)' | sed 's/^0*//')
  new_num=$(printf "%04d" $num)
  mv "$i" "frame_${new_num}.webp"
done

# 5. Use with scroll-animation system
cd ..
```

### Example: Complete Workflow

```bash
# Create workflow script
cat > extract-via-api.sh << 'EOF'
#!/bin/bash

VIDEO_FILE="$1"
OUTPUT_DIR="frames"

if [ -z "$VIDEO_FILE" ]; then
  echo "Uso: $0 <video.mp4>"
  exit 1
fi

echo "📤 Subiendo video a API..."
curl -X POST https://video-frames.cubeark.dev/extract-frames \
  -F "video=@$VIDEO_FILE" \
  -F "interval=0.1" \
  -F "quality=0" \
  -F "format=webp" \
  -o response.json

echo "📦 Extrayendo ZIP..."
jq -r '.data' response.json | base64 -d > frames.zip

echo "📁 Descomprimiendo..."
rm -rf "$OUTPUT_DIR"
mkdir -p "$OUTPUT_DIR"
unzip -q frames.zip -d "$OUTPUT_DIR"

echo "🗑️ Limpiando..."
rm response.json frames.zip

echo "✅ Listo! Frames en: $OUTPUT_DIR/"
ls -1 "$OUTPUT_DIR" | head -5
EOF

chmod +x extract-via-api.sh

# Use it
./extract-via-api.sh my-video.mp4
```

---

## 🎯 Which Option to Use?

| Factor | Local Script | API Service |
|--------|-------------|--------------|
| **Speed** | ⚡ Fast | 🌐 Depends on network |
| **Privacy** | 🔒 100% local | 🌐 Uploads to server |
| **Convenience** | 💻 Requires FFmpeg | 🌐 Just HTTP |
| **Control** | 🎛️ Full control | ⚙️ Limited options |
| **Scale** | 👤 Single machine | ☁️ Scalable |
| **Best For** | Development, testing | Production, automation |

---

## 🔧 Advanced: Local Script Customization

### Extract at Custom Resolution

Edit `extract-frames.sh`:

```bash
# Original resolution (default)
-vf "scale=iw:ih"

# HD (1920x1080)
-vf "scale=1920:1080:force_original_aspect_ratio:decrease=0"

# 4K
-vf "scale=3840:2160:force_original_aspect_ratio:decrease=0"

# Mobile
-vf "scale=750:1334:force_original_aspect_ratio:decrease=0"

# Half of original
-vf "scale=iw/2:ih/2"
```

### Extract at Custom Frame Rate

Edit `extract-frames.sh`:

```bash
# All frames (default)
-vsync 0

# 30 fps
-vsync vfr -r 30

# 60 fps
-vsync vfr -r 60

# 24 fps (cinematic)
-vsync vfr -r 24
```

### Extract to Different Format

Edit `extract-frames.sh`:

```bash
# WebP (default)
-c:v libwebp

# PNG (better quality, larger files)
-c:v png

# JPG (faster, smaller files)
-c:v mjpeg -q:v 2

# AVIF (modern, smaller files)
-c:v libaom-av1 -crf 30
```

### Extract Specific Range

Edit `extract-frames.sh`:

```bash
# First 100 frames only
-vf "select=eq(n\,0)+lt(n\,100)"

# Frames 100-300
-vf "select=between(n\,100\,300)"

# Every 3rd frame
-vf "select=not(mod(n\,3))"
```

---

## 🌐 Advanced: API Customization

### Extract All Frames

```bash
# Set interval to very small value
-F "interval=0.033"  # ~30 fps
```

### Extract at Different Quality

```bash
# Maximum quality (default)
-F "quality=0"

# High quality
-F "quality=10"

# Medium quality
-F "quality=20"

# Low quality (faster)
-F "quality=30"
```

### Extract Different Formats

```bash
# WebP (default)
-F "format=webp"

# PNG
-F "format=png"

# JPG
-F "format=jpg"
```

---

## 📊 Comparison: Quality vs File Size

Tested with 10s 1080p video (300 frames):

| Format | Quality | Frame Size | Total Size |
|--------|----------|------------|-------------|
| WebP | 0 (max) | ~120 KB | ~36 MB |
| WebP | 10 | ~80 KB | ~24 MB |
| PNG | - | ~500 KB | ~150 MB |
| JPG | 2 (high) | ~150 KB | ~45 MB |
| JPG | 10 (med) | ~80 KB | ~24 MB |

**Recommendation:** Use WebP with quality 0-10 for best balance.

---

## 🎨 Animation Customization

### Change Scroll Sensitivity

Edit `app.js`:

```javascript
// More sensitive (more scroll = more frames)
const frameIndex = Math.floor(progress * (this.frames.length -1) * 2);

// Less sensitive
const frameIndex = Math.floor(progress * (this.frames.length -1) * 0.5);
```

### Add Easing

Edit `app.js`:

```javascript
// Linear (default)
const frameIndex = Math.floor(progress * (this.frames.length -1));

// Ease-in-out
const eased = progress < 0.5
  ? 2 * progress * progress
  : 1 - Math.pow(-2 * progress + 2, 2);
const frameIndex = Math.floor(eased * (this.frames.length -1));

// Ease-out
const eased = 1 - Math.pow(1 - progress, 3);
const frameIndex = Math.floor(eased * (this.frames.length -1));
```

### Add Smooth Interpolation

Edit `app.js`:

```javascript
// Add to ScrollFrameAnimation class

interpolateFrame(frameIndex) {
  const prevFrame = Math.floor(frameIndex);
  const nextFrame = Math.min(Math.ceil(frameIndex), this.frames.length -1);
  const fraction = frameIndex - prevFrame;

  // Draw previous frame at opacity
  this.ctx.globalAlpha = 1 - fraction;
  this.ctx.drawImage(this.frames[prevFrame], 0, 0, width, height);

  // Draw next frame at opacity
  this.ctx.globalAlpha = fraction;
  this.ctx.drawImage(this.frames[nextFrame], 0, 0, width, height);

  // Reset
  this.ctx.globalAlpha = 1;
}

// Use in scroll listener
this.interpolateFrame(frameIndex);
```

---

## 🐛 Troubleshooting

### FFmpeg not found

**Problem:** `ffmpeg: not found`

**Solution:** Install FFmpeg

```bash
# Ubuntu/Debian
sudo apt-get update && sudo apt-get install -y ffmpeg

# macOS
brew install ffmpeg
```

### Frames have different sizes

**Problem:** Some frames are larger/smaller than others

**Solution:** Force aspect ratio

```bash
# In extract-frames.sh
-vf "scale=iw:ih:force_original_aspect_ratio:decrease=0"
```

### Too many frames, slow to load

**Problem:** Loading takes too long

**Solution 1:** Extract fewer frames
```bash
# In extract-frames.sh
-vf "select=not(mod(n\,3))"  # Every 3rd frame
```

**Solution 2:** Use API with higher interval
```bash
-F "interval=0.5"  # 2 fps instead of 30 fps
```

**Solution 3:** Lazy load in JavaScript
```javascript
// Modify app.js to load frames on demand
async loadFrame(index) {
  if (!this.frames[index]) {
    const framePath = `${this.framesFolder}/frame_${String(index +1).padStart(4, '0')}.webp`;
    this.frames[index] = await this.loadFrame(framePath);
  }
  return this.frames[index];
}
```

---

## 🎯 Best Practices

### For Production Websites

1. **Use optimized WebP quality:**
   ```bash
   -q:v 5  # Good balance of quality/size
   ```

2. **Use reasonable frame rate:**
   ```bash
   -r 24  # 24 fps is sufficient for smooth animation
   ```

3. **Lazy load frames:**
   ```javascript
   // Load first 100 frames, then load rest on-demand
   ```

4. **Use CDN for frames:**
   ```javascript
   framesFolder: 'https://cdn.example.com/frames'
   ```

### For Development

1. **Use local script:**
   ```bash
   ./extract-frames.sh video.mp4
   ```

2. **Use maximum quality:**
   ```bash
   -q:v 0  # Perfect quality
   ```

3. **Test with short video first:**
   ```bash
   # 5-second test video
   ffmpeg -i video.mp4 -t 5 test.mp4
   ./extract-frames.sh test.mp4
   ```

---

## 📖 Resources

- [FFmpeg Documentation](https://ffmpeg.org/documentation.html)
- [WebP Format](https://developers.google.com/speed/webp)
- [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [RequestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame)
- [Apple Product Pages](https://www.apple.com/iphone-15-pro/)

---

## 🎓 Example Projects

Inspiration for scroll animations:

- **Apple iPhone 15 Pro** - Smooth product rotation
- **Tesla Model S** - 360° car view
- **Airbnb Experiences** - Interactive photos
- **Stripe Atlas** - Smooth transitions
- **Linear** - Scroll-triggered animations
