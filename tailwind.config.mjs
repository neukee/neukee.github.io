/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      // Colours are CSS variables (src/styles/theme.css), so every utility follows light and dark.
      colors: {
        ink: 'var(--ink)',
        'ink-2': 'var(--ink-2)',
        muted: 'var(--muted)',
        rule: 'var(--rule)',
        'rule-strong': 'var(--rule-strong)',
        paper: 'var(--paper)',
        'paper-2': 'var(--paper-2)',
        accent: 'var(--violet)',
        ok: 'var(--emerald-ink)',
        warn: 'var(--amber-ink)',
        danger: 'var(--red-ink)',
      },
      fontFamily: {
        sans: ['var(--f-ui)'],
        mono: ['var(--f-mono)'],
      },
      borderRadius: { md: '.75rem', lg: '1rem', xl: '1.25rem', '2xl': '1.625rem' },
    },
  },
  plugins: [],
};
