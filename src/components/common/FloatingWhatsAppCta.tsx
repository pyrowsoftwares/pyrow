import React from 'react';
import { MessageCircle } from 'lucide-react';

interface FloatingWhatsAppCtaProps {
  currentPath: string;
}

const PYROW_WHATSAPP_NUMBER = '919363046093';

const formatPageLabel = (path: string): string => {
  if (!path || path === '/') return 'Pyrow website';
  const cleaned = path
    .replace(/^\/+|\/+$/g, '')
    .split('/')
    .map((seg) => seg.replace(/-/g, ' '))
    .join(' — ');
  return cleaned.length > 60 ? cleaned.slice(0, 60) : cleaned;
};

/**
 * Context-aware WhatsApp quick-chat button for public marketing & SEO pages.
 * Automatically hidden on internal /admin and /hr workspaces.
 */
export const FloatingWhatsAppCta: React.FC<FloatingWhatsAppCtaProps> = ({ currentPath }) => {
  if (currentPath.startsWith('/admin') || currentPath.startsWith('/hr')) {
    return null;
  }

  const pageLabel = formatPageLabel(currentPath);
  const text = `Hi Pyrow Technologies! I'm viewing "${pageLabel}" and would like to discuss pricing & timeline.`;
  const href = `https://wa.me/${PYROW_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Pyrow on WhatsApp"
      className="fixed bottom-6 left-6 z-40 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xl shadow-emerald-600/30 hover:scale-105 active:scale-95 transition-all"
    >
      <MessageCircle className="w-4 h-4 fill-white/15 shrink-0" />
      <span className="hidden sm:inline">WhatsApp Us</span>
    </a>
  );
};

export default FloatingWhatsAppCta;
