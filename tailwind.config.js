/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Primary - Cyber Green (DARK mode)
        primary: '#00e475',
        'primary-dim': '#00c864',
        'primary-fixed': '#62ff96',
        'primary-fixed-dim': '#00e475',
        'on-primary': '#003918',
        'on-primary-fixed': '#00210b',
        'on-primary-fixed-variant': '#005226',
        'on-primary-container': '#009248',
        'primary-container': '#001907',

        // Secondary
        secondary: '#b8c9d3',
        'secondary-dim': '#9eb1bd',
        'on-secondary': '#23333a',
        'secondary-fixed': '#d4e5ef',
        'secondary-fixed-dim': '#b8c9d3',
        'on-secondary-fixed': '#0d1e25',
        'on-secondary-fixed-variant': '#394951',
        'on-secondary-container': '#aabbc5',
        'secondary-container': '#3b4b53',

        // Tertiary - Modern Security Blue
        tertiary: '#b0c6ff',
        'tertiary-dim': '#8fabff',
        'on-tertiary': '#002d6e',
        'tertiary-fixed': '#d9e2ff',
        'tertiary-fixed-dim': '#b0c6ff',
        'on-tertiary-fixed': '#001945',
        'on-tertiary-fixed-variant': '#00429b',
        'on-tertiary-container': '#2778fe',
        'tertiary-container': '#001235',

        // Error
        error: '#ffb4ab',
        'error-dim': '#ff897d',
        'on-error': '#690005',
        'error-container': '#93000a',
        'on-error-container': '#ffdad6',

        // Background & Surface (DARK mode)
        background: '#131313',
        'on-background': '#e5e2e1',

        surface: '#131313',
        'on-surface': '#e5e2e1',
        'surface-variant': '#353534',
        'on-surface-variant': '#c6c6ca',
        'surface-dim': '#131313',
        'surface-bright': '#393939',
        'surface-tint': '#00e475',

        // Surface Containers
        'surface-container-lowest': '#0e0e0e',
        'surface-container-low': '#1c1b1b',
        'surface-container': '#201f1f',
        'surface-container-high': '#2a2a2a',
        'surface-container-highest': '#353534',

        // Inverse
        'inverse-surface': '#e5e2e1',
        'inverse-on-surface': '#313030',
        'inverse-primary': '#006d35',

        // Outlines
        outline: '#8f9094',
        'outline-variant': '#45474a',
      },
      borderRadius: {
        DEFAULT: '4px',
        lg: '8px',
        xl: '12px',
        '2xl': '16px',
        full: '9999px',
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans SC', 'sans-serif'],
        headline: ['Manrope', 'Noto Sans SC', 'sans-serif'],
        body: ['Inter', 'Noto Sans SC', 'sans-serif'],
        label: ['Inter', 'Noto Sans SC', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['32px', { lineHeight: '40px', letterSpacing: '-0.02em' }],
        'headline-md': ['24px', { lineHeight: '32px', letterSpacing: '-0.02em' }],
        'headline-sm': ['20px', { lineHeight: '28px', letterSpacing: '-0.01em' }],
        'body-lg': ['16px', { lineHeight: '24px' }],
        'body-md': ['14px', { lineHeight: '20px' }],
        'body-sm': ['12px', { lineHeight: '16px' }],
        'label-md': ['12px', { lineHeight: '16px' }],
        'label-sm': ['11px', { lineHeight: '14px' }],
      },
    },
  },
  plugins: [],
};
