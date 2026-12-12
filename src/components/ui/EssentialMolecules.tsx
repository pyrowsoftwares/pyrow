import React from 'react';
import { motion } from 'framer-motion';
import {
  Zap,
  ShieldCheck,
  Server,
  Sparkles,
  Layers,
  Lock,
} from 'lucide-react';
import { soundFX } from './sound-effects';
import { LuxuryScrollCard } from './LuxuryScrollCard';
import { LuxurySectionHeading } from './LuxurySectionHeading';

interface MoleculeItem {
  id: string;
  number: string;
  title: string;
  accent: string;
  badge: string;
  desc: string;
  icon: React.ReactNode;
  specs: string[];
}

export const EssentialMolecules: React.FC = () => {
  const molecules: MoleculeItem[] = [
    {
      id: 'perf',
      number: '01',
      title: 'Fast Speed Everywhere',
      accent: 'text-violet-600 dark:text-violet-400',
      badge: 'Under 1 Sec Load',
      desc: 'Websites, bills, and reports open right away on both mobile phones and shop computers—even on regular 4G internet.',
      icon: <Zap className="w-5 h-5 text-violet-600 dark:text-violet-400" />,
      specs: ['99+ Google Speed Score', 'Works Smoothly on Mobile', 'Instant Search & Reports'],
    },
    {
      id: 'resilience',
      number: '02',
      title: 'Always Running, Never Down',
      accent: 'text-cyan-600 dark:text-cyan-400',
      badge: '99.99% Uptime',
      desc: 'Reliable cloud hosting and automatic daily backups keep your billing, website, and customer data safe every day.',
      icon: <Server className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />,
      specs: ['Automatic Cloud Recovery', 'Daily Auto Backups', 'Zero-Downtime Updates'],
    },
    {
      id: 'security',
      number: '03',
      title: 'Safe & Private Data',
      accent: 'text-emerald-600 dark:text-emerald-400',
      badge: 'Bank-Level Safe',
      desc: 'Strong encryption, staff-wise login permissions, and protected accounts keep your business numbers strictly yours.',
      icon: <Lock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
      specs: ['Protected Customer Records', 'Role-Based Staff Logins', 'Regular Security Checks'],
    },
    {
      id: 'ux',
      number: '04',
      title: 'Easy for Anyone to Use',
      accent: 'text-purple-600 dark:text-purple-400',
      badge: '10-Min Learning',
      desc: 'Clean, clutter-free screens designed for real shop owners and office staff—no technical training needed.',
      icon: <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
      specs: ['Clear Big Buttons', 'Simple Checkout & Forms', 'Easy on Mobile & Desktop'],
    },
    {
      id: 'scale',
      number: '05',
      title: 'Grows With Your Business',
      accent: 'text-fuchsia-600 dark:text-fuchsia-400',
      badge: 'Handles Rush Hours',
      desc: 'Stays fast whether you have 1 shop or 25 branches—built to handle festival rush traffic and thousands of bills.',
      icon: <Layers className="w-5 h-5 text-fuchsia-600 dark:text-fuchsia-400" />,
      specs: ['Ready for Multiple Branches', 'Smooth During Peak Rush', 'Live Sync Across Devices'],
    },
    {
      id: 'ip',
      number: '06',
      title: '100% Yours From Day 1',
      accent: 'text-amber-600 dark:text-amber-400',
      badge: 'No Lock-In',
      desc: 'You own your website, domain, software, and customer data completely—with zero hidden licensing traps.',
      icon: <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
      specs: ['Full Account & Code Handover', 'Clear Documentation', 'Complete Data Ownership'],
    },
  ];

  return (
    <section className="relative w-full py-16 sm:py-24 bg-transparent text-slate-900 dark:text-white overflow-hidden transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <LuxurySectionHeading
          align="left"
          badge={
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/25 dark:border-violet-500/30 text-xs font-mono text-violet-700 dark:text-violet-300 font-semibold shadow-sm backdrop-blur-sm transition-colors">
              <Sparkles className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
              <span>Our Quality Promise</span>
            </div>
          }
          title={
            <>
              Great Software Shouldn&apos;t Be Complicated.{' '}
              <span className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 dark:from-violet-400 dark:via-purple-300 dark:to-fuchsia-400 bg-clip-text text-transparent">
                Built on 6 Simple Promises.
              </span>
            </>
          }
          subtitle="Every website, app, and billing system we create follows these 6 everyday rules."
        />

        {/* Molecules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {molecules.map((m, idx) => (
            <LuxuryScrollCard
              key={m.id}
              index={idx}
              columns={3}
              className="group p-6 sm:p-7 rounded-3xl bg-white/95 dark:bg-[#070512]/90 hover:bg-white dark:hover:bg-[#0e0922]/95 border border-slate-200/90 dark:border-white/[0.08] hover:border-violet-500/50 dark:hover:border-violet-500/50 shadow-sm dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] hover:shadow-xl dark:hover:shadow-[0_20px_45px_-10px_rgba(124,58,237,0.35)] backdrop-blur-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-white/[0.06] transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-white/[0.05] group-hover:bg-violet-50 dark:group-hover:bg-violet-500/20 border border-slate-200 dark:border-white/[0.08] group-hover:border-violet-300 dark:group-hover:border-violet-500/40 flex items-center justify-center transition-colors">
                      {m.icon}
                    </div>
                    <span className="text-xs font-mono font-semibold tracking-widest text-slate-500 dark:text-zinc-500 group-hover:text-violet-700 dark:group-hover:text-violet-300 transition-colors">
                      {m.number}
                    </span>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-700 dark:text-zinc-300 transition-colors">
                    {m.badge}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display mb-2.5 group-hover:text-violet-700 dark:group-hover:text-violet-200 transition-colors">
                  {m.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed mb-6 transition-colors">
                  {m.desc}
                </p>
              </div>

              {/* Specs */}
              <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06] space-y-1.5 transition-colors">
                {m.specs.map((spec, sIdx) => (
                  <div key={sIdx} className="flex items-center gap-2 text-xs font-mono text-slate-700 dark:text-zinc-300 transition-colors">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-500 dark:bg-violet-400 flex-shrink-0" />
                    <span>{spec}</span>
                  </div>
                ))}
              </div>
            </LuxuryScrollCard>
          ))}
        </div>
      </div>
    </section>
  );
};