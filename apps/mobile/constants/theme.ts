export type SpacingScale = {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
};

export type RadiusScale = {
  sm: number;
  md: number;
  lg: number;
  xl: number;
  pill: number;
};

export type TypographyScale = {
  fontSizes: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  fontWeights: {
    regular: "400" | "normal" | number;
    medium: "500" | number;
    semibold: "600" | number;
    bold: "700" | "bold" | number;
  };
  lineHeights: {
    tight: number;
    normal: number;
    relaxed: number;
  };
};

export type ElevationScale = {
  sm: number;
  md: number;
  lg: number;
};

export type ZIndexScale = {
  base: number;
  overlay: number;
  modal: number;
  toast: number;
};

export type AppThemeTokens = {
  spacing: SpacingScale;
  radii: RadiusScale;
  typography: TypographyScale;
  elevations: ElevationScale;
  zIndices: ZIndexScale;
};

export const tokens: AppThemeTokens = {
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  radii: {
    sm: 6,
    md: 8,
    lg: 12,
    xl: 16,
    pill: 999,
  },
  typography: {
    fontSizes: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 20,
      xl: 24,
    },
    fontWeights: {
      regular: "400",
      medium: "500",
      semibold: "600",
      bold: "700",
    },
    lineHeights: {
      tight: 18,
      normal: 22,
      relaxed: 26,
    },
  },
  elevations: {
    sm: 1,
    md: 3,
    lg: 6,
  },
  zIndices: {
    base: 0,
    overlay: 10,
    modal: 50,
    toast: 100,
  },
};
