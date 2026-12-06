/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Theme tokens: the site is light by default; wrap a region in .theme-dark
        // (see index.css) to flip it back to white-on-black (hero, footer, image overlays).
        black: 'rgb(var(--c-bg) / <alpha-value>)',
        obsidian: 'rgb(var(--c-soft) / <alpha-value>)',
        white: 'rgb(var(--c-fg) / <alpha-value>)',
        champagne: 'rgb(var(--c-fg) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      borderColor: {
        glass: 'rgb(var(--c-fg) / 0.12)',
        'glass-strong': 'rgb(var(--c-fg) / 0.22)',
      },
      keyframes: {
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgba(245,244,240,0.45)' },
          '70%': { boxShadow: '0 0 0 14px rgba(245,244,240,0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(245,244,240,0)' },
        },
        drift: {
          to: { transform: 'translate(-40px, -30px)' },
        },
        kenburns: {
          from: { transform: 'scale(1.06)' },
          to: { transform: 'scale(1)' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 2.4s infinite',
        drift: 'drift 14s ease-in-out infinite alternate',
        kenburns: 'kenburns 14s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'fade-up': 'fade-up 1000ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 400ms ease both',
      },
    },
  },
  plugins: [],
};
