import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        swiss: {
          white: '#FFFFFF',
          black: '#000000',
          muted: '#F2F2F2',
          accent: '#FF3000', // Swiss Red
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      fontSize: {
        xs: ['12px', { lineHeight: '1.5' }],
        sm: ['14px', { lineHeight: '1.5' }],
        base: ['16px', { lineHeight: '1.6' }],
        lg: ['18px', { lineHeight: '1.6' }],
        xl: ['20px', { lineHeight: '1.6' }],
        '2xl': ['24px', { lineHeight: '1.2' }],
        '3xl': ['32px', { lineHeight: '1.2' }],
        '4xl': ['40px', { lineHeight: '1.1' }],
        '5xl': ['48px', { lineHeight: '1.1' }],
        '6xl': ['64px', { lineHeight: '1' }],
        '7xl': ['80px', { lineHeight: '1' }],
        '8xl': ['96px', { lineHeight: '1' }],
        '9xl': ['128px', { lineHeight: '1' }],
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800',
        black: '900',
      },
      borderWidth: {
        DEFAULT: '2px',
        0: '0',
        2: '2px',
        4: '4px',
      },
      borderRadius: {
        none: '0px',
        sm: '0px',
        DEFAULT: '0px',
        md: '0px',
        lg: '0px',
        xl: '0px',
        '2xl': '0px',
        full: '0px',
      },
      boxShadow: {
        none: 'none',
        xs: '0 2px 4px 0 rgba(0, 0, 0, 0.1)',
        sm: '0 4px 6px 0 rgba(0, 0, 0, 0.1)',
        md: '4px 4px 0px 0px rgba(0, 0, 0, 0.15)',
        lg: '8px 8px 0px 0px rgba(0, 0, 0, 0.2)',
        xl: '12px 12px 0px 0px rgba(0, 0, 0, 0.25)',
        '2xl': '16px 16px 0px 0px rgba(0, 0, 0, 0.3)',
      },
      spacing: {
        0: '0',
        1: '4px',
        2: '8px',
        3: '12px',
        4: '16px',
        6: '24px',
        8: '32px',
        12: '48px',
        16: '64px',
        24: '96px',
        32: '128px',
      },
      backgroundImage: {
        'swiss-grid': 'linear-gradient(0deg, transparent 23px, #000 24px), linear-gradient(90deg, transparent 23px, #000 24px)',
        'swiss-dots': 'radial-gradient(#000 2px, transparent 2px)',
      },
      backgroundSize: {
        'swiss-grid': '24px 24px',
        'swiss-dots': '16px 16px',
      },
    },
  },
  plugins: [],
}

export default config
