/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        dark: {
          950: '#040711',
          900: '#080C16',
          850: '#0C1322',
          800: '#111B30',
          700: '#1E293B',
          600: '#334155',
        },
        neon: {
          cyan: '#00F0FF',
          purple: '#A855F7',
          violet: '#8B5CF6',
          emerald: '#10B981',
          green: '#00FF9D',
          amber: '#F59E0B',
          rose: '#F43F5E',
        }
      },
      boxShadow: {
        'neon-cyan': '0 0 20px -3px rgba(0, 240, 255, 0.4), 0 0 10px -2px rgba(0, 240, 255, 0.2)',
        'neon-purple': '0 0 20px -3px rgba(168, 85, 247, 0.4), 0 0 10px -2px rgba(168, 85, 247, 0.2)',
        'neon-emerald': '0 0 20px -3px rgba(16, 185, 129, 0.4), 0 0 10px -2px rgba(16, 185, 129, 0.2)',
        'neon-amber': '0 0 20px -3px rgba(245, 158, 11, 0.4), 0 0 10px -2px rgba(245, 158, 11, 0.2)',
        'neon-rose': '0 0 20px -3px rgba(244, 63, 94, 0.4), 0 0 10px -2px rgba(244, 63, 94, 0.2)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.45)',
        'glass-card': '0 10px 40px -10px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-pulse': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 10px rgba(0, 240, 255, 0.3)' },
          '100%': { boxShadow: '0 0 25px rgba(0, 240, 255, 0.7)' },
        }
      }
    },
  },
  plugins: [],
}
