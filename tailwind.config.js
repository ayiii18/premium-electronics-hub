/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        premium: {
          bg: 'var(--color-premium-bg)',
          card: 'var(--color-premium-card)',
          text: 'var(--color-premium-text)',
          muted: 'var(--color-premium-muted)',
          accent: 'var(--color-premium-accent)',
          'accent-hover': 'var(--color-premium-accent-hover)',
          border: 'var(--color-premium-border)',
          gradientStart: '#4F46E5',
          gradientEnd: '#9333EA',
        }
      },
      fontFamily: {
        sans: ['Cairo', 'sans-serif'],
        serif: ['Tajawal', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
