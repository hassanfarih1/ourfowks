import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        vklar: {
          bg: '#00080E',
          accent: '#265D83',
          text: '#D3E4F0',
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
