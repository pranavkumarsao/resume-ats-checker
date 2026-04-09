import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#F0FAF6',
          100: '#D4F1E6',
          200: '#A8E5CF',
          300: '#6FCF97',
          400: '#4BBF8A',
          500: '#2FA084',
          600: '#2FA084',
          700: '#258A70',
          800: '#1F6F5F',
          900: '#185A4D',
        },
        surface: '#EEEEEE',
      },
    },
  },
  plugins: [],
};

export default config;
