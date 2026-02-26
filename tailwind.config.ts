import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      backgroundImage: {
        'grid-cyan-500/[0.2]': 'linear-gradient(90deg, rgba(0, 255, 255, 0.2) 1px, transparent 1px), linear-gradient(rgba(0, 255, 255, 0.2) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
};
export default config;
