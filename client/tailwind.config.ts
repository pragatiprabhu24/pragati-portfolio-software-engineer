import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // These tokens hold space-separated RGB channel triples (see src/styles/index.css),
        // wrapped here so Tailwind's alpha-modifier syntax (e.g. bg-bg/70) works.
        bg: 'rgb(var(--bg) / <alpha-value>)',
        'bg-surface': 'rgb(var(--bg-surface) / <alpha-value>)',
        fg: 'rgb(var(--fg) / <alpha-value>)',
        'fg-muted': 'rgb(var(--fg-muted) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        // --border is a literal rgba() value with its own baked-in alpha and is
        // never used with an alpha modifier, so it stays as a plain var().
        border: 'var(--border)',
      },
      fontFamily: {
        heading: 'var(--font-heading)',
        body: 'var(--font-body)',
      },
      keyframes: {
        'orbit-spin': { to: { transform: 'rotate(360deg)' } },
        'orbit-spin-reverse': { to: { transform: 'rotate(-360deg)' } },
        marquee: { to: { transform: 'translateX(-50%)' } },
      },
      animation: {
        // Durations are overridden per-instance via inline style — see
        // OrbitRing/TechnologyNode, which need a different speed per ring.
        'orbit-spin': 'orbit-spin 30s linear infinite',
        'orbit-spin-reverse': 'orbit-spin-reverse 30s linear infinite',
        marquee: 'marquee 30s linear infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
