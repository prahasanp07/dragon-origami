'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { DragonTransition, DragonTransitionRef } from './DragonTransition';

// Register ScrollTrigger plugin
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  gsap.registerPlugin(useGSAP);
}

export function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragonRef = useRef<DragonTransitionRef>(null);

  useGSAP(() => {
    if (!containerRef.current || !dragonRef.current) return;

    // Initialize the canvas player
    dragonRef.current.init();

    // Setup the ScrollTrigger to pin and scrub the sequence
    const st = ScrollTrigger.create({
      trigger: containerRef.current,
      start: 'top top',
      end: '+=4000', // 4-6s equivalent scroll distance (~4000px)
      pin: true,
      scrub: 0.5, // Smooth scrubbing
      onUpdate: (self) => {
        // Scrub through the frames based on scroll progress
        dragonRef.current?.seek(self.progress);
      },
    });

    // Reveal text elements as we scroll
    gsap.fromTo(
      '.hero-title',
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: '+=1000',
          scrub: true,
        }
      }
    );

    gsap.fromTo(
      '.hero-subtitle',
      { opacity: 0 },
      {
        opacity: 1,
        duration: 1,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: containerRef.current,
          start: '+=1000',
          end: '+=2000',
          scrub: true,
        }
      }
    );

    return () => {
      st.kill();
      dragonRef.current?.destroy();
    };
  }, { scope: containerRef });

  return (
    <section ref={containerRef} className="relative w-full h-screen bg-black">
      {/* Canvas Layer */}
      <DragonTransition 
        ref={dragonRef}
        sequencePath="/sequences/dragon/frame_{frame}.webp"
        frameCount={289}
        durationSeconds={4}
        pin={true}
      />

      {/* Typography / Content Layer */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10 px-6">
        <h1 className="hero-title text-5xl md:text-8xl font-bold tracking-tighter text-white text-center">
          ORIGAMI DRAGON
        </h1>
        <p className="hero-subtitle mt-8 text-xl md:text-3xl text-zinc-400 font-light tracking-wide text-center max-w-2xl">
          A cinematic scroll experience.
        </p>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center animate-bounce z-10">
        <span className="text-xs uppercase tracking-widest text-zinc-500 mb-2">Scroll to explore</span>
        <div className="w-[1px] h-12 bg-gradient-to-b from-zinc-500 to-transparent"></div>
      </div>
    </section>
  );
}
