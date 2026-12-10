import { StyleSheet, Platform } from "react-native";

export const colors = {
  primary: "#0b4f8f",
  primaryDark: "#073763",
  primarySoft: "#e7f0fa",
  accent: "#f28c1b",
  accentSoft: "#fff1e2",
  bg: "#f3f5f9",
  card: "#ffffff",
  text: "#13202f",
  muted: "#66768a",
  border: "#e2e8f0",
  success: "#1f9d55",
  successSoft: "#e5f6ec",
  danger: "#d64532",
  dangerSoft: "#fdecea",
  white: "#ffffff",
};

export const radius = { sm: 8, md: 14, lg: 22 };

export const shadow = Platform.select({
  android: { elevation: 3 },
  default: { shadowColor: "#0b2540", shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
});

export const formatPrice = (price) => Number(price).toLocaleString("fr-DZ") + " DA";

// Icons (Ionicons) for each category
export const categoryIcons = {
  All: "apps-outline",
  Network: "git-network-outline",
  Wireless: "wifi-outline",
  Cables: "swap-horizontal-outline",
  Power: "flash-outline",
  Cabinets: "server-outline",
  Security: "videocam-outline",
  Accessories: "construct-outline",
};
export const iconFor = (category) => categoryIcons[category] || "cube-outline";

// placehold.co sends SVG by default, which <Image> cannot show on Android: ask for PNG.
export function imageSource(url) {
  if (!url) return null;
  return { uri: /^https:\/\/placehold\.co\/\d+x\d+\?/.test(url) ? url.replace("?", ".png?") : url };
}

export function stockInfo(stock) {
  if (stock <= 0) return { label: "Out of stock", color: colors.danger, bg: colors.dangerSoft };
  if (stock < 5) return { label: `Only ${stock} left`, color: colors.accent, bg: colors.accentSoft };
  return { label: "In stock", color: colors.success, bg: colors.successSoft };
}

export const common = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.bg },
  error: { backgroundColor: colors.dangerSoft, color: colors.danger, padding: 12, borderRadius: radius.sm, marginVertical: 8 },
  input: {
    backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: colors.text,
  },
  label: { fontWeight: "600", marginBottom: 6, color: colors.text },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: colors.text },
});
