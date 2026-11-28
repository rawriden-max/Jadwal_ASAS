/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      colors: {
        obsidian: {
          bg: '#09090B',
          card: '#111318',
          elevated: '#181B22'
        },
        airy: {
          bg: '#F7F8FA',
          card: '#FFFFFF',
          ink: '#0F172A',
          accent: '#4F46E5'
        }
      }
    }
  },
  plugins: []
};
