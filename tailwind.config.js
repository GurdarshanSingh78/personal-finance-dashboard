module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        paper: '#EEF0E9',
        paperCard: '#F8F9F4',
        ink: '#1C2321',
        inkMuted: '#5B6660',
        inkFaint: '#8B948C',
        rule: '#D6DACF',
        ledgerGreen: '#1F6E4A',
        ledgerRed: '#A13D2C',
        stamp: '#2B3A67',
        stampSoft: '#44578F'
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace']
      }
    }
  },
  plugins: []
}