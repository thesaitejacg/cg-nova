const fontSize = {
  'xs': 12,
  'sm': 14,
  'md': 16,
  'lg': 18,
  'xl': 20,
  'display-xs': 24,
  'display-sm': 30,
  'display-md': 36,
  'display-lg': 48,
  'display-xl': 60,
  'display-2xl': 72,
} as const

const fontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
} as const

const lineHeight = {
  18: 18,
  20: 20,
  24: 24,
  28: 28,
  30: 30,
  32: 32,
  36: 36,
  38: 38,
  44: 44,
  60: 60,
  72: 72,
  90: 90,
} as const

const fontFamily = {
  inter: 'Inter-Regular',
  interMedium: 'Inter-Medium',
  interSemiBold: 'Inter-SemiBold',
  interBold: 'Inter-Bold',
} as const

export const typography = {
  fontSize,
  fontWeight,
  lineHeight,
  fontFamily,
  // Legacy aliases to prevent the rest of the app from breaking during migration
  textXs: {
    fontFamily: fontFamily.inter,
    fontSize: fontSize.xs,
    lineHeight: lineHeight[18],
  },
  textSm: {
    fontFamily: fontFamily.inter,
    fontSize: fontSize.sm,
    lineHeight: lineHeight[20],
  },
  textMd: {
    fontFamily: fontFamily.inter,
    fontSize: fontSize.md,
    lineHeight: lineHeight[24],
  },
  textLg: {
    fontFamily: fontFamily.inter,
    fontSize: fontSize.lg,
    lineHeight: lineHeight[28],
  },
  textXl: {
    fontFamily: fontFamily.inter,
    fontSize: fontSize.xl,
    lineHeight: lineHeight[30],
  },
  displayXs: {
    fontFamily: fontFamily.inter,
    fontSize: fontSize['display-xs'],
    lineHeight: lineHeight[32],
  },
  displaySm: {
    fontFamily: fontFamily.inter,
    fontSize: fontSize['display-sm'],
    lineHeight: lineHeight[38],
  },
  displayMd: {
    fontFamily: fontFamily.inter,
    fontSize: fontSize['display-md'],
    lineHeight: lineHeight[44],
  },
  displayLg: {
    fontFamily: fontFamily.inter,
    fontSize: fontSize['display-lg'],
    lineHeight: lineHeight[60],
  },
  displayXl: {
    fontFamily: fontFamily.inter,
    fontSize: fontSize['display-xl'],
    lineHeight: lineHeight[72],
  },
  display2Xl: {
    fontFamily: fontFamily.inter,
    fontSize: fontSize['display-2xl'],
    lineHeight: lineHeight[90],
  },
} as const
