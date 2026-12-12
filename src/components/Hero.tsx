import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Shield, TrendingUp, Clock, CheckCircle2 } from 'lucide-react';
import { MagneticButton } from './ui/MagneticButton';
import { MetricCounter } from './ui/MetricCounter';
import { HeroUntanglingThread } from './ui/HeroUntanglingThread';
import { soundFX } from './ui/sound-effects';
import { useRouter } from '../context/RouterContext';

interface HeroProps {
  onOpenStrategyCall: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenStrategyCall }) => {
  const { navigate } = useRouter();

  const quickHighlights = [
    { label: 'POS & GST Billing', path: '/products/pos-software', dot: 'bg-emerald-500' },
    { label: 'Business Websites & Stores', path: '/services/website-development', dot: 'bg-cyan-500' },
    { label: 'Android & iOS Apps', path: '/services/mobile-app-development', dot: 'bg-violet-500' },
    { label: 'Google & Meta Ads', path: '/services/digital-marketing', dot: 'bg-amber-500' },
  ];

  return (
    <div id="hero" className="relative w-full max-w-[100vw] overflow-x-clip bg-transparent">
      {/* 1. Interactive Untangling Thread Intro Animation */}
      <HeroUntanglingThread />

      {/* 2. Main Hero Section */}
      <section
        id="hero-main"
        className="relative w-full max-w-[100vw] pt-14 sm:pt-20 pb-14 sm:pb-20 overflow-hidden bg-transparent"
        aria-label="Pyrow Websites, Billing Software & Marketing"
      >
        {/* Light Mode Soft Ambient Glow */}
        <div className="dark:hidden absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[420px] bg-gradient-to-r from-violet-400/12 via-purple-300/12 to-indigo-400/12 rounded-full blur-3xl pointer-events-none" />
        </div>

        <div className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10 flex flex-col items-center">
          {/* Eyebrow Trust Badge */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center justify-center gap-2.5 px-4 py-1.5 rounded-full bg-white/85 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-zinc-300 mb-6 backdrop-blur-md shadow-sm max-w-[94vw] flex-wrap"
          >
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-500">
              <span>★★★★★</span>
              <span className="text-slate-900 dark:text-white">4.9/5 Rated</span>
            </span>
            <span className="text-slate-300 dark:text-white/20 hidden sm:inline">•</span>
            <span className="text-slate-700 dark:text-zinc-200 font-medium">
              Serving Puducherry, Karaikal &amp; Tamil Nadu
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 pl-2.5 border-l border-slate-300 dark:border-white/10 font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>100% Ownership</span>
            </span>
          </motion.div>

          {/* Primary Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="w-full text-3xl sm:text-5xl md:text-6xl font-bold font-display tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-[1.14] text-center"
          >
            Websites, Billing Software &amp; Apps to{' '}
            <span className="bg-gradient-to-r from-violet-600 via-purple-500 to-indigo-500 dark:from-violet-400 dark:via-purple-300 dark:to-indigo-400 bg-clip-text text-transparent">
              Grow Your Business
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-base sm:text-lg md:text-xl text-slate-600 dark:text-zinc-300 max-w-2xl mx-auto leading-relaxed text-center font-normal"
          >
            Whether you run a shop, clinic, office, or brand, we build easy-to-use software for your daily work and bring real customers to your door.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-full mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 max-w-xs sm:max-w-none mx-auto"
          >
            <MagneticButton
              variant="primary"
              size="lg"
              onClick={onOpenStrategyCall}
              icon={<Sparkles className="w-4 h-4 text-violet-200" />}
              className="w-full sm:w-auto justify-center shadow-md shadow-violet-600/20"
            >
              Book a Free Call
            </MagneticButton>

            <MagneticButton
              variant="secondary"
              size="lg"
              onClick={() => navigate('/products')}
              icon={<ArrowRight className="w-4 h-4 text-slate-600 dark:text-zinc-400 group-hover:translate-x-1 transition-transform" />}
              className="w-full sm:w-auto justify-center backdrop-blur-xl border border-slate-200 dark:border-white/[0.08]"
            >
              See Our Products
            </MagneticButton>
          </motion.div>

          {/* Quick Clickable Offerings Row */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.15 }}
            transition={{ duration: 0.65, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 max-w-3xl mx-auto"
          >
            {quickHighlights.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  soundFX.playClick();
                  navigate(item.path);
                }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] text-xs font-medium text-slate-700 dark:text-zinc-200 shadow-sm backdrop-blur-md hover:border-violet-500/40 hover:text-violet-600 dark:hover:text-violet-300 transition-colors"
              >
                <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                <span>{item.label}</span>
              </a>
            ))}
          </motion.div>
        </div>

        {/* Clean 4-Metric Trust Card */}
        <div className="relative z-10 mt-10 sm:mt-12 max-w-5xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-white/[0.02] backdrop-blur-2xl shadow-xl shadow-purple-500/5 py-6 sm:py-7 px-6 sm:px-10"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div className="flex flex-col items-center">
                <div className="text-3xl sm:text-4xl font-black font-display text-slate-900 dark:text-white flex items-center gap-1">
                  <MetricCounter end={150} suffix="+" />
                </div>
                <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-zinc-400 mt-1 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>Projects Delivered</span>
                </span>
              </div>

              <div className="flex flex-col items-center">
                <div className="text-3xl sm:text-4xl font-black font-display text-slate-900 dark:text-white flex items-center gap-1">
                  <MetricCounter end={99} suffix=".98%" />
                </div>
                <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-zinc-400 mt-1 flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Reliable Uptime</span>
                </span>
              </div>

              <div className="flex flex-col items-center">
                <div className="text-3xl sm:text-4xl font-black font-display text-slate-900 dark:text-white flex items-center gap-1">
                  <MetricCounter end={4} suffix=".2x" />
                </div>
                <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-zinc-400 mt-1 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>Avg. Ad Return</span>
                </span>
              </div>

              <div className="flex flex-col items-center">
                <div className="text-3xl sm:text-4xl font-black font-display text-slate-900 dark:text-white flex items-center gap-1">
                  <MetricCounter end={14} suffix=" Days" />
                </div>
                <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-zinc-400 mt-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                  <span>First Working Demo</span>
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};
