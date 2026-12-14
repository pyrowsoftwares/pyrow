import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { soundFX } from '../ui/sound-effects';
import { LuxurySectionHeading } from '../ui/LuxurySectionHeading';
import { useSectionAnimation, EASE_LUXURY_OUT } from '../ui/ScrollAnimationSystem';

export const HomeIndustries: React.FC = () => {
  const { navigate } = useRouter();
  const { pattern, isMobile } = useSectionAnimation();

  const industries: { label: string; path: string }[] = [
    { label: 'Healthcare & Clinics', path: '/industries/clinics-hospitals' },
    { label: 'Retail Supermarkets', path: '/industries/retail-shops' },
    { label: 'F&B & Cloud Kitchens', path: '/industries/restaurants-cafes' },
    { label: 'Construction & Real Estate', path: '/industries/real-estate-construction' },
    { label: 'Salons, Spas & Beauty', path: '/industries/beauty-salons' },
    { label: 'Education & Academies', path: '/industries/education-academies' },
    { label: 'Photography & Studios', path: '/industries' },
    { label: 'Automotive & Detailing', path: '/industries' },
    { label: 'Digital Agencies', path: '/industries' },
    { label: 'E-Commerce & D2C', path: '/industries/ecommerce-d2c' },
    { label: 'Global Freight & Logistics', path: '/industries/wholesale-distributors' },
    { label: 'Sports & Fitness Gyms', path: '/industries/fitness-gyms' },
  ];

  return (
    <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-200/80 dark:border-white/10">
      <LuxurySectionHeading
        badge="Industries"
        title="We've worked across them all."
        className="mb-12"
      />

      <div className="flex flex-wrap items-center justify-center gap-3 max-w-4xl mx-auto mb-12">
        {industries.map((ind, idx) => {
          // Adjust initial offset based on parent section pattern
          const initialX = pattern === 'slide-from-left' ? (isMobile ? -16 : -30) : pattern === 'slide-from-right' ? (isMobile ? 16 : 30) : 0;
          const initialY = pattern === 'slide-down-reveal' ? -20 : pattern === 'scale-in' || pattern === 'zoom-reveal' ? 0 : 16;
          const initialScale = pattern === 'scale-in' || pattern === 'zoom-reveal' ? 0.88 : 0.94;

          return (
            <motion.button
              key={idx}
              initial={{ opacity: 0, x: initialX, y: initialY, scale: initialScale }}
              whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.1 }}
              transition={{ duration: 0.45, delay: idx * 0.035, ease: EASE_LUXURY_OUT }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                soundFX.playClick();
                navigate(ind.path);
              }}
              className="px-5 py-3 rounded-full bg-white/95 dark:bg-[#070512]/90 border border-slate-200/80 dark:border-white/[0.08] hover:border-violet-500/60 text-xs sm:text-sm font-semibold text-slate-800 dark:text-zinc-200 shadow-sm dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] hover:shadow-[0_12px_30px_-8px_rgba(124,58,237,0.25)] dark:hover:shadow-[0_0_25px_-6px_rgba(139,92,246,0.35)] backdrop-blur-md transition-all cursor-pointer"
            >
              {ind.label}
            </motion.button>
          );
        })}
      </div>

      <div className="text-center">
        <button
          onClick={() => {
            soundFX.playClick();
            navigate('/industries');
          }}
          className="inline-flex items-center gap-2 text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
        >
          <span>See solutions for your business type</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
