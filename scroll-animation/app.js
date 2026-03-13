/**
 * Scroll-Driven Frame Animation System
 * Like Apple's product pages - smooth frame-by-frame playback controlled by scroll
 */

class ScrollFrameAnimation {
  constructor(options = {}) {
    this.canvas = options.canvas || document.getElementById('animationCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.framesFolder = options.framesFolder || 'frames';
    this.metadataFile = options.metadataFile || 'frames/metadata.json';

    this.frames = [];
    this.currentFrameIndex = 0;
    this.metadata = null;
    this.isLoaded = false;
    this.isPlaying = false;

    this.init();
  }

  async init() {
    try {
      // Load metadata first
      await this.loadMetadata();

      // Preload all frames
      await this.preloadFrames();

      // Setup canvas
      this.setupCanvas();

      // Setup scroll listeners
      this.setupScrollListeners();

      // Hide loading and start
      this.onLoaded();
    } catch (error) {
      console.error('❌ Error initializing animation:', error);
      this.onError(error.message);
    }
  }

  async loadMetadata() {
    const response = await fetch(this.metadataFile);
    this.metadata = await response.json();

    console.log('📊 Video metadata loaded:');
    console.log('   Resolution:', this.metadata.resolution.width + 'x' + this.metadata.resolution.height);
    console.log('   Frame rate:', this.metadata.frameRate);
    console.log('   Frame count:', this.metadata.frameCount);
  }

  async preloadFrames() {
    const totalFrames = this.metadata.frameCount;
    const loadingProgress = document.getElementById('loadingProgress');
    const loadingPercentage = document.getElementById('loadingPercentage');

    for (let i = 1; i <= totalFrames; i++) {
      const frameNumber = String(i).padStart(4, '0');
      const framePath = `${this.framesFolder}/frame_${frameNumber}.webp`;

      const frame = await this.loadFrame(framePath);
      this.frames.push(frame);

      // Update loading progress
      const progress = (i / totalFrames) * 100;
      if (loadingProgress) {
        loadingProgress.style.width = `${progress}%`;
      }
      if (loadingPercentage) {
        loadingPercentage.textContent = `${Math.round(progress)}%`;
      }

      console.log(`📷 Preloaded frame ${i}/${totalFrames} (${Math.round(progress)}%)`);
    }

    console.log('✅ All frames preloaded!');
  }

  loadFrame(path) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = path;
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load frame: ${path}`));
    });
  }

  setupCanvas() {
    // Get device pixel ratio for sharp rendering on Retina displays
    const dpr = window.devicePixelRatio || 1;

    // Set canvas dimensions based on video resolution
    const width = this.metadata.resolution.width;
    const height = this.metadata.resolution.height;

    // Scale canvas for high DPI
    this.canvas.width = width * dpr;
    this.canvas.height = height * dpr;

    // Scale CSS to fit viewport while maintaining aspect ratio
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.maxWidth = '100%';
    this.canvas.style.maxHeight = '100%';
    this.canvas.style.objectFit = 'contain';

    // Scale context for high DPI
    this.ctx.scale(dpr, dpr);

    // Set initial frame
    this.drawFrame(0);

    console.log('🎨 Canvas setup:');
    console.log('   Internal resolution:', `${this.canvas.width}x${this.canvas.height}`);
    console.log('   CSS resolution:', `${width}x${height}`);
    console.log('   Device pixel ratio:', dpr);
  }

  setupScrollListeners() {
    const scrollSection = document.getElementById('scrollSection');
    const infoPanel = document.getElementById('infoPanel');
    const scrollHint = document.getElementById('scrollHint');
    const infoText = document.getElementById('infoText');

    let lastFrameIndex = -1;
    let isScrolling = false;
    let scrollTimeout;

    // Handle scroll events
    window.addEventListener('scroll', () => {
      if (!this.isLoaded) return;

      isScrolling = true;
      clearTimeout(scrollTimeout);

      // Calculate scroll progress (0.0 to 1.0)
      const scrollTop = window.scrollY;
      const scrollHeight = scrollSection.offsetHeight - window.innerHeight;
      const progress = Math.min(1, Math.max(0, scrollTop / scrollHeight));

      // Calculate current frame index
      const frameIndex = Math.floor(progress * (this.frames.length - 1));

      // Only redraw if frame changed
      if (frameIndex !== lastFrameIndex && frameIndex >= 0 && frameIndex < this.frames.length) {
        this.currentFrameIndex = frameIndex;
        lastFrameIndex = frameIndex;

        // Draw the new frame
        this.drawFrame(frameIndex);

        // Update info panel
        if (infoText) {
          infoText.textContent = `FRAME ${frameIndex + 1} / ${this.frames.length}`;
        }

        // Hide scroll hint after first scroll
        if (scrollHint) {
          scrollHint.classList.add('hidden');
        }
      }

      // Detect when user stops scrolling
      scrollTimeout = setTimeout(() => {
        isScrolling = false;
      }, 100);
    }, { passive: true });

    // Handle resize events
    window.addEventListener('resize', () => {
      this.setupCanvas();
    });
  }

  drawFrame(frameIndex) {
    if (!this.frames[frameIndex]) return;

    const frame = this.frames[frameIndex];
    const width = this.metadata.resolution.width;
    const height = this.metadata.resolution.height;

    // Clear canvas
    this.ctx.clearRect(0, 0, width, height);

    // Draw frame using requestAnimationFrame for smooth rendering
    requestAnimationFrame(() => {
      this.ctx.drawImage(frame, 0, 0, width, height);
    });
  }

  onLoaded() {
    this.isLoaded = true;
    const loadingOverlay = document.getElementById('loadingOverlay');
    const infoPanel = document.getElementById('infoPanel');

    // Hide loading overlay
    if (loadingOverlay) {
      setTimeout(() => {
        loadingOverlay.classList.add('hidden');
      }, 500);
    }

    // Show info panel
    if (infoPanel) {
      setTimeout(() => {
        infoPanel.classList.remove('hidden');
      }, 1000);
    }

    console.log('✨ Animation loaded and ready!');
  }

  onError(message) {
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.querySelector('.loading-text');
    const loadingProgress = document.getElementById('loadingProgress');

    if (loadingText) {
      loadingText.textContent = 'ERROR';
      loadingText.style.color = '#ff3b30';
    }

    if (loadingProgress) {
      loadingProgress.style.background = '#ff3b30';
    }

    console.error('❌ Animation error:', message);
  }

  // Public methods
  getCurrentFrame() {
    return this.frames[this.currentFrameIndex];
  }

  getFrameCount() {
    return this.frames.length;
  }

  getMetadata() {
    return this.metadata;
  }
}

// Initialize animation when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // You can customize these options
  const animation = new ScrollFrameAnimation({
    canvas: document.getElementById('animationCanvas'),
    framesFolder: 'frames',
    metadataFile: 'frames/metadata.json'
  });

  // Make animation available globally for debugging
  window.scrollAnimation = animation;
});
