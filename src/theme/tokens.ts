export const theme = {
  fonts: {
    display: 'Syne_700Bold',
    body: 'Manrope_400Regular',
    bodyMedium: 'Manrope_500Medium',
    bodySemiBold: 'Manrope_600SemiBold',
    bodyBold: 'Manrope_700Bold',
  },
  colors: {
    canvas: '#161618',
    canvasWarm: '#1D1B1C',
    surface: '#232124',
    surfaceAlt: '#2B282C',
    surfaceCard: 'rgba(31, 29, 31, 0.92)',
    surfaceGlass: 'rgba(255, 248, 241, 0.07)',
    surfaceSoft: 'rgba(255, 248, 241, 0.08)',
    glass: 'rgba(255, 248, 241, 0.08)',
    glassStrong: 'rgba(255, 248, 241, 0.12)',
    border: 'rgba(255, 248, 241, 0.10)',
    borderStrong: 'rgba(255, 248, 241, 0.18)',
    text: '#F5EFE8',
    textMuted: '#C8BEB2',
    textSoft: '#978C82',
    accent: '#C68A52',
    accentSoft: '#F0C9A7',
    accentPanel: 'rgba(198, 138, 82, 0.16)',
    success: '#7DC7A5',
    danger: '#F29B9B',
    paperOverlay: 'rgba(244, 232, 214, 0.16)',
    input: '#F7F1EA',
    inputText: '#221F20',
  },
  spacing: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 22,
    xl: 30,
  },
  radii: {
    sm: 14,
    md: 20,
    lg: 28,
    pill: 999,
  },
  type: {
    eyebrow: {
      fontSize: 12,
      letterSpacing: 1.8,
    },
    hero: {
      fontSize: 46,
      lineHeight: 48,
    },
    title: {
      fontSize: 31,
      lineHeight: 37,
    },
    section: {
      fontSize: 24,
      lineHeight: 28,
    },
    body: {
      fontSize: 15,
      lineHeight: 22,
    },
    bodySmall: {
      fontSize: 14,
      lineHeight: 20,
    },
    label: {
      fontSize: 13,
      letterSpacing: 0.7,
    },
  },
  shadows: {
    glass: {
      shadowColor: '#000000',
      shadowOpacity: 0.18,
      shadowRadius: 18,
      shadowOffset: {
        width: 0,
        height: 10,
      },
      elevation: 8,
    },
    soft: {
      shadowColor: '#000000',
      shadowOpacity: 0.12,
      shadowRadius: 10,
      shadowOffset: {
        width: 0,
        height: 6,
      },
      elevation: 4,
    },
  },
} as const;
