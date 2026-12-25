/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        clay: {
          canvas: 'var(--clay-bg-canvas)',
          base: 'var(--clay-bg-base)',
          surface: 'var(--clay-surface)',
          elevated: 'var(--clay-surface-elevated)',
          inset: 'var(--clay-surface-inset)',
          border: 'var(--clay-border)',
          'border-strong': 'var(--clay-border-strong)',
          text: 'var(--clay-text-primary)',
          muted: 'var(--clay-text-secondary)',
          subtle: 'var(--clay-text-muted)',
          accent: 'var(--clay-accent-primary)',
          'accent-hover': 'var(--clay-accent-primary-hover)',
          cyan: 'var(--clay-accent-cyan)',
          emerald: 'var(--clay-accent-emerald)',
          amber: 'var(--clay-accent-amber)',
          rose: 'var(--clay-accent-rose)',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        'clay-sm': 'var(--clay-radius-sm)',
        'clay-md': 'var(--clay-radius-md)',
        'clay-lg': 'var(--clay-radius-lg)',
        'clay-xl': 'var(--clay-radius-xl)',
      },
      boxShadow: {
        'clay-sm': 'var(--clay-shadow-sm)',
        'clay-md': 'var(--clay-shadow-md)',
        'clay-lg': 'var(--clay-shadow-lg)',
        'clay-inset': 'var(--clay-shadow-inset)',
        'clay-accent': 'var(--clay-shadow-accent)',
      },
    },
  },
  plugins: [],
};
