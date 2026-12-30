import React, { useState } from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { soundFX } from '../ui/sound-effects';
import { MagneticButton } from '../ui/MagneticButton';
import { submitEnquiry } from '../../lib/supabase';
import { validateName, validatePhone, validateEmail, validateField } from '../../lib/formValidation';
import { showValidationError } from '../../lib/sweetAlert';
import { PyrowLoader } from '../ui/PyrowLoader';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../ui/dialog';

interface DemoRequestModalProps {
  isOpen: boolean;
  softwareName?: string;
  onClose: () => void;
}

export const DemoRequestModal: React.FC<DemoRequestModalProps> = ({
  isOpen,
  softwareName = 'Enterprise ERP Software',
  onClose,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    userCount: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Real-time and On-Blur Validation Handlers
  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const val = formData[field as keyof typeof formData] || '';
    const res = validateField(field, typeof val === 'string' ? val : '');
    setErrors((prev) => ({ ...prev, [field]: res.isValid ? '' : (res.error || '') }));
  };

  const handleChange = (field: string, rawVal: string) => {
    const value = field === 'phone' ? rawVal.replace(/[^0-9+\s\-()]/g, '') : rawVal;
    setFormData((prev) => ({ ...prev, [field]: value }));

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

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    // 1. Validate Your Name
    const nameCheck = validateName(formData.name);
    if (!nameCheck.isValid) {
      setErrors((prev) => ({ ...prev, name: nameCheck.error || '' }));
      showValidationError(nameCheck.error || 'Please enter your real name.', 'Name Validation');
      return;
    }

    // 2. Validate Email
    const emailCheck = validateEmail(formData.email);
    if (!emailCheck.isValid) {
      setErrors((prev) => ({ ...prev, email: emailCheck.error || '' }));
      showValidationError(emailCheck.error || 'Please enter a valid email address.', 'Email Validation');
      return;
    }

    // 3. Validate Phone Number
    const phoneCheck = validatePhone(formData.phone);
    if (!phoneCheck.isValid) {
      setErrors((prev) => ({ ...prev, phone: phoneCheck.error || '' }));
      showValidationError(phoneCheck.error || 'Please enter a valid active phone number.', 'Phone Number Validation');
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    soundFX.playChime();

    const res = await submitEnquiry({
      type: 'demo_request',
      name: nameCheck.cleanedValue || formData.name.trim(),
      email: emailCheck.cleanedValue || formData.email.trim(),
      phone: phoneCheck.cleanedValue || formData.phone.trim(),
      company: formData.company,
      software_requested: softwareName,
      message: formData.userCount ? `Estimated team size: ${formData.userCount}` : undefined,
      source_page: typeof window !== 'undefined' ? window.location.pathname : '/',
      raw_data: {
        softwareName,
        ...formData,
        phone: phoneCheck.cleanedValue || formData.phone,
      },
    });

    setIsSubmitting(false);
    if (res.success) {
      setIsSuccess(true);
    } else {
      showValidationError(res.error || 'Unable to submit demo request.', 'Submission Notice');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open && !isSubmitting) onClose(); }}>
      <DialogContent className="flex max-h-[94dvh] flex-col gap-0 overflow-hidden rounded-2xl bg-white p-0 dark:bg-obsidian-900 sm:max-w-xl" showCloseButton={!isSubmitting}>
        <div className="border-b border-slate-200 py-4 pl-5 pr-14 dark:border-white/10 sm:pl-6">
          <DialogTitle className="text-lg font-bold leading-tight text-slate-900 dark:text-white">Book a demo</DialogTitle>
          <DialogDescription className="mt-1 text-sm">{softwareName}</DialogDescription>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-5 sm:p-6">
          {!isSuccess ? (
            <form onSubmit={handleSubmit} className="space-y-4" aria-busy={isSubmitting}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="demo-name" className="text-xs text-slate-600 dark:text-zinc-400 block mb-1 font-semibold">Name *</label>
                  <input
                    id="demo-name"
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                    required
                    type="text"
                    pattern="^[a-zA-Z][a-zA-Z\s.'\-]{1,59}$"
                    title="Name must contain at least 2 letters and no numbers or symbols."
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    onBlur={() => handleBlur('name')}
                    placeholder="Rajesh"
                    className={`w-full bg-slate-50 dark:bg-obsidian-800 border rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none transition-colors ${errors.name
                      ? 'border-red-500 focus:border-red-500'
                      : touched.name && !errors.name && formData.name.trim().length >= 2
                        ? 'border-emerald-500/60 dark:border-emerald-500/40 focus:border-emerald-500'
                        : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                  />
                  {errors.name && <p className="text-[11px] text-red-500 font-medium mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="demo-email" className="text-xs text-slate-600 dark:text-zinc-400 block mb-1 font-semibold">Email *</label>
                  <input
                    id="demo-email"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    required
                    type="email"
                    pattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                    title="Please enter a valid email address (e.g. name@domain.com)"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    onBlur={() => handleBlur('email')}
                    placeholder="rachel@acme.com"
                    className={`w-full bg-slate-50 dark:bg-obsidian-800 border rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none transition-colors ${errors.email
                      ? 'border-red-500 focus:border-red-500'
                      : touched.email && !errors.email && formData.email.trim().length >= 5
                        ? 'border-emerald-500/60 dark:border-emerald-500/40 focus:border-emerald-500'
                        : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                  />
                  {errors.email && <p className="text-[11px] text-red-500 font-medium mt-1">{errors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="demo-phone" className="text-xs text-slate-600 dark:text-zinc-400 block mb-1 font-semibold">Phone / WhatsApp *</label>
                  <input
                    id="demo-phone"
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                    required
                    type="tel"
                    pattern="^[+]?[0-9\s\-()]{7,18}$"
                    title="Please enter a valid mobile number (e.g. +91 98765 43210 or international +1 212 555 0199)"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    onBlur={() => handleBlur('phone')}
                    placeholder="+91 98765 43210 / +1 202 555 0199"
                    className={`w-full bg-slate-50 dark:bg-obsidian-800 border rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none transition-colors ${
                      errors.phone
                        ? 'border-red-500 focus:border-red-500'
                        : touched.phone && !errors.phone && formData.phone.trim().length >= 7
                          ? 'border-emerald-500/60 dark:border-emerald-500/40 focus:border-emerald-500'
                          : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                    }`}
                  />
                  {errors.phone && <p className="text-[11px] text-red-500 font-medium mt-1">{errors.phone}</p>}
                </div>
                <div>
                  <label htmlFor="demo-company" className="text-xs text-slate-600 dark:text-zinc-400 block mb-1 font-semibold">Company (optional)</label>
                  <input
                    id="demo-company"
                    autoComplete="organization"
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="Pyrow Software, Founder"
                    className="w-full bg-slate-50 dark:bg-obsidian-800 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <fieldset>
                <legend className="mb-2 text-xs font-semibold text-slate-600 dark:text-zinc-400">Estimated team size (optional)</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {['1–5 users', '6–25 users', '26–100 users', '101+ users'].map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      aria-pressed={formData.userCount === tier}
                      onClick={() => {
                        soundFX.playClick();
                        setFormData({ ...formData, userCount: formData.userCount === tier ? '' : tier });
                      }}
                      className={`py-2 px-2 text-xs font-mono font-bold rounded-xl border transition-all ${formData.userCount === tier
                        ? 'bg-cyber-blue text-white border-cyber-blue shadow-sm'
                        : 'bg-slate-50 dark:bg-obsidian-800 text-slate-600 dark:text-zinc-400 border-slate-200/80 dark:border-white/5 hover:border-slate-300'
                        }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="pt-2">
                <MagneticButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full"
                  icon={isSubmitting ? <PyrowLoader size="xs" /> : <ArrowRight className="w-4 h-4" />}
                >
                  {isSubmitting ? 'Sending request…' : 'Send demo request'}
                </MagneticButton>
              </div>
            </form>
          ) : (
            <div className="py-8 text-center space-y-4" role="status">
              <div className="w-16 h-16 rounded-full bg-cyber-blue/15 border border-cyber-blue text-cyber-blue mx-auto flex items-center justify-center animate-pulse">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white font-display">Demo request received</h3>
              <p className="text-sm text-slate-600 dark:text-zinc-300 max-w-md mx-auto">
                Pyrow will follow up at <strong>{formData.email}</strong> to arrange a demo of {softwareName}.
              </p>

              <div className="pt-4">
                <MagneticButton variant="primary" size="md" onClick={onClose}>
                  Done
                </MagneticButton>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
