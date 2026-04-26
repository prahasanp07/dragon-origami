'use client';

import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { CanvasPlayer } from '@/utils/canvasPlayer';
import { useMediaQuery } from '@/hooks/useMediaQuery';

export interface DragonTransitionProps {
  sequencePath: string;
  frameCount: number;
  durationSeconds?: number;
  easing?: string;
  accentColor?: string;
  pin?: boolean;
}

export interface DragonTransitionRef {
  init: () => void;
  seek: (progress: number) => void;
  play: () => void;
  pause: () => void;
  destroy: () => void;
}

export const DragonTransition = forwardRef<DragonTransitionRef, DragonTransitionProps>(
  ({ sequencePath, frameCount, durationSeconds = 4, easing = 'none', accentColor = '#ffffff', pin = true }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<CanvasPlayer | null>(null);
    const [isReady, setIsReady] = useState(false);
    
    // Accessibility: Reduced motion check
    const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

    // Forward API to parent component
    useImperativeHandle(ref, () => ({
      init: () => {
        if (!playerRef.current && canvasRef.current && !prefersReducedMotion) {
          playerRef.current = new CanvasPlayer({
            canvas: canvasRef.current,
            sequencePath,
            frameCount,
            onReady: () => setIsReady(true),
          });
          playerRef.current.init();
        }
      },
      seek: (progress: number) => {
        if (playerRef.current) {
          playerRef.current.seek(progress);
        }
      },
      play: () => {
        // Simple play implementation if needed outside of scroll
      },
      pause: () => {
        // Simple pause implementation
      },
      destroy: () => {
        if (playerRef.current) {
          playerRef.current.destroy();
          playerRef.current = null;
        }
      }
    }));

    // Handle Resize
    useEffect(() => {
      const handleResize = () => {
        if (canvasRef.current && containerRef.current) {
          const { clientWidth, clientHeight } = containerRef.current;
          canvasRef.current.width = clientWidth * window.devicePixelRatio;
          canvasRef.current.height = clientHeight * window.devicePixelRatio;
        }
      };

      handleResize();
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Cleanup on unmount
    useEffect(() => {
      return () => {
        if (playerRef.current) {
          playerRef.current.destroy();
        }
      };
    }, []);

    if (prefersReducedMotion) {
      // Static fallback for reduced motion
      return (
        <div 
          className="w-full h-full flex items-center justify-center bg-black bg-center bg-no-repeat bg-cover"
          style={{ backgroundImage: `url(${sequencePath.replace('{frame}', String(frameCount).padStart(4, '0'))})` }}
        >
          <div className="absolute inset-0 bg-black/40" />
        </div>
      );
    }

    return (
      <div 
        ref={containerRef} 
        className="relative w-full h-screen overflow-hidden bg-black"
        aria-hidden="true"
      >
        <canvas 
          ref={canvasRef} 
          className="w-full h-full block object-cover transition-opacity duration-1000"
          style={{ opacity: isReady ? 1 : 0 }}
        />
        
        {/* Loading State */}
        {!isReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-black">
            <div className="w-8 h-8 border-2 border-t-white border-white/20 rounded-full animate-spin" />
          </div>
        )}
      </div>
    );
  }
);

DragonTransition.displayName = 'DragonTransition';
