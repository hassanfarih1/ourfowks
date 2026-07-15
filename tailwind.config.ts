import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        vklar: {
          bg: '#00080E',
          surface: '#071620',
          surface2: '#0C2231',
          border: '#17323F',
          accent: '#265D83',
          accent2: '#3E86B5',
          text: '#D3E4F0',
          muted: '#8AA4B8',
          faint: '#566F82',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.4), 0 12px 30px -18px rgba(0,0,0,0.7)',
        glow: '0 0 0 1px rgba(62,134,181,0.18), 0 8px 22px -10px rgba(38,93,131,0.6)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out',
      },
    },
  },
  plugins: [],
} satisfies Config;
