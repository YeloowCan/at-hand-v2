/**
 * AtHand Design System - Color Tokens
 * Based on Stitch design system (LIGHT mode)
 */

export const colors = {
  primary: '#0056d2',
  primaryDim: '#004bb9',
  primaryFixed: '#dae2ff',
  primaryFixedDim: '#c6d3ff',
  onPrimary: '#f8f7ff',
  onPrimaryFixed: '#003991',
  onPrimaryFixedVariant: '#0053cc',
  onPrimaryContainer: '#004ab7',
  primaryContainer: '#dae2ff',

  secondary: '#5f5f62',
  secondaryDim: '#535356',
  onSecondary: '#faf8fc',
  secondaryFixed: '#e4e2e6',
  secondaryFixedDim: '#d5d4d8',
  onSecondaryFixed: '#3f3f43',
  onSecondaryFixedVariant: '#5b5b5f',
  onSecondaryContainer: '#515155',
  secondaryContainer: '#e4e2e6',

  tertiary: '#615b77',
  tertiaryDim: '#55506b',
  onTertiary: '#fcf7ff',
  tertiaryFixed: '#e3dbfd',
  tertiaryFixedDim: '#d5cdee',
  onTertiaryFixed: '#3f3a54',
  onTertiaryFixedVariant: '#5b5672',
  onTertiaryContainer: '#524c68',
  tertiaryContainer: '#e3dbfd',

  error: '#9f403d',
  errorDim: '#4e0309',
  onError: '#fff7f6',
  errorContainer: '#fe8983',
  onErrorContainer: '#752121',

  background: '#f8f9fa',
  onBackground: '#2b3437',

  surface: '#f8f9fa',
  onSurface: '#2b3437',
  surfaceVariant: '#dbe4e7',
  onSurfaceVariant: '#586064',
  surfaceDim: '#d1dce0',
  surfaceBright: '#f8f9fa',
  surfaceTint: '#0056d2',

  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f1f4f6',
  surfaceContainer: '#eaeff1',
  surfaceContainerHigh: '#e3e9ec',
  surfaceContainerHighest: '#dbe4e7',

  inverseSurface: '#0c0f10',
  inverseOnSurface: '#9b9d9e',
  inversePrimary: '#5b8cff',

  outline: '#737c7f',
  outlineVariant: '#abb3b7',
} as const;

export type ColorToken = keyof typeof colors;