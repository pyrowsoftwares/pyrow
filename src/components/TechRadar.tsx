import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, CheckCircle2 } from 'lucide-react';
import { Badge } from './ui/badge';
import { soundFX } from './ui/sound-effects';
import { LuxurySectionHeading } from './ui/LuxurySectionHeading';
import { LuxuryScrollCard } from './ui/LuxuryScrollCard';

interface TechItem {
  name: string;
  category: 'frontend' | 'backend' | 'mobile' | 'cloud' | 'data' | 'growth';
  tier: 'Production Core' | 'High-Throughput' | 'Enterprise Scale';
  metric: string;
  summary: string;
}

export const TechRadar: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const technologies: TechItem[] = [
    {
      name: 'Fast Web Screens',
      category: 'frontend',
      tier: 'Production Core',
      metric: 'Under 1 Sec',
      summary: 'Clean, mobile-friendly pages that open right away on any phone or computer.',
    },
    {
      name: 'Error-Free Reliability',
      category: 'frontend',
      tier: 'Production Core',
      metric: '100% Checked',
      summary: 'Carefully tested buttons, forms, and calculations so bills and reports never go wrong.',
    },
    {
      name: 'Smooth Clean Design',
      category: 'frontend',
      tier: 'Production Core',
      metric: 'Easy to Use',
      summary: 'Readable text, clear menus, and smooth navigation for any staff member or customer.',
    },
    {
      name: 'High-Speed Billing Engine',
      category: 'backend',
      tier: 'High-Throughput',
      metric: '50,000+ Users',
      summary: 'Handles heavy rush-hour billing, stock updates, and reports without slowing down.',
    },
    {
      name: 'WhatsApp & Auto Workflows',
      category: 'backend',
      tier: 'Production Core',
      metric: 'Instant Sync',
      summary: 'Connects your website, enquiry forms, and billing directly to WhatsApp and email.',
    },
    {
      name: 'Safe Cloud Database',
      category: 'data',
      tier: 'Enterprise Scale',
      metric: 'Zero Data Loss',
      summary: 'Rock-solid storage with automatic daily backups and protected customer records.',
    },
    {
      name: 'Live Stock & Speed Cache',
      category: 'data',
      tier: 'High-Throughput',
      metric: 'Instant Load',
      summary: 'Keeps product lists, logins, and branch stock updated in real time.',
    },
    {
      name: 'Android & iPhone Apps',
      category: 'mobile',
      tier: 'Production Core',
      metric: 'Both Stores',
      summary: 'Smooth mobile apps for your customers, delivery staff, and managers.',
    },
    {
      name: 'Fingerprint & Face Login',
      category: 'mobile',
      tier: 'Enterprise Scale',
      metric: '100% Secure',
      summary: 'Fast, secure mobile logins and notifications built for everyday use.',
    },
    {
      name: 'Reliable Cloud Hosting',
      category: 'cloud',
      tier: 'Enterprise Scale',
      metric: '99.99% Uptime',
      summary: 'Your website and software stay online 24/7 with zero server headaches.',
    },
    {
      name: 'Zero-Downtime Updates',
      category: 'cloud',
      tier: 'Production Core',
      metric: 'Always Live',
      summary: 'New features and improvements roll out smoothly without stopping your work.',
    },
    {
      name: 'Meta Ads & Google Ads',
      category: 'growth',
      tier: 'High-Throughput',
      metric: 'Real Leads',
      summary: 'Smart ad tracking so you know exactly how many calls and enquiries each rupee brings.',
    },
  ];

  const categories = [
    { id: 'all', label: 'All Technologies' },
    { id: 'frontend', label: 'Frontend & UI' },
    { id: 'backend', label: 'Backend & APIs' },
    { id: 'mobile', label: 'Mobile Engineering' },
    { id: 'data', label: 'Databases & Cache' },
    { id: 'cloud', label: 'Cloud & Infrastructure' },
    { id: 'growth', label: 'Growth & Ads API' },
  ];

  const filtered =
    activeCategory === 'all'
      ? technologies
      : technologies.filter((t) => t.category === activeCategory);

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  return (
    <section id="tech-radar" className="relative py-16 sm:py-20 lg:py-24 bg-transparent transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <LuxurySectionHeading
          align="left"
          badge="Proven & Reliable Tools"
          title={
            <>
              Trusted Systems.{' '}
              <span className="text-violet-600 dark:text-violet-400 font-bold">
                Built to Grow With You.
              </span>
            </>
          }
          subtitle="We build with reliable, proven tools so your website, billing, and mobile app stay fast, safe, and trouble-free."
          className="mb-10 sm:mb-12"
        />

        {/* Category Filter Pills */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.08 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 scrollbar-none"
        >
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                soundFX.playClick();
                setActiveCategory(c.id);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${activeCategory === c.id
                  ? 'bg-violet-600 text-white shadow-md shadow-violet-500/25 border border-violet-400/30'
                  : 'bg-white/95 dark:bg-[#070512]/90 text-slate-700 dark:text-zinc-400 border border-slate-200/90 dark:border-white/[0.08] hover:border-violet-500/40 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]'
                }`}
            >
              {c.label}
            </button>
          ))}
        </motion.div>

        {/* Technologies Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {filtered.map((tech, idx) => (
            <LuxuryScrollCard
              key={tech.name}
              index={idx}
              columns={4}
              className="p-5 sm:p-6 rounded-2xl bg-white/95 dark:bg-[#070512]/90 backdrop-blur-xl border border-slate-200/90 dark:border-white/[0.08] hover:border-violet-500/50 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-all"
            >
              <div className="flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant="secondary" className="text-[10px] font-mono px-2 py-0.5 rounded-md text-slate-600 dark:text-zinc-400 font-semibold border border-slate-200/80 dark:border-white/[0.08]">
                      {tech.tier}
                    </Badge>
                    <span className="text-xs font-mono font-bold text-violet-600 dark:text-purple-400">
                      {tech.metric}
                    </span>
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-purple-400 transition-colors">
                    {tech.name}
                  </h4>
                  <p className="mt-2 text-xs text-slate-600 dark:text-zinc-400 leading-relaxed font-sans">
                    {tech.summary}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center gap-1.5 text-[10px] font-mono text-slate-500 dark:text-zinc-500 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                  <span>Production Hardened Standard</span>
                </div>
              </div>
            </LuxuryScrollCard>
          ))}
        </div>
      </div>
    </section>
  );
};
