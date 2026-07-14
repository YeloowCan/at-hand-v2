/**
 * AtHand Design System - Color Tokens
 * Based on Stitch design system (DARK mode)
 */

export const colors = {
  primary: '#00e475',
  primaryDim: '#00c864',
  primaryFixed: '#62ff96',
  primaryFixedDim: '#00e475',
  onPrimary: '#003918',
  onPrimaryFixed: '#00210b',
  onPrimaryFixedVariant: '#005226',
  onPrimaryContainer: '#009248',
  primaryContainer: '#001907',

  secondary: '#b8c9d3',
  secondaryDim: '#9eb1bd',
  onSecondary: '#23333a',
  secondaryFixed: '#d4e5ef',
  secondaryFixedDim: '#b8c9d3',
  onSecondaryFixed: '#0d1e25',
  onSecondaryFixedVariant: '#394951',
  onSecondaryContainer: '#aabbc5',
  secondaryContainer: '#3b4b53',

  tertiary: '#b0c6ff',
  tertiaryDim: '#8fabff',
  onTertiary: '#002d6e',
  tertiaryFixed: '#d9e2ff',
  tertiaryFixedDim: '#b0c6ff',
  onTertiaryFixed: '#001945',
  onTertiaryFixedVariant: '#00429b',
  onTertiaryContainer: '#2778fe',
  tertiaryContainer: '#001235',

  error: '#ffb4ab',
  errorDim: '#ff897d',
  onError: '#690005',
  errorContainer: '#93000a',
  onErrorContainer: '#ffdad6',

  background: '#131313',
  onBackground: '#e5e2e1',

  surface: '#131313',
  onSurface: '#e5e2e1',
  surfaceVariant: '#353534',
  onSurfaceVariant: '#c6c6ca',
  surfaceDim: '#131313',
  surfaceBright: '#393939',
  surfaceTint: '#00e475',

  surfaceContainerLowest: '#0e0e0e',
  surfaceContainerLow: '#1c1b1b',
  surfaceContainer: '#201f1f',
  surfaceContainerHigh: '#2a2a2a',
  surfaceContainerHighest: '#353534',

  inverseSurface: '#e5e2e1',
  inverseOnSurface: '#313030',
  inversePrimary: '#006d35',

  outline: '#8f9094',
  outlineVariant: '#45474a',
} as const;

export type ColorToken = keyof typeof colors;
