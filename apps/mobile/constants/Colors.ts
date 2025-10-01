// Brand primary derived from logo color
const primaryBase = "#7dd7bf"; // provided logo color

// Supporting palette
const neutral = {
  0: "#ffffff",
  50: "#f8fafc",
  100: "#f1f5f9",
  200: "#e2e8f0",
  300: "#cbd5e1",
  400: "#94a3b8",
  500: "#64748b",
  600: "#475569",
  700: "#334155",
  800: "#1f2937",
  900: "#0f172a",
};

const green = {
  50: "#ecfdf5",
  100: "#d1fae5",
  200: "#a7f3d0",
  300: "#6ee7b7",
  400: "#34d399",
  500: "#10b981",
  600: "#059669",
  700: "#047857",
  800: "#065f46",
  900: "#064e3b",
};

const yellow = {
  500: "#eab308",
};

const red = {
  500: "#ef4444",
};

// Derive primary scale around the brand base for hover/pressed states
const primary = {
  50: "#f0fbf7",
  100: "#e2f7ef",
  200: "#c5efdf",
  300: "#a8e7cf",
  400: "#8adfbe",
  500: primaryBase, // base
  600: "#5fc9ac",
  700: "#4aa38b",
  800: "#3b8270",
  900: "#2f6759",
};

const light = {
  text: neutral[800],
  textMuted: neutral[500],
  background: neutral[0],
  surface: neutral[0],
  border: neutral[200],
  primary: primary[600],
  primaryOn: neutral[0],
  success: green[500],
  warning: yellow[500],
  danger: red[500],
  // navigation
  tint: primary[600],
  tabIconDefault: neutral[400],
  tabIconSelected: primary[600],
};

const dark = {
  text: neutral[100],
  textMuted: neutral[400],
  background: neutral[900],
  surface: neutral[800],
  border: neutral[700],
  primary: primary[400],
  primaryOn: neutral[900],
  success: green[400],
  warning: yellow[500],
  danger: red[500],
  // navigation
  tint: primary[400],
  tabIconDefault: neutral[500],
  tabIconSelected: primary[400],
};

export default { light, dark };
