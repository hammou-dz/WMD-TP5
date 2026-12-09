import { Pressable, Text, StyleSheet, ActivityIndicator } from "react-native";
import { colors } from "../theme";

// Reusable button. variant: "primary" | "outline" | "danger"
export default function AppButton({ title, onPress, variant = "primary", disabled, loading, style }) {
  const outline = variant === "outline";
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        outline && styles.outline,
        variant === "danger" && styles.danger,
        (disabled || loading) && styles.disabled,
        pressed && { opacity: 0.8 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={outline ? colors.primary : "#fff"} />
      ) : (
        <Text style={[styles.text, outline && styles.outlineText]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: colors.primary, borderRadius: 8, paddingVertical: 12, paddingHorizontal: 16,
    alignItems: "center", justifyContent: "center", minHeight: 44,
  },
  outline: { backgroundColor: "#fff", borderWidth: 1, borderColor: colors.primary },
  danger: { backgroundColor: colors.danger },
  disabled: { opacity: 0.5 },
  text: { color: "#fff", fontWeight: "700", fontSize: 15 },
  outlineText: { color: colors.primary },
});
