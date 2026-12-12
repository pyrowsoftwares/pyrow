import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MessageSquare,
  PhoneCall,
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  CheckCircle,
  ArrowRight,
  ShieldCheck,
  Send,
  Zap,
  Globe2,
} from 'lucide-react';
import { MagneticButton } from './ui/MagneticButton';
import { soundFX } from './ui/sound-effects';
import { PyrowLoader } from './ui/PyrowLoader';
import { submitEnquiry } from '../lib/supabase';
import { validateName, validatePhone, validateEmail, validateField } from '../lib/formValidation';
import { showValidationError } from '../lib/sweetAlert';

interface ProjectEstimatorProps {
  onOpenStrategyCall: () => void;
}

export const ProjectEstimator: React.FC<ProjectEstimatorProps> = ({
  onOpenStrategyCall,
}) => {
  const [selectedDisciplines, setSelectedDisciplines] = useState<string[]>([
    'Website & E-Commerce Store',
  ]);
  const [selectedTimeline, setSelectedTimeline] = useState('1 - 3 Months');
  const [selectedBudget, setSelectedBudget] = useState('Growth Tier (Scaling Business)');
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  // Real-time and On-Blur Validation Handlers
  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const val = contactForm[field as keyof typeof contactForm] || '';
    const res = validateField(field, val);
    setErrors((prev) => ({ ...prev, [field]: res.isValid ? '' : (res.error || '') }));
  };

  const handleChange = (field: string, rawVal: string) => {
    const value = field === 'phone' ? rawVal.replace(/[^0-9+\s\-()]/g, '') : rawVal;
    setContactForm((prev) => ({ ...prev, [field]: value }));

    if (field === 'name' && /\d/.test(value)) {
      setErrors((prev) => ({ ...prev, name: 'Name cannot contain numbers.' }));
      return;
    }

    if (touched[field] || errors[field]) {
      const res = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: res.isValid ? '' : (res.error || '') }));
    } else {
      if (field === 'phone' && value.replace(/\D/g, '').length >= 10) {
        const res = validatePhone(value);
        if (res.isValid) {
          setErrors((prev) => ({ ...prev, phone: '' }));
        }
      }
    }
  };

  const disciplines = [
    'Website & E-Commerce Store',
    'Custom Business ERP Software',
    'Android & iOS Mobile Apps',
    'Google & Meta Ads (High-ROAS)',
    'Billing & Barcode POS System',
    'WhatsApp AI Automation Bot',
  ];

  const timelines = ['Urgent (< 1 Month)', '1 - 3 Months', '3 - 6 Months', 'Ongoing Retainer'];

  const budgets = [
    'Starter Tier (Essential MVP)',
    'Growth Tier (Scaling Business)',
    'Enterprise Scale (Multi-Branch)',
    'Full Ecosystem (Custom End-to-End)',
  ];

  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleDiscipline = (item: string) => {
    soundFX.playClick();
    if (selectedDisciplines.includes(item)) {
      if (selectedDisciplines.length > 1) {
        setSelectedDisciplines(selectedDisciplines.filter((d) => d !== item));
      }
    } else {
      setSelectedDisciplines([...selectedDisciplines, item]);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Validate Your Name
    const nameCheck = validateName(contactForm.name);
    if (!nameCheck.isValid) {
      setErrors((prev) => ({ ...prev, name: nameCheck.error || '' }));
      showValidationError(nameCheck.error || 'Please enter your actual name.', 'Name Validation');
      return;
    }

    // 2. Validate Email
    const emailCheck = validateEmail(contactForm.email);
    if (!emailCheck.isValid) {
      setErrors((prev) => ({ ...prev, email: emailCheck.error || '' }));
      showValidationError(emailCheck.error || 'Please enter a valid email address.', 'Email Validation');
      return;
    }

    // 3. Validate Phone Number
    const phoneCheck = validatePhone(contactForm.phone);
    if (!phoneCheck.isValid) {
      setErrors((prev) => ({ ...prev, phone: phoneCheck.error || '' }));
      showValidationError(phoneCheck.error || 'Please enter a valid active phone number.', 'Phone Number Validation');
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    soundFX.playClick();

    const res = await submitEnquiry({
      type: 'estimator',
      name: nameCheck.cleanedValue || contactForm.name.trim(),
      email: emailCheck.cleanedValue || contactForm.email.trim(),
      phone: phoneCheck.cleanedValue || contactForm.phone.trim(),
      company: contactForm.company,
      service: selectedDisciplines.join(', '),
      budget: selectedBudget,
      timeline: selectedTimeline,
      message: contactForm.message,
      source_page: typeof window !== 'undefined' ? window.location.pathname : '/',
      raw_data: {
        disciplines: selectedDisciplines,
        budget: selectedBudget,
        timeline: selectedTimeline,
        ...contactForm,
        phone: phoneCheck.cleanedValue || contactForm.phone,
      },
    });

    setIsSubmitting(false);
    if (res.success) {
      setSubmitted(true);
      soundFX.playChime();
    } else {
      showValidationError(res.error || 'Unable to submit enquiry. Please verify your details.', 'Submission Notice');
    }
  };

  const openWhatsApp = () => {
    soundFX.playClick();
    const message = encodeURIComponent(
      `Hello Pyrow! I would like to consult with your engineering and marketing team regarding a new technology deployment.`
    );
    window.open(`https://wa.me/917358163590?text=${message}`, '_blank');
  };

  return (
    <section id="contact" className="relative pt-12 sm:pt-16 pb-6 sm:pb-10 bg-transparent transition-colors duration-300 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 35, filter: 'blur(6px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-3xl mx-auto mb-8 sm:mb-9"
        >
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 text-xs font-medium border border-violet-200/60 dark:border-violet-800/30 mb-2.5">
            <Zap className="w-3.5 h-3.5" />
            <span>Project Consultation & Scope</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold font-display text-slate-900 dark:text-white tracking-tight">
            Tell Us About Your Project.{' '}
            <span className="text-violet-600 dark:text-violet-400 font-bold">
              Get Your Dedicated Roadmap.
            </span>
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600 dark:text-zinc-400">
            Select your requirements below to receive a custom architecture roadmap and strategic consultation with our lead technical architect.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Interactive Estimator Form (lg:col-span-7) */}
          <motion.div
            initial={{ opacity: 0, y: 35, filter: 'blur(6px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.1 }}
            transition={{ duration: 0.75, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="p-6 sm:p-8 rounded-3xl bg-white/95 dark:bg-[#070512]/95 backdrop-blur-2xl border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
              {!submitted ? (
                <form onSubmit={handleFormSubmit} className="space-y-6">
                  {/* Step 1: Disciplines */}
                  <div>
                    <label className="text-xs font-mono text-slate-500 dark:text-zinc-400 uppercase tracking-wider block mb-2.5 font-bold">
                      1. What do you need built? (Select one or more)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {disciplines.map((d) => {
                        const isSelected = selectedDisciplines.includes(d);
                        return (
                          <button
                            type="button"
                            key={d}
                            onClick={() => toggleDiscipline(d)}
                            aria-pressed={isSelected}
                            className={`p-3.5 rounded-2xl border text-xs font-bold cursor-pointer flex items-center justify-between transition-all focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:outline-none ${isSelected
                              ? 'bg-violet-500/10 border-violet-500 text-violet-600 dark:text-white shadow-sm'
                              : 'bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-zinc-400 border-slate-200/80 dark:border-white/[0.06] hover:border-slate-300 dark:hover:border-white/20'
                              }`}
                          >
                            <span>{d}</span>
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'bg-violet-600 border-violet-400 text-white' : 'border-slate-300 dark:border-zinc-600'
                                }`}
                            >
                              {isSelected && <CheckCircle className="w-3 h-3 stroke-[3]" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2: Target Timeline */}
                  <div>
                    <label className="text-xs font-mono text-slate-500 dark:text-zinc-400 uppercase tracking-wider block mb-2 font-bold">
                      2. Expected Launch Timeline
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {timelines.map((time) => {
                        const isSelected = selectedTimeline === time;
                        return (
                          <button
                            key={time}
                            type="button"
                            onClick={() => {
                              soundFX.playClick();
                              setSelectedTimeline(time);
                            }}
                            className={`py-2 px-2 text-xs font-semibold rounded-xl border text-center transition-all cursor-pointer ${isSelected
                              ? 'bg-purple-600 text-white font-bold border-purple-600 shadow-sm'
                              : 'bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-zinc-400 border-slate-200/80 dark:border-white/[0.06] hover:text-slate-900 dark:hover:border-white/20'
                              }`}
                          >
                            {time}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 3: Investment Range */}
                  <div>
                    <label className="text-xs font-mono text-slate-500 dark:text-zinc-400 uppercase tracking-wider block mb-2 font-bold">
                      3. Project Scale & Investment Tier
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {budgets.map((b) => {
                        const isSelected = selectedBudget === b;
                        return (
                          <button
                            key={b}
                            type="button"
                            onClick={() => {
                              soundFX.playClick();
                              setSelectedBudget(b);
                            }}
                            className={`py-2.5 px-3 text-xs font-mono rounded-xl border text-center transition-all cursor-pointer ${isSelected
                              ? 'bg-violet-600 text-white font-bold border-violet-600 shadow-sm'
                              : 'bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-zinc-400 border-slate-200/80 dark:border-white/[0.06] hover:text-slate-900 dark:hover:border-white/20'
                              }`}
                          >
                            {b}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 4: Contact Information */}
                  <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-4">
                    <label className="text-xs font-mono text-slate-500 dark:text-zinc-400 uppercase tracking-wider block font-bold">
                      4. Your Contact Details
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-slate-600 dark:text-zinc-400 block mb-1 font-medium">Your Name *</label>
                        <input
                          required
                          type="text"
                          pattern="^[a-zA-Z][a-zA-Z\s.'\-]{1,59}$"
                          title="Name must contain at least 2 letters and no numbers or symbols."
                          value={contactForm.name}
                          onChange={(e) => handleChange('name', e.target.value)}
                          onBlur={() => handleBlur('name')}
                          placeholder="Rajesh"
                          className={`w-full bg-slate-50 dark:bg-white/[0.04] border rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none transition-colors ${errors.name
                            ? 'border-red-500 focus:border-red-500'
                            : touched.name && !errors.name && contactForm.name.trim().length >= 2
                              ? 'border-emerald-500/60 dark:border-emerald-500/40 focus:border-emerald-500'
                              : 'border-slate-200 dark:border-white/[0.08] focus:border-violet-500'
                            }`}
                        />
                        {errors.name && <p className="text-[11px] text-red-500 font-medium mt-1">{errors.name}</p>}
                      </div>
                      <div>
                        <label className="text-xs text-slate-600 dark:text-zinc-400 block mb-1 font-medium">Email *</label>
                        <input
                          required
                          type="email"
                          pattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                          title="Please enter a valid email address (e.g. name@domain.com)"
                          value={contactForm.email}
                          onChange={(e) => handleChange('email', e.target.value)}
                          onBlur={() => handleBlur('email')}
                          placeholder="rajesh@company.com"
                          className={`w-full bg-slate-50 dark:bg-white/[0.04] border rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none transition-colors ${errors.email
                            ? 'border-red-500 focus:border-red-500'
                            : touched.email && !errors.email && contactForm.email.trim().length >= 5
                              ? 'border-emerald-500/60 dark:border-emerald-500/40 focus:border-emerald-500'
                              : 'border-slate-200 dark:border-white/[0.08] focus:border-violet-500'
                            }`}
                        />
                        {errors.email && <p className="text-[11px] text-red-500 font-medium mt-1">{errors.email}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-slate-600 dark:text-zinc-400 block mb-1 font-medium">Phone Number *</label>
                        <input
                          required
                          type="tel"
                          pattern="^[+]?[0-9\s\-()]{7,18}$"
                          title="Please enter a valid mobile number (e.g. +91 98765 43210 or international +1 212 555 0199)"
                          value={contactForm.phone}
                          onChange={(e) => handleChange('phone', e.target.value)}
                          onBlur={() => handleBlur('phone')}
                          placeholder="+91 98765 43210 / +1 202 555 0199"
                          className={`w-full bg-slate-50 dark:bg-white/[0.04] border rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none transition-colors ${errors.phone
                            ? 'border-red-500 focus:border-red-500'
                            : touched.phone && !errors.phone && contactForm.phone.trim().length >= 7
                              ? 'border-emerald-500/60 dark:border-emerald-500/40 focus:border-emerald-500'
                              : 'border-slate-200 dark:border-white/[0.08] focus:border-violet-500'
                            }`}
                        />
                        {errors.phone && <p className="text-[11px] text-red-500 font-medium mt-1">{errors.phone}</p>}
                      </div>
                      <div>
                        <label className="text-xs text-slate-600 dark:text-zinc-400 block mb-1 font-medium">Company & Title</label>
                        <input
                          type="text"
                          value={contactForm.company}
                          onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                          placeholder="Pyrow Software, Founder"
                          className="w-full bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500 transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs text-slate-600 dark:text-zinc-400 block mb-1 font-medium">Brief Project Notes</label>
                      <textarea
                        rows={3}
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        placeholder="Tell us what features or goals you have in mind..."
                        className="w-full bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500 resize-none transition-colors"
                      />
                    </div>

                    <MagneticButton
                      variant="primary"
                      size="lg"
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full justify-center mt-2 shadow-lg shadow-violet-600/25 border border-violet-400/30"
                      icon={isSubmitting ? <PyrowLoader size="xs" /> : <Send className="w-4 h-4" />}
                    >
                      {isSubmitting ? 'Submitting & Dispatching...' : 'Submit Project Enquiry'}
                    </MagneticButton>
                  </div>
                </form>
              ) : (
                <div className="py-12 text-center space-y-4 animate-in zoom-in-95 duration-200">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500 text-emerald-500 mx-auto flex items-center justify-center shadow-lg">
                    <CheckCircle className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
                    Request Received Successfully!
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-md mx-auto">
                    Thank you, <span className="font-semibold text-slate-900 dark:text-white">{contactForm.name}</span>.
                    Our technical lead will review your scope and get in touch within 2 to 4 business hours with your preliminary roadmap.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="text-xs font-mono text-violet-600 dark:text-purple-400 font-bold underline"
                  >
                    Submit another enquiry
                  </button>
                </div>
              )}
            </div>
          </motion.div>

          {/* Right Column: Direct Contact & Office Details (lg:col-span-5) */}
          <motion.div
            initial={{ opacity: 0, y: 35, filter: 'blur(6px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.1 }}
            transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 space-y-6"
          >
            {/* Instant WhatsApp Gateway */}
            <div className="glass-panel p-6 sm:p-7 rounded-3xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/20 shadow-lg">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-md">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    Prefer WhatsApp Chat?
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">Average response time: &lt; 5 minutes</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed mb-4 font-sans">
                Chat directly with our senior solutions team on WhatsApp to share wireframes, ask questions, or schedule a video call.
              </p>
              <button
                onClick={openWhatsApp}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors shadow-md cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Chat on WhatsApp Now</span>
              </button>
            </div>

            {/* Direct Consultation Call */}
            <div className="p-6 rounded-3xl bg-white/95 dark:bg-[#070512]/95 backdrop-blur-xl border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-4">
              <h4 className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-bold">
                Direct Engineering Desk
              </h4>

              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-3 text-slate-700 dark:text-zinc-300">
                  <PhoneCall className="w-4 h-4 text-violet-600 dark:text-purple-400 shrink-0" />
                  <div className="flex flex-wrap items-center gap-x-2 font-mono font-semibold">
                    <a href="tel:+917358163590" className="hover:text-violet-600 dark:hover:text-purple-400">+91 73581 63590</a>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-slate-700 dark:text-zinc-300">
                  <Clock className="w-4 h-4 text-cyan-500" />
                  <span>Mon – Sat: 9:00 AM – 8:00 PM IST</span>
                </div>
                <div className="flex items-start gap-3 text-slate-700 dark:text-zinc-300">
                  <MapPin className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                  <span>Pyrow Digital HQ, Tech Corridor, Bengaluru & Hyderabad, India</span>
                </div>
              </div>
            </div>

            {/* Trust Assurances */}
            <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#070512]/90 border border-slate-200/90 dark:border-white/[0.08] space-y-2 text-[11px] text-slate-500 dark:text-zinc-400">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>100% Intellectual Property ownership signed on Day 1</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-cyber-blue shrink-0" />
                <span>Strict Non-Disclosure Agreement (NDA) protection</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-violet-600 dark:text-purple-400 shrink-0" />
                <span>Transparent milestone pricing with zero hidden maintenance fees</span>
              </div>
            </div>

            {/* What Happens Next? - Fills the empty space and aligns flush with the submit button */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-purple-50/30 dark:from-white/5 dark:to-violet-500/5 border border-slate-200/90 dark:border-white/10 space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-wider text-violet-600 dark:text-purple-400 font-bold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>What Happens Next?</span>
              </h4>
              <div className="space-y-2.5 text-xs text-slate-600 dark:text-zinc-300">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-violet-500/10 text-violet-600 dark:text-purple-400 font-mono font-bold flex items-center justify-center shrink-0 text-[10px]">1</span>
                  <span><strong>Scope Review (&lt; 2 hrs):</strong> Our lead technical architect analyzes your tech stack and requirements.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-violet-500/10 text-violet-600 dark:text-purple-400 font-mono font-bold flex items-center justify-center shrink-0 text-[10px]">2</span>
                  <span><strong>Roadmap & Quote:</strong> You receive an estimated timeline and architecture blueprint.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-violet-500/10 text-violet-600 dark:text-purple-400 font-mono font-bold flex items-center justify-center shrink-0 text-[10px]">3</span>
                  <span><strong>Direct Strategy Call:</strong> A focused 30-minute discovery session with senior engineering leads.</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      {isSubmitting && <PyrowLoader overlay size="xl" label="Submitting Project Enquiry..." />}
    </section>
  );
};
