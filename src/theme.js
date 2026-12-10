import { StyleSheet } from "react-native";

// Same colors as the General Links web store
export const colors = {
  primary: "#0a4d8c",
  primaryDark: "#083c6d",
  accent: "#f28c1b",
  bg: "#eef2f7",
  card: "#ffffff",
  text: "#14202e",
  muted: "#55657a",
  border: "#d5dde7",
  danger: "#c0392b",
  errorBg: "#fdecea",
  errorText: "#8a1f14",
};

export const formatPrice = (price) => Number(price).toLocaleString("fr-DZ") + " DA";

// placehold.co sends SVG images by default, which <Image> cannot show on Android: ask for PNG instead
export const imageUri = (url) =>
  /^https:\/\/placehold\.co\/\d+x\d+\?/.test(url) ? url.replace("?", ".png?") : url;

export const common = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  error: { backgroundColor: colors.errorBg, color: colors.errorText, padding: 10, borderRadius: 8, marginVertical: 8 },
  input: {
    backgroundColor: "#fff", borderWidth: 1, borderColor: colors.border, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, marginBottom: 12, color: colors.text,
  },
  label: { fontWeight: "600", marginBottom: 4, color: colors.text },
});
