/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: {
          DEFAULT: 'var(--card)',
          foreground: 'var(--card-foreground)',
        },
        popover: {
          DEFAULT: 'var(--popover)',
          foreground: 'var(--popover-foreground)',
        },
        primary: {
          DEFAULT: 'var(--primary)',
          foreground: 'var(--primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--secondary)',
          foreground: 'var(--secondary-foreground)',
        },
        muted: {
          DEFAULT: 'var(--muted)',
          foreground: 'var(--muted-foreground)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: 'var(--accent-foreground)',
        },
        destructive: {
          DEFAULT: 'var(--destructive)',
        },
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
        obsidian: {
          DEFAULT: '#000000', // Pure Pitch Black Foundation
          950: '#05030A',     // Obsidian aura base
          900: '#070512',     // Primary card surface: Deep Obsidian-Violet
          850: '#0E091E',     // Elevated card / Sub-card surface
          800: '#150D2E',     // Active card / hovered surface
          700: '#231548',     // Elevated borders / pill surfaces
          600: '#341E66',     // Accent borders
        },
        light: {
          bg: '#FAFBFC',
          surface: '#FFFFFF',
          card: '#FFFFFF',
          muted: '#F1F5F9',
          border: '#E2E8F0',
          text: '#0F172A',
          subtext: '#475569',
        },
        ember: {
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C084FC',
          400: '#A855F7',
          500: '#7C3AED', // Primary Ultra Violet (matching new Pyrow logo)
          600: '#6D28D9', // Deep Electric Violet
          700: '#5B21B6',
          800: '#4C1D95',
          900: '#2E0854',
        },
        amber: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
          950: '#451A03',
        },
        orange: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          700: '#C2410C',
          800: '#9A3412',
          900: '#7C2D12',
          950: '#431407',
        },
        flare: {
          DEFAULT: '#A855F7',
          amber: '#C084FC',
          gold: '#E9D5FF',
        },
        cyber: {
          violet: '#7C3AED',
          magenta: '#D946EF',
          cyan: '#38BDF8',
          blue: '#6366F1',
          royal: '#4F46E5',
          electric: '#818CF8',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        display: ['"Inter Tight"', '"Inter"', 'sans-serif'],
        serif: ['"Inter Tight"', '"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'ember-gradient': 'linear-gradient(135deg, #7C3AED 0%, #9333EA 50%, #C084FC 100%)',
        'cyber-gradient': 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #D946EF 100%)',
        'fire-violet': 'linear-gradient(135deg, #4C1D95 0%, #7C3AED 50%, #C084FC 100%)',
        'pyrow-gradient': 'linear-gradient(135deg, #7C3AED 0%, #9333EA 50%, #C084FC 100%)',
        'light-radial': 'radial-gradient(circle at 50% 0%, rgba(124, 58, 237, 0.08) 0%, rgba(248, 250, 252, 0) 70%)',
        'dark-radial': 'radial-gradient(circle at 50% 0%, rgba(124, 58, 237, 0.18) 0%, rgba(11, 8, 22, 0) 70%)',
      },
      boxShadow: {
        'glow-ember': '0 0 35px -8px rgba(124, 58, 237, 0.45)',
        'glow-ember-lg': '0 0 50px -5px rgba(124, 58, 237, 0.55)',
        'glow-violet': '0 0 35px -8px rgba(124, 58, 237, 0.45)',
        'glow-violet-lg': '0 0 50px -5px rgba(124, 58, 237, 0.55)',
        'glow-cyan': '0 0 35px -8px rgba(168, 85, 247, 0.45)',
        'light-card': '0 4px 20px -2px rgba(15, 23, 42, 0.06), 0 2px 6px -1px rgba(15, 23, 42, 0.03)',
        'light-card-hover': '0 12px 30px -4px rgba(124, 58, 237, 0.16), 0 4px 12px -2px rgba(15, 23, 42, 0.06)',
      },
      animation: {
        'marquee': 'marquee 30s linear infinite',
        'marquee-reverse': 'marquee-reverse 30s linear infinite',
        'pulse-subtle': 'pulseSubtle 4s ease-in-out infinite',
        'float-slow': 'floatSlow 6s ease-in-out infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-reverse': {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0%)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.05)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
    },
  },
  plugins: [],
}
