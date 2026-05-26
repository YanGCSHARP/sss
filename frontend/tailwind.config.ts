import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Public site (warm luxury)
        'hotel-bg': '#0A0908',
        'hotel-surface': '#141210',
        'hotel-surface-2': '#1C1916',
        'hotel-gold': '#C9A96E',
        'hotel-gold-light': '#E8C98A',
        'hotel-cream': '#F5F0E8',
        'hotel-muted': '#8A8075',

        // Admin panel (cool dark)
        'admin-bg': '#0F0F0F',
        'admin-surface': '#171717',
        'admin-surface-2': '#1F1F1F',
        'admin-border': '#2A2A2A',
        'admin-teal': '#00C2A8',
        'admin-teal-dim': '#00876F',

        // Statuses
        'status-new': '#3B3B3B',
        'status-pending': '#92400E',
        'status-confirmed': '#14532D',
        'status-checkedin': '#1E3A5F',
        'status-checkedout': '#3B1E5F',
        'status-cancelled': '#450A0A',
        // Primary alias (maps to hotel gold palette)
        primary: {
          50: '#FBF7EF',
          100: '#F7F0DF',
          200: '#EDE0BF',
          300: '#E3CF9F',
          400: '#D9BF80',
          500: '#C9A96E',
          600: '#B28D4F',
          700: '#8F6E3C',
          800: '#6B512B',
          900: '#3F3118'
        },
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
