export const GROUP_NAME = "Apex Circle";
export const colors = {
  bg: "#0b0d17",
  surface: "#141829",
  surfaceHigh: "#1c2138",
  border: "#262c48",
  text: "#eef0ff",
  muted: "#8b92b8",
  faint: "#5b6285",
  accent: "#2ee6c5",
  accentSoft: "rgba(46,230,197,0.14)",
  onAccent: "#04201b",
  violet: "#8b7bff",
  violetSoft: "rgba(139,123,255,0.16)",
  amber: "#fbbf24",
  amberSoft: "rgba(251,191,36,0.14)",
  success: "#4ade80",
  successSoft: "rgba(74,222,128,0.14)",
  danger: "#ff6b81",
  dangerSoft: "rgba(255,107,129,0.14)",
};

export const radius = { sm: 10, md: 16, lg: 22, pill: 999 };

export const cardBase = {
  backgroundColor: colors.surface,
  borderRadius: radius.lg,
  borderWidth: 1,
  borderColor: colors.border,
  padding: 16,
  marginBottom: 12,
};

export const inputBase = {
  backgroundColor: colors.surfaceHigh,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radius.md,
  paddingHorizontal: 14,
  paddingVertical: 12,
  fontSize: 15,
  color: colors.text,
  marginBottom: 14,
};

export default { GROUP_NAME, colors, radius, cardBase, inputBase };