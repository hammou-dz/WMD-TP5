import { ScrollView, Pressable, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, iconFor } from "../theme";

// Horizontal list of category filters
export default function CategoryChips({ categories, value, onChange }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {categories.map((c) => {
        const active = c === value;
        return (
          <Pressable key={c} onPress={() => onChange(c)} style={[styles.chip, active && styles.active]}>
            <Ionicons name={iconFor(c)} size={16} color={active ? colors.white : colors.primary} />
            <Text style={[styles.text, active && { color: colors.white }]}>{c}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingHorizontal: 16, paddingVertical: 4 },
  chip: {
    flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.white,
    borderWidth: 1, borderColor: colors.border, borderRadius: 20, paddingHorizontal: 14, height: 38,
  },
  active: { backgroundColor: colors.primary, borderColor: colors.primary },
  text: { color: colors.text, fontWeight: "600" },
});
