import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette extracted from Musica Republica logo
        'mr-bg':      '#07091a',   // near-black deep navy background
        'mr-surface': '#0e1229',   // card surface
        'mr-border':  '#1e2445',   // subtle borders
        'mr-muted':   '#6b7280',   // muted text
        'mr-light':   '#a8b4cc',   // secondary text
        'mr-white':   '#f0f4ff',   // near-white

        // Primary — deep navy (logo text)
        'mr-navy':    '#1a2a6c',
        'mr-navy-lt': '#2a3e9c',

        // Secondary — purple (logo figures)
        'mr-purple':  '#7c3aed',
        'mr-purple-lt':'#9d5cf7',

        // Accents from the circular figures
        'mr-blue':    '#2563eb',
        'mr-blue-lt': '#60a5fa',
        'mr-green':   '#16a34a',
        'mr-green-lt':'#4ade80',
        'mr-orange':  '#ea580c',
        'mr-orange-lt':'#fb923c',
        'mr-red':     '#e11d48',
        'mr-red-lt':  '#fb7185',

        // Legacy aliases so existing code doesn't break
        'pm-black':   '#07091a',
        'pm-dark':    '#0e1229',
        'pm-card':    '#0e1229',
        'pm-border':  '#1e2445',
        'pm-muted':   '#6b7280',
        'pm-light':   '#a8b4cc',
        'pm-gold':    '#f97316',      // repurposed as orange accent
        'pm-gold-light':'#fb923c',
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans:    ['var(--font-sans)',    'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #1a2a6c 0%, #7c3aed 50%, #ea580c 100%)',
        'gradient-hero':  'linear-gradient(135deg, rgba(26,42,108,0.8) 0%, rgba(124,58,237,0.4) 60%, rgba(234,88,12,0.2) 100%)',
        'gradient-purple-blue': 'linear-gradient(135deg, #7c3aed, #2563eb)',
        'gradient-blue-green':  'linear-gradient(135deg, #2563eb, #16a34a)',
        'gradient-orange-red':  'linear-gradient(135deg, #ea580c, #e11d48)',
      },
    },
  },
  plugins: [],
}
export default config
