import { config } from './lib/server/config'

// eslint-disable-next-line import/no-anonymous-default-export
export default {
  content: [
    './components/**/*.{js,jsx,tsx}',
    './layouts/**/*.{js,jsx,tsx}',
    './lib/**/*.{js,jsx,tsx}',
    './pages/**/*.{js,jsx,tsx}',
    './app/**/*.{js,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        day: {
          DEFAULT: config.lightBackground || '#ffffff',
        },
        night: {
          DEFAULT: config.darkBackground || '#191919',
        },
        // These adapt to the color scheme on their own, see `styles/globals.scss`
        page: 'var(--page)',
        ink: 'var(--ink)',
        body: 'var(--body)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        soft: 'var(--soft)',
        brand: 'var(--brand)',
        dot: 'var(--dot)',
      },
      fontFamily: {
        mono: 'var(--font-mono, ui-monospace, monospace)',
      },
      borderRadius: {
        DEFAULT: '3px',
      },
    },
  },
}
