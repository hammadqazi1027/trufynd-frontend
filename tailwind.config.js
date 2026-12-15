/**
 * FILE: web/tailwind.config.js
 * WHAT: Tailwind theme tokens: colors, fonts, shadows, radii and animations.
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: 'rgb(var(--tf-paper) / <alpha-value>)',
        cream: 'rgb(var(--tf-cream) / <alpha-value>)',
        surface: 'rgb(var(--tf-surface) / <alpha-value>)',
        ink: 'rgb(var(--tf-ink) / <alpha-value>)',
        muted: 'rgb(var(--tf-muted) / <alpha-value>)',
        line: 'rgb(var(--tf-line) / <alpha-value>)',
        forest: {
          DEFAULT: 'rgb(var(--tf-forest) / <alpha-value>)',
          deep: 'rgb(var(--tf-forest-deep) / <alpha-value>)',
          soft: 'rgb(var(--tf-forest-soft) / <alpha-value>)',
        },
        mint: {
          DEFAULT: 'rgb(var(--tf-mint) / <alpha-value>)',
          soft: 'rgb(var(--tf-mint-soft) / <alpha-value>)',
          deep: 'rgb(var(--tf-mint-deep) / <alpha-value>)',
        },
        gold: {
          DEFAULT: 'rgb(var(--tf-gold) / <alpha-value>)',
          soft: 'rgb(var(--tf-gold-soft) / <alpha-value>)',
          deep: 'rgb(var(--tf-gold-deep) / <alpha-value>)',
        },
        safe: {
          DEFAULT: 'rgb(var(--tf-safe) / <alpha-value>)',
          soft: 'rgb(var(--tf-safe-soft) / <alpha-value>)',
          deep: 'rgb(var(--tf-safe-deep) / <alpha-value>)',
        },
        caution: {
          DEFAULT: 'rgb(var(--tf-caution) / <alpha-value>)',
          soft: 'rgb(var(--tf-caution-soft) / <alpha-value>)',
          deep: 'rgb(var(--tf-caution-deep) / <alpha-value>)',
        },
        risk: {
          DEFAULT: 'rgb(var(--tf-risk) / <alpha-value>)',
          soft: 'rgb(var(--tf-risk-soft) / <alpha-value>)',
          deep: 'rgb(var(--tf-risk-deep) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['Inter Tight', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter Tight', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(11,18,32,.05), 0 10px 30px -18px rgba(11,18,32,.18)',
        card: '0 2px 4px rgba(11,18,32,.04), 0 20px 45px -28px rgba(11,18,32,.28)',
        lift: '0 4px 8px rgba(11,18,32,.05), 0 30px 60px -30px rgba(11,18,32,.35)',
        inset: 'inset 0 1px 0 rgba(255,255,255,.5)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      maxWidth: {
        shell: '1560px',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        'pulse-dot': {
          '0%,100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '.55', transform: 'scale(.85)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .7s cubic-bezier(.2,.7,.2,1) both',
        float: 'float 7s ease-in-out infinite',
        shimmer: 'shimmer 1.8s infinite',
        'pulse-dot': 'pulse-dot 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
