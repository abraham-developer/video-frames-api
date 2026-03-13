# Scroll-Driven Frame Animation

Smooth frame-by-frame video playback controlled by scroll position, just like Apple's product pages.

## 🎯 Features

- ✅ Extract ALL frames from video as WebP images
- ✅ Apple-style scroll-controlled animation
- ✅ Smooth frame-by-frame playback
- ✅ Loading progress indicator
- ✅ Retina/HiDPI display support
- ✅ Responsive canvas sizing
- ✅ Frame info panel
- ✅ Scroll hint animation

## 📦 Quick Start

### 1. Extract Frames from Video

```bash
cd ~/github/video-frames-api/scroll-animation

# Extract all frames from your video
./extract-frames.sh your-video.mp4
```

**What happens:**
- Uses `ffprobe` to read video metadata (resolution, frame rate, frame count)
- Extracts ALL frames as WebP at maximum quality
- Saves frames in `frames/` folder with sequential naming: `frame_0001.webp`, `frame_0002.webp`, etc.
- Creates `frames/metadata.json` with video information

### 2. Open in Browser

```bash
# Serve the folder (any HTTP server works)
npx serve .

# Or using Python 3
python3 -m http.server 8000

# Or using Python 2
python -m SimpleHTTPServer 8000
```

Then open: `http://localhost:8000`

## 🎮 How It Works

### Frame Extraction Script (`extract-frames.sh`)

```bash
ffmpeg -i video.mp4 \
  -vsync 0 \
  -q:v 0 \
  -c:v libwebp \
  -pix_fmt yuv420p \
  frames/frame_%04d.webp
```

**Parameters:**
- `-vsync 0`: Extract all frames, no frame dropping
- `-q:v 0`: Maximum quality for WebP
- `-c:v libwebp`: WebP codec
- `-pix_fmt yuv420p`: YUV 4:2:0 color space (best for WebP)

### JavaScript Animation System

**The Animation Flow:**

1. **Load Metadata** → Read video info from `metadata.json`
2. **Preload Frames** → Load ALL frame images into memory
3. **Setup Canvas** → Create canvas with Retina scaling
4. **Listen to Scroll** → Map scroll position to frame index
5. **Draw Frame** → Render current frame to canvas

**Scroll Mapping:**
```
Scroll Progress (0.0 to 1.0) × Frame Count = Current Frame Index
```

**Example:**
- Video has 300 frames
- User scrolled 50% of scroll section
- Current frame = 0.5 × 300 = frame 150

## 📁 File Structure

```
scroll-animation/
├── index.html              # Main HTML page
├── app.js                 # JavaScript animation system
├── extract-frames.sh      # Frame extraction script
├── README.md              # This file
└── frames/                # Extracted frames (created by script)
    ├── frame_0001.webp
    ├── frame_0002.webp
    ├── ...
    ├── frame_0300.webp
    └── metadata.json       # Video metadata
```

## ⚙️ Configuration

### Extract Frames Script

```bash
# Usage
./extract-frames.sh <input_video.mp4> [output_folder]

# Example
./extract-frames.sh my-video.mp4 my-frames
```

### JavaScript Animation

Edit `app.js` to customize:

```javascript
const animation = new ScrollFrameAnimation({
  canvas: document.getElementById('animationCanvas'),  // Canvas element
  framesFolder: 'frames',                        // Folder with frames
  metadataFile: 'frames/metadata.json'            // Metadata JSON
});
```

## 🎨 Customization

### Change Scroll Section Height

Edit `index.html`:

```css
.scroll-section {
  height: 600vh;  /* 6 times viewport height */
}
```

**Recommendations:**
- **Short videos** (5-10 sec): 300vh - 400vh
- **Medium videos** (10-30 sec): 400vh - 600vh
- **Long videos** (30+ sec): 600vh - 1000vh

### Change Canvas Styling

Edit `index.html`:

```css
canvas {
  /* Original: fills viewport */
  max-width: 100%;
  max-height: 100%;

  /* Option 1: Fixed size */
  width: 800px;
  height: 600px;

  /* Option 2: Percentage-based */
  width: 80vw;
  height: 60vh;
}
```

### Change Loading Animation

Edit `index.html`:

```css
.loading-text {
  font-size: 24px;
  font-weight: 300;
  /* Change loading text */
}

.loading-progress-bar {
  background: linear-gradient(90deg, #007aff, #5856d6);
  /* Change progress bar color */
}
```

## 🔧 Advanced

### Extract Frames at Different Quality

Edit `extract-frames.sh`:

```bash
# Maximum quality (default)
-q:v 0

# High quality
-q:v 10

# Medium quality (faster)
-q:v 20

# Low quality (fastest)
-q:v 30
```

### Extract Frames at Different Resolution

Edit `extract-frames.sh`:

```bash
# Original resolution (default)
# (no scale filter)

# Half resolution
-vf "scale=iw/2:ih/2"

# Specific resolution
-vf "scale=1920:1080"

# Mobile resolution
-vf "scale=750:1334"
```

### Extract Frames at Specific Frame Rate

Edit `extract-frames.sh`:

```bash
# Extract all frames (default)
-vsync 0

# Extract at 30 fps
-r 30

# Extract at 60 fps
-r 60
```

## 📊 Metadata Format

`frames/metadata.json`:

```json
{
  "videoFile": "my-video.mp4",
  "resolution": {
    "width": 1920,
    "height": 1080
  },
  "frameRate": "29.97",
  "frameCount": 300,
  "extractedAt": "2026-03-13T05:00:00Z"
}
```

## 🌐 Browser Support

| Browser | Support |
|----------|----------|
| Chrome 90+ | ✅ Full |
| Firefox 88+ | ✅ Full |
| Safari 14+ | ✅ Full |
| Edge 90+ | ✅ Full |
| Opera 76+ | ✅ Full |

**Requirements:**
- WebP image support
- Canvas 2D API
- ES6+ JavaScript
- RequestAnimationFrame API

## ⚡ Performance Tips

### For Large Videos (1000+ frames)

1. **Use lower quality extraction:**
   ```bash
   -q:v 10  # Instead of 0
   ```

2. **Use lower resolution:**
   ```bash
   -vf "scale=iw/2:ih/2"
   ```

3. **Lazy load frames** (advanced):
   Modify `app.js` to load frames on-demand instead of preloading all

### For Better Performance

1. **Preload in chunks:**
   ```javascript
   // Load 100 frames at a time
   const chunkSize = 100;
   for (let i = 0; i < totalFrames; i += chunkSize) {
     await loadChunk(i, chunkSize);
   }
   ```

2. **Use Intersection Observer:**
   Only animate when scroll section is in viewport

## 🎯 Example Workflow

```bash
# 1. Extract frames
cd ~/github/video-frames-api/scroll-animation
./extract-frames.sh ~/Videos/product-demo.mp4

# 2. Serve folder
npx serve . -p 3000

# 3. Open in browser
# http://localhost:3000

# 4. Test scroll animation
#   - Scroll down slowly to play video forward
#   - Scroll up slowly to play video backward
#   - Scroll fast to skip frames
```

## 🐛 Troubleshooting

### Frames not loading

**Problem:** Loading screen stuck at 0%

**Solution:** Check that `frames/` folder exists and contains images

```bash
ls -la frames/
```

### Canvas shows blank

**Problem:** Canvas is empty but no errors

**Solution:** Check console for frame loading errors

```javascript
// In app.js, add error logging
img.onerror = () => {
  console.error('❌ Failed to load frame:', path);
  reject(new Error(`Failed to load frame: ${path}`));
};
```

### Animation choppy

**Problem:** Frames skip or animation is jerky

**Solution 1:** Check that all frames extracted
```bash
ls frames/ | wc -l  # Should match frameCount in metadata.json
```

**Solution 2:** Increase scroll section height
```css
.scroll-section {
  height: 800vh;  /* More scroll distance */
}
```

### Out of memory

**Problem:** Browser crashes when loading large video

**Solution:** Reduce resolution or quality

```bash
# In extract-frames.sh
-vf "scale=iw/2:ih/2"  # Half resolution
-q:v 10                   # High quality (not maximum)
```

## 📖 API Reference

### ScrollFrameAnimation Class

#### Constructor

```javascript
new ScrollFrameAnimation({
  canvas: HTMLElement,        // Canvas element (required)
  framesFolder: string,        // Path to frames folder
  metadataFile: string         // Path to metadata.json
})
```

#### Methods

```javascript
// Get current frame
animation.getCurrentFrame()  // Returns Image object

// Get frame count
animation.getFrameCount()    // Returns number

// Get metadata
animation.getMetadata()      // Returns metadata object
```

#### Properties

```javascript
animation.frames            // Array of Image objects
animation.currentFrameIndex // Current frame index (0-based)
animation.metadata          // Video metadata object
animation.isLoaded         // Boolean: animation loaded
```

## 🎨 Credits

Inspired by Apple's product page animations.

## 📄 License

MIT
