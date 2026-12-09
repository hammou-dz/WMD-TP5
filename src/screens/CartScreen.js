import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, decreaseQty, removeFromCart, clearCart } from "../store";
import AppButton from "../components/AppButton";
import { colors, common, formatPrice } from "../theme";

export default function CartScreen({ navigation }) {
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart);
  const products = useSelector((state) => state.products.items);

  // join each cart item with its product (products come from the API)
  const lines = cart
    .map((item) => {
      const product = products.find((p) => p._id === item.id);
      return product && { ...product, qty: item.qty };
    })
    .filter(Boolean);

  const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);

  if (lines.length === 0) {
    return (
      <View style={common.center}>
        <Text style={styles.empty}>Your cart is empty.</Text>
        <AppButton title="See products" onPress={() => navigation.navigate("Products")} />
      </View>
    );
  }

  return (
    <View style={common.screen}>
      <FlatList
        data={lines}
        keyExtractor={(l) => l._id}
        contentContainerStyle={{ padding: 12 }}
        renderItem={({ item: l }) => (
          <View style={styles.line}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{l.name}</Text>
              <Text style={styles.muted}>{formatPrice(l.price)} each</Text>
            </View>
            <View style={styles.qty}>
              <Pressable style={styles.qtyBtn} onPress={() => dispatch(decreaseQty(l._id))}>
                <Text style={styles.qtyText}>-</Text>
              </Pressable>
              <Text style={styles.qtyValue}>{l.qty}</Text>
              <Pressable style={styles.qtyBtn} onPress={() => dispatch(addToCart(l._id))}>
                <Text style={styles.qtyText}>+</Text>
              </Pressable>
            </View>
            <Pressable onPress={() => dispatch(removeFromCart(l._id))}>
              <Text style={styles.remove}>Remove</Text>
            </Pressable>
          </View>
        )}
      />
      <View style={styles.footer}>
        <Text style={styles.total}>Total: {formatPrice(total)}</Text>
        <AppButton title="Empty cart" variant="outline" onPress={() => dispatch(clearCart())} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { fontSize: 16, color: colors.muted, marginBottom: 16 },
  line: {
    flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#fff",
    borderRadius: 12, padding: 12, marginBottom: 10,
  },
  name: { fontWeight: "700", color: colors.text },
  muted: { color: colors.muted, fontSize: 13 },
  qty: { flexDirection: "row", alignItems: "center", gap: 8 },
  qtyBtn: {
    width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: colors.primary,
    alignItems: "center", justifyContent: "center",
  },
  qtyText: { color: colors.primary, fontSize: 18, fontWeight: "700" },
  qtyValue: { minWidth: 20, textAlign: "center", fontWeight: "700" },
  remove: { color: colors.danger, fontWeight: "600" },
  footer: { padding: 16, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: colors.border, gap: 10 },
  total: { fontSize: 18, fontWeight: "700", color: colors.text },
});
