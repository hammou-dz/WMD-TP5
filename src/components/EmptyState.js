import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "./AppButton";
import { colors } from "../theme";

// Big icon + message, used when a list is empty or something failed
export default function EmptyState({ icon, title, text, action, onAction, color = colors.primary }) {
  return (
    <View style={styles.box}>
      <View style={[styles.circle, { backgroundColor: color + "18" }]}>
        <Ionicons name={icon} size={44} color={color} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {text ? <Text style={styles.text}>{text}</Text> : null}
      {action ? <AppButton title={action} onPress={onAction} style={{ marginTop: 18, alignSelf: "stretch" }} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
  circle: { width: 96, height: 96, borderRadius: 48, alignItems: "center", justifyContent: "center", marginBottom: 18 },
  title: { fontSize: 20, fontWeight: "800", color: colors.text, textAlign: "center" },
  text: { fontSize: 15, color: colors.muted, textAlign: "center", marginTop: 6, lineHeight: 21 },
});
