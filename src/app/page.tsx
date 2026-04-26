import { Hero } from '@/components/Hero';

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white selection:bg-white selection:text-black">
      <Hero />
      
      {/* Additional filler content to allow scrolling past the pinned hero */}
      <section className="h-screen w-full flex items-center justify-center bg-black border-t border-zinc-900">
        <div className="max-w-4xl px-8 text-center">
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            The Journey Continues
          </h2>
          <p className="text-xl text-zinc-400 font-light leading-relaxed">
            This demonstrates the perfect cinematic transition. The hero section unpins and flows naturally into the rest of your Apple-quality editorial content.
          </p>
        </div>
      </section>
    </main>
  );
}
