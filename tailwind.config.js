/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Primary - Blue (LIGHT mode)
        primary: '#0056d2',
        'primary-dim': '#004bb9',
        'primary-fixed': '#dae2ff',
        'primary-fixed-dim': '#c6d3ff',
        'on-primary': '#f8f7ff',
        'on-primary-fixed': '#003991',
        'on-primary-fixed-variant': '#0053cc',
        'on-primary-container': '#004ab7',
        'primary-container': '#dae2ff',

        // Secondary
        secondary: '#5f5f62',
        'secondary-dim': '#535356',
        'on-secondary': '#faf8fc',
        'secondary-fixed': '#e4e2e6',
        'secondary-fixed-dim': '#d5d4d8',
        'on-secondary-fixed': '#3f3f43',
        'on-secondary-fixed-variant': '#5b5b5f',
        'on-secondary-container': '#515155',
        'secondary-container': '#e4e2e6',

        // Tertiary
        tertiary: '#615b77',
        'tertiary-dim': '#55506b',
        'on-tertiary': '#fcf7ff',
        'tertiary-fixed': '#e3dbfd',
        'tertiary-fixed-dim': '#d5cdee',
        'on-tertiary-fixed': '#3f3a54',
        'on-tertiary-fixed-variant': '#5b5672',
        'on-tertiary-container': '#524c68',
        'tertiary-container': '#e3dbfd',

        // Error
        error: '#9f403d',
        'error-dim': '#4e0309',
        'on-error': '#fff7f6',
        'error-container': '#fe8983',
        'on-error-container': '#752121',

        // Background & Surface (LIGHT mode)
        background: '#f8f9fa',
        'on-background': '#2b3437',

        surface: '#f8f9fa',
        'on-surface': '#2b3437',
        'surface-variant': '#dbe4e7',
        'on-surface-variant': '#586064',
        'surface-dim': '#d1dce0',
        'surface-bright': '#f8f9fa',
        'surface-tint': '#0056d2',

        // Surface Containers
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#f1f4f6',
        'surface-container': '#eaeff1',
        'surface-container-high': '#e3e9ec',
        'surface-container-highest': '#dbe4e7',

        // Inverse
        'inverse-surface': '#0c0f10',
        'inverse-on-surface': '#9b9d9e',
        'inverse-primary': '#5b8cff',

        // Outlines
        outline: '#737c7f',
        'outline-variant': '#abb3b7',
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
        headline: ['Inter', 'Noto Sans SC', 'sans-serif'],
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