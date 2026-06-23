/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        amboss: {
          blue: '#0d6efd',
          dark: '#1a1a2e',
          sidebar: '#f8f9fa',
          border: '#e2e8f0',
          text: '#1a1a1a',
          muted: '#6c757d',
          cave: '#dc3545',
          merkspruch: '#0d6efd',
          wichtig: '#ffc107',
        },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      width: {
        sidebar: '260px',
        toc: '220px',
      },
    },
  },
  plugins: [],
}
