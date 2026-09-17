import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        church: {
          50: '#f0f6fe',
          100: '#dde9fc',
          200: '#c3daf9',
          300: '#99c3f5',
          400: '#68a3ee',
          500: '#4381e4',
          600: '#2e65d6',
          700: '#2550bf',
          800: '#23429b',
          900: '#1e3878',
          950: '#14234b',
        },
        gold: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        }
      },
    },
  },
  plugins: [],
};
export default config;
