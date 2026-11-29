/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Inter"', '"Helvetica Neue"', 'Arial', 'system-ui', 'sans-serif'],
        fantasy: ['"Inter"', '"Helvetica Neue"', 'Arial', 'system-ui', 'sans-serif'],
        novel: ['"Inter"', '"Helvetica Neue"', 'Arial', 'system-ui', 'sans-serif'],
        script: ['"Great Vibes"', 'cursive'],
        sans: ['"Inter"', '"Helvetica Neue"', 'Arial', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      colors: {
        obsidian: {
          bg: '#09090B',
          card: '#111318',
          elevated: '#181B22'
        },
        airy: {
          bg: '#FBF6EE',
          card: '#FFFDF9',
          ink: '#23171A',
          accent: '#7A1C2A'
        },
        parchment: {
          bg: '#FBF6EE',
          card: '#FFFDF9',
          soft: '#F5EDE0',
          border: '#E8DCCB',
          ink: '#23171A',
          muted: '#7A6469',
          crimson: '#7A1C2A',
          burgundy: '#4A0E1A',
          gold: '#C2852A'
        }
      }
    }
  },
  plugins: []
};
