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
        'pm-black': '#0a0a0a',
        'pm-dark': '#111111',
        'pm-card': '#161616',
        'pm-border': '#222222',
        'pm-muted': '#777777',
        'pm-light': '#aaaaaa',
        'pm-gold': '#c9a84c',
        'pm-gold-light': '#e8c96a',
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
