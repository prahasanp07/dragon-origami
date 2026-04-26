export interface CanvasPlayerOptions {
  canvas: HTMLCanvasElement;
  sequencePath: string; // e.g., '/sequences/dragon/frame_{frame}.webp'
  frameCount: number;
  onLoadProgress?: (progress: number) => void;
  onReady?: () => void;
}

export class CanvasPlayer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private sequencePath: string;
  private frameCount: number;
  private frames: (HTMLImageElement | null)[] = [];
  private currentFrameIndex: number = 0;
  private loadProgress: number = 0;
  private rafId: number | null = null;
  
  private onLoadProgress?: (progress: number) => void;
  private onReady?: () => void;

  constructor(options: CanvasPlayerOptions) {
    this.canvas = options.canvas;
    this.ctx = this.canvas.getContext('2d', { alpha: false, willReadFrequently: false });
    this.sequencePath = options.sequencePath;
    this.frameCount = options.frameCount;
    this.onLoadProgress = options.onLoadProgress;
    this.onReady = options.onReady;
    
    // Initialize array
    this.frames = new Array(this.frameCount).fill(null);
  }

  public async init() {
    // 1. Preload first N frames for immediate display
    const preloadCount = Math.min(8, this.frameCount);
    await this.loadFrames(0, preloadCount);
    
    if (this.onReady) {
      this.onReady();
    }
    
    // Draw first frame
    this.drawFrame(0);

    // 2. Progressively load the rest
    this.loadRemainingFrames(preloadCount);
  }

  private async loadFrames(start: number, end: number) {
    const promises: Promise<void>[] = [];
    
    for (let i = start; i < end; i++) {
      if (this.frames[i]) continue;
      
      const promise = new Promise<void>((resolve, reject) => {
        const img = new Image();
        // Zero-pad the frame index (e.g., 0001, 0002)
        const frameStr = String(i + 1).padStart(4, '0');
        img.src = this.sequencePath.replace('{frame}', frameStr);
        
        img.onload = () => {
          this.frames[i] = img;
          this.updateProgress();
          resolve();
        };
        
        img.onerror = (e) => {
          console.error(`Failed to load frame ${i + 1}`, e);
          resolve(); // Resolve anyway to not break the chain
        };
      });
      
      promises.push(promise);
    }
    
    await Promise.all(promises);
  }

  private async loadRemainingFrames(startIndex: number) {
    // Load in chunks of 20 for better performance
    const chunkSize = 20;
    
    for (let i = startIndex; i < this.frameCount; i += chunkSize) {
      const end = Math.min(i + chunkSize, this.frameCount);
      await this.loadFrames(i, end);
      // Small yield to main thread
      await new Promise(resolve => setTimeout(resolve, 10));
    }
  }

  private updateProgress() {
    const loadedFrames = this.frames.filter(f => f !== null).length;
    this.loadProgress = loadedFrames / this.frameCount;
    if (this.onLoadProgress) {
      this.onLoadProgress(this.loadProgress);
    }
  }

  public seek(progress: number) {
    // progress is 0.0 to 1.0
    const frameIndex = Math.min(
      this.frameCount - 1,
      Math.max(0, Math.floor(progress * this.frameCount))
    );
    
    if (frameIndex !== this.currentFrameIndex) {
      this.currentFrameIndex = frameIndex;
      this.scheduleDraw();
    }
  }

  private scheduleDraw() {
    if (this.rafId === null) {
      this.rafId = requestAnimationFrame(() => {
        this.drawFrame(this.currentFrameIndex);
        this.rafId = null;
      });
    }
  }

  private drawFrame(index: number) {
    if (!this.ctx || !this.canvas) return;
    
    const img = this.frames[index];
    if (!img) return; // Skip if frame is not loaded yet

    // Calculate aspect ratio fit (cover)
    const canvasRatio = this.canvas.width / this.canvas.height;
    const imgRatio = img.width / img.height;
    
    let drawWidth = this.canvas.width;
    let drawHeight = this.canvas.height;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      drawHeight = this.canvas.width / imgRatio;
      offsetY = (this.canvas.height - drawHeight) / 2;
    } else {
      drawWidth = this.canvas.height * imgRatio;
      offsetX = (this.canvas.width - drawWidth) / 2;
    }

    // Fill background with black
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Draw image
    this.ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  }

  public destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.frames = [];
    this.ctx = null;
  }
}
