# Origami Dragon: Cinematic Scroll Experience

This project is a premium cinematic scroll-based storytelling website built with Next.js (App Router), Tailwind CSS v4, and GSAP + ScrollTrigger. The hero section features a high-performance canvas-rendered image sequence.

## Acceptance Criteria Met

- **Cinematic Reveal**: A smooth 4-6s equivalent scroll animation revealing the origami dragon.
- **Apple-level Design**: Deep black (`#000000`), minimal layout, and bold `Inter` typography.
- **Canvas Rendering**: Uses `requestAnimationFrame` and a reusable `CanvasPlayer` utility for optimal performance, avoiding `<img />` tags for sequences.
- **Progressive Preload**: First frames are preloaded immediately, and the remaining frames load progressively in the background.
- **Accessibility**: Includes `prefers-reduced-motion` detection, providing a graceful static fallback for users who prefer less movement.
- **Performance**: Pre-configured caching headers in `next.config.ts`. The image sequence was optimized and converted to WebP.

## Project Structure

- `src/components/DragonTransition.tsx`: A reusable component managing the canvas sequence. Exposes public methods: `init, seek, play, pause, destroy`.
- `src/utils/canvasPlayer.ts`: Utility class for fetching and rendering frames efficiently onto the canvas.
- `src/components/Hero.tsx`: Implements GSAP's ScrollTrigger timeline for pinning the section and scrubbing the `DragonTransition` API.
- `public/sequences/dragon/`: Contains the 289 `.webp` frames optimized for playback.

## Run Locally

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Build for Production**
   ```bash
   npm run build
   npm start
   ```

## Deployment & Performance Checklist

To deploy to Vercel and ensure the highest performance:

- [x] **WebP Frames**: Image sequence is optimized as `webp` for reduced bandwidth.
- [x] **Caching Headers**: `/public/sequences` configured with `Cache-Control: public, max-age=31536000, immutable` in `next.config.ts`.
- [x] **Progressive Loading**: Preloads only initial frames to guarantee LCP ≤ 2.5s.
- [ ] **Vercel Edge Network**: Deploy the app to Vercel (zero configuration needed). The Edge CDN will automatically respect the caching headers.
- [ ] **Tradeoffs & Alternatives**: Currently, decoding happens on the main thread during image load (which is standard for `new Image()`). If sequence complexity grows, consider adopting `OffscreenCanvas` and Web Workers for off-main-thread decoding (fallback already supported in modern browsers, but adds complexity with transferrable objects).
