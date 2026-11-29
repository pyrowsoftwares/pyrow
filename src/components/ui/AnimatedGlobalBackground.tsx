import React, { useEffect, useRef } from 'react';

interface BubbleSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  pulse: number;
  pulseSpeed: number;
}

/**
 * Executive Ambient Aurora & Atmospheric Mesh Background
 * Features:
 * - Rich multi-stop gradient foundation (pure white #FFFFFF in light, pure black #000000 in dark)
 * - 2 floating glass-morphic luminous ambient bubbles
 * - Gentle upward floating ambient bubble sparks like the classic Pyrow look
 */
export const AnimatedGlobalBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const colors = [
      '#7C3AED', // Pyrow Electric Violet
      '#8B5CF6', // Vibrant Purple
      '#A855F7', // Neon Lavender
      '#C084FC', // Violet Glow
      '#6366F1', // Electric Indigo
      '#EC4899', // Cyber Pink Accent
    ];

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Optimized gentle floating ambient bubble sparks (capped at 25 for 120fps smoothness)
    const count = Math.min(Math.floor((width * height) / 55000), 25);
    const particles: BubbleSpark[] = [];

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -(Math.random() * 0.35 + 0.12), // Gentle upward drift
        size: Math.random() * 2.2 + 1.0,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.45 + 0.25,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: Math.random() * 0.02 + 0.01,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.classList.contains('dark');

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += p.pulseSpeed;

        // Wrap around seamlessly
        if (p.y < -15) {
          p.y = height + 15;
          p.x = Math.random() * width;
        }
        if (p.x < -15) p.x = width + 15;
        if (p.x > width + 15) p.x = -15;

        const currentSize = p.size + Math.sin(p.pulse) * 0.45;
        const currentAlpha = p.alpha * (0.8 + Math.sin(p.pulse) * 0.2);

        ctx.globalAlpha = isDark ? currentAlpha : currentAlpha * 0.7;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.6, currentSize), 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none" aria-hidden="true">
      {/* 1. Light Mode Ambient Radiant Gradient System (Pure White Foundation) */}
      <div 
        className="absolute inset-0 transition-opacity duration-700 opacity-100 dark:opacity-0"
        style={{
          background: `
            radial-gradient(ellipse 90% 60% at 15% 10%, rgba(124, 58, 237, 0.14) 0%, transparent 60%),
            radial-gradient(ellipse 80% 50% at 85% 18%, rgba(99, 102, 241, 0.12) 0%, transparent 55%),
            radial-gradient(circle at 50% 45%, rgba(168, 85, 247, 0.10) 0%, transparent 50%),
            radial-gradient(ellipse 90% 60% at 10% 75%, rgba(139, 92, 246, 0.12) 0%, transparent 60%),
            radial-gradient(circle at 50% 95%, rgba(124, 58, 237, 0.12) 0%, transparent 50%)
          `,
        }}
      />

      {/* 1B. Dark Mode Ambient Radiant Gradient System (Pure Black #000000 Foundation) */}
      <div 
        className="absolute inset-0 transition-opacity duration-700 opacity-0 dark:opacity-100"
        style={{
          background: `
            radial-gradient(ellipse 90% 60% at 15% 10%, rgba(124, 58, 237, 0.22) 0%, transparent 60%),
            radial-gradient(ellipse 80% 50% at 85% 18%, rgba(99, 102, 241, 0.18) 0%, transparent 60%),
            radial-gradient(circle at 50% 45%, rgba(168, 85, 247, 0.15) 0%, transparent 55%),
            radial-gradient(ellipse 90% 60% at 10% 75%, rgba(139, 92, 246, 0.18) 0%, transparent 65%),
            radial-gradient(ellipse 80% 50% at 90% 85%, rgba(217, 70, 239, 0.14) 0%, transparent 60%),
            radial-gradient(circle at 50% 95%, rgba(124, 58, 237, 0.20) 0%, transparent 55%)
          `,
        }}
      />

      {/* 2. Precision Architectural Grid Overlay */}
      <div
        className="absolute inset-0 opacity-[0.04] dark:opacity-[0.035]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(124, 58, 237, 0.5) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(124, 58, 237, 0.5) 1px, transparent 1px)
          `,
          backgroundSize: '56px 56px',
        }}
      />

      {/* 3. Fluid Hardware-Accelerated Floating Aurora Orbs */}
      <div 
        className="absolute -top-32 -left-32 w-[600px] sm:w-[900px] h-[600px] sm:h-[900px] rounded-full bg-gradient-to-br from-violet-600/25 via-purple-500/15 to-transparent dark:from-violet-600/24 dark:via-purple-600/14 blur-[120px] will-change-transform animate-[pulse_8s_ease-in-out_infinite]"
      />
      <div 
        className="absolute top-1/4 -right-40 w-[550px] sm:w-[850px] h-[550px] sm:h-[850px] rounded-full bg-gradient-to-bl from-indigo-500/20 via-violet-500/15 to-transparent dark:from-indigo-600/20 dark:via-violet-600/14 blur-[130px] will-change-transform animate-[pulse_11s_ease-in-out_infinite]"
      />

      {/* 4. Two Classic Floating Ambient Bubbles (Gentle Organic Floating Physics) */}
      {/* Floating Ambient Bubble 1 (Mid-Left Floating Orb) */}
      <div 
        className="absolute top-1/3 left-[8%] w-[280px] sm:w-[420px] h-[280px] sm:h-[420px] rounded-full bg-gradient-to-tr from-violet-600/20 via-fuchsia-500/12 to-transparent dark:from-violet-600/22 dark:via-purple-500/14 dark:to-transparent border border-violet-400/20 dark:border-violet-500/25 blur-[50px] sm:blur-[70px] will-change-transform animate-[floatSlow_8s_ease-in-out_infinite]"
      />

      {/* Floating Ambient Bubble 2 (Lower-Right Floating Orb) */}
      <div 
        className="absolute top-2/3 right-[10%] w-[260px] sm:w-[380px] h-[260px] sm:h-[380px] rounded-full bg-gradient-to-bl from-indigo-500/20 via-violet-500/12 to-transparent dark:from-indigo-600/20 dark:via-cyan-500/10 dark:to-transparent border border-indigo-400/20 dark:border-indigo-500/25 blur-[45px] sm:blur-[65px] will-change-transform animate-[floatSlow_10s_ease-in-out_infinite]"
        style={{ animationDirection: 'reverse' }}
      />

      {/* 5. Gentle Floating Bubble Sparks Canvas (Classic Pyrow Upward Drift) */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
    </div>
  );
};
