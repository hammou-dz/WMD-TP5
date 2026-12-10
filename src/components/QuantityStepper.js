import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius } from "../theme";

// - 2 +   used on the product page and in the cart
export default function QuantityStepper({ value, onMinus, onPlus, min = 1, max = 99, small }) {
  const size = small ? 30 : 38;
  return (
    <View style={[styles.box, small && { padding: 2 }]}>
      <Pressable
        onPress={onMinus}
        disabled={value <= min && min > 0}
        style={[styles.btn, { width: size, height: size }]}
        hitSlop={6}
      >
        <Ionicons name="remove" size={small ? 16 : 20} color={colors.primary} />
      </Pressable>
      <Text style={[styles.value, small && { fontSize: 15, minWidth: 24 }]}>{value}</Text>
      <Pressable
        onPress={onPlus}
        disabled={value >= max}
        style={[styles.btn, { width: size, height: size }, value >= max && { opacity: 0.4 }]}
        hitSlop={6}
      >
        <Ionicons name="add" size={small ? 16 : 20} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: "row", alignItems: "center", backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: 4 },
  btn: { borderRadius: radius.sm, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  value: { minWidth: 34, textAlign: "center", fontSize: 17, fontWeight: "800", color: colors.text },
});
