import { Pressable, Text, StyleSheet, ActivityIndicator, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius } from "../theme";

// Reusable button. variant: "primary" | "accent" | "outline" | "danger" | "ghost"
export default function AppButton({ title, onPress, variant = "primary", icon, disabled, loading, style, small }) {
  const v = variants[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        small && styles.small,
        { backgroundColor: v.bg, borderColor: v.border },
        (disabled || loading) && styles.disabled,
        pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.text} />
      ) : (
        <View style={styles.row}>
          {icon && <Ionicons name={icon} size={small ? 16 : 19} color={v.text} />}
          <Text style={[styles.text, small && styles.smallText, { color: v.text }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

const variants = {
  primary: { bg: colors.primary, border: colors.primary, text: colors.white },
  accent: { bg: colors.accent, border: colors.accent, text: colors.white },
  outline: { bg: colors.white, border: colors.primary, text: colors.primary },
  danger: { bg: colors.white, border: colors.danger, text: colors.danger },
  ghost: { bg: colors.primarySoft, border: colors.primarySoft, text: colors.primary },
};

const styles = StyleSheet.create({
  btn: {
    borderRadius: radius.md, borderWidth: 1.5, paddingVertical: 13, paddingHorizontal: 18,
    alignItems: "center", justifyContent: "center", minHeight: 50,
  },
  small: { paddingVertical: 8, paddingHorizontal: 12, minHeight: 38, borderRadius: radius.sm },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  disabled: { opacity: 0.5 },
  text: { fontWeight: "700", fontSize: 16 },
  smallText: { fontSize: 14 },
});
