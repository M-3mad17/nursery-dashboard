/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: 'rgb(var(--color-paper) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        ink: {
          DEFAULT: 'rgb(var(--color-ink) / <alpha-value>)',
          soft: 'rgb(var(--color-ink-soft) / <alpha-value>)',
          faint: 'rgb(var(--color-ink-faint) / <alpha-value>)',
        },
        border: 'rgb(var(--color-border) / <alpha-value>)',
        blue: {
          50: '#EEF4F8',
          100: '#DCE9F1',
          400: '#6FA0BE',
          500: '#4A7C9E',
          600: '#3A6883',
          700: '#2E5468',
        },
        emerald: {
          50: '#EBF6F1',
          100: '#D3ECE0',
          400: '#5EBC97',
          500: '#3FA184',
          600: '#31856C',
          700: '#276B58',
        },
        amber: {
          50: '#FBF3E7',
          100: '#F5E3C4',
          400: '#EBB763',
          500: '#E0A458',
          600: '#C08A42',
        },
        coral: {
          50: '#FBEEEC',
          100: '#F4D6D1',
          400: '#E28E85',
          500: '#D9736C',
          600: '#B85850',
        },
      },
      fontFamily: {
        display: ['"Cairo"', 'sans-serif'],
        body: ['"Tajawal"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(58,52,44,0.04), 0 4px 16px rgba(58,52,44,0.06)',
        soft: '0 2px 8px rgba(58,52,44,0.05)',
        pop: '0 10px 30px rgba(58,52,44,0.12)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
}
