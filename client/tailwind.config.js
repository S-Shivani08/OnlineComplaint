export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gov: {
          dark: '#0f172a',
          accent: '#d97706',
          slate: '#334155'
        }
      },
      boxShadow: {
        soft: '0 15px 35px rgba(15, 23, 42, 0.08)'
      }
    }
  },
  plugins: []
}
