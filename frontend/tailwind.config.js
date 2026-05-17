/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Clash Display', 'sans-serif'],
        body: ['Cabinet Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        bg: '#05050a',
        surface: '#12121f',
        surface2: '#1a1a2e',
        blue: { DEFAULT: '#4f6ef7', light: '#7b95ff', glow: 'rgba(79,110,247,0.3)' },
        cyan: '#22d3ee',
        brand: { green: '#10b981', amber: '#f59e0b', red: '#ef4444', purple: '#a78bfa' },
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
    },
  },
  plugins: [],
}
