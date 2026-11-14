import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#1A1A2E',
          accent: '#E8C547',
          'accent-hover': '#D4A843',
        },
        surface: {
          ground: '#FAFAF8',
          card: '#FFFFFF',
          subtle: '#F4F4F0',
        },
        border: {
          subtle: '#E8E8E4',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
