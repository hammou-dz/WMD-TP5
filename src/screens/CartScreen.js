import { View, Text, FlatList, Pressable, Image, StyleSheet, Share } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { addToCart, decreaseQty, removeFromCart, clearCart } from "../store";
import AppButton from "../components/AppButton";
import QuantityStepper from "../components/QuantityStepper";
import EmptyState from "../components/EmptyState";
import confirm from "../confirm";
import { colors, radius, shadow, formatPrice, imageSource, iconFor } from "../theme";

const FREE_DELIVERY_FROM = 50000; // DA
const DELIVERY_PRICE = 800; // DA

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

  const count = lines.reduce((sum, l) => sum + l.qty, 0);
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const delivery = subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_PRICE;
  const total = subtotal + delivery;
  const missing = FREE_DELIVERY_FROM - subtotal;

  if (lines.length === 0) {
    return (
      <EmptyState
        icon="cart-outline"
        title="Your cart is empty"
        text="Add products to your cart and they will show up here."
        action="Start shopping"
        onAction={() => navigation.navigate("Shop")}
      />
    );
  }

  async function empty() {
    if (await confirm("Empty cart", "Remove all the products from your cart?", "Empty")) dispatch(clearCart());
  }

  // Sends the order summary (WhatsApp, SMS, e-mail... chosen by the user)
  async function order() {
    const text = [
      "New order - General Links",
      "",
      ...lines.map((l) => `- ${l.qty} x ${l.name}: ${formatPrice(l.price * l.qty)}`),
      "",
      `Delivery: ${delivery ? formatPrice(delivery) : "free"}`,
      `Total: ${formatPrice(total)}`,
    ].join("\n");
    try {
      const result = await Share.share({ message: text, title: "My order" });
      if (result.action === Share.sharedAction && (await confirm("Order sent", "Empty your cart now?", "Empty"))) {
        dispatch(clearCart());
      }
    } catch {
      // the user closed the share window
    }
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={lines}
        keyExtractor={(l) => l._id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListHeaderComponent={
          <View style={styles.head}>
            <Text style={styles.headText}>{count} {count > 1 ? "items" : "item"}</Text>
            <Pressable onPress={empty} hitSlop={8} style={styles.emptyBtn}>
              <Ionicons name="trash-outline" size={16} color={colors.danger} />
              <Text style={styles.emptyText}>Empty cart</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item: l }) => (
          <Pressable onPress={() => navigation.navigate("Details", { id: l._id })} style={styles.line}>
            <View style={styles.thumb}>
              {l.imageUrl ? (
                <Image source={imageSource(l.imageUrl)} style={styles.thumbImg} />
              ) : (
                <Ionicons name={iconFor(l.category)} size={28} color={colors.primary} />
              )}
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Text style={styles.name} numberOfLines={2}>{l.name}</Text>
                <Pressable onPress={() => dispatch(removeFromCart(l._id))} hitSlop={10}>
                  <Ionicons name="close" size={20} color={colors.muted} />
                </Pressable>
              </View>
              <Text style={styles.unit}>{formatPrice(l.price)} each</Text>
              <View style={styles.lineBottom}>
                <QuantityStepper
                  small
                  value={l.qty}
                  max={l.stock}
                  onMinus={() => dispatch(decreaseQty(l._id))}
                  onPlus={() => dispatch(addToCart(l._id))}
                />
                <Text style={styles.lineTotal}>{formatPrice(l.price * l.qty)}</Text>
              </View>
            </View>
          </Pressable>
        )}
        ListFooterComponent={
          missing > 0 ? (
            <View style={styles.tip}>
              <Ionicons name="car-outline" size={20} color={colors.primary} />
              <Text style={styles.tipText}>
                Add <Text style={{ fontWeight: "800" }}>{formatPrice(missing)}</Text> more for free delivery
              </Text>
            </View>
          ) : (
            <View style={[styles.tip, { backgroundColor: colors.successSoft }]}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text style={[styles.tipText, { color: colors.success }]}>You get free delivery!</Text>
            </View>
          )
        }
      />

      <View style={styles.summary}>
        <View style={styles.sumRow}>
          <Text style={styles.sumLabel}>Subtotal</Text>
          <Text style={styles.sumValue}>{formatPrice(subtotal)}</Text>
        </View>
        <View style={styles.sumRow}>
          <Text style={styles.sumLabel}>Delivery</Text>
          <Text style={[styles.sumValue, !delivery && { color: colors.success }]}>{delivery ? formatPrice(delivery) : "Free"}</Text>
        </View>
        <View style={[styles.sumRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatPrice(total)}</Text>
        </View>
        <AppButton title="Send my order" icon="paper-plane-outline" variant="accent" onPress={order} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headText: { fontSize: 16, fontWeight: "800", color: colors.text },
  emptyBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  emptyText: { color: colors.danger, fontWeight: "700" },
  line: { flexDirection: "row", gap: 12, backgroundColor: colors.white, borderRadius: radius.md, padding: 10, ...shadow },
  thumb: {
    width: 86, height: 86, borderRadius: radius.sm, backgroundColor: colors.primarySoft,
    alignItems: "center", justifyContent: "center", overflow: "hidden",
  },
  thumbImg: { width: "100%", height: "100%" },
  name: { flex: 1, fontWeight: "700", color: colors.text, fontSize: 15 },
  unit: { color: colors.muted, fontSize: 13 },
  lineBottom: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 2 },
  lineTotal: { fontWeight: "800", color: colors.primary, fontSize: 15 },
  tip: {
    flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.primarySoft,
    borderRadius: radius.md, padding: 12,
  },
  tipText: { color: colors.primary, flex: 1 },
  summary: {
    backgroundColor: colors.white, padding: 16, gap: 8, borderTopLeftRadius: 22, borderTopRightRadius: 22, ...shadow,
  },
  sumRow: { flexDirection: "row", justifyContent: "space-between" },
  sumLabel: { color: colors.muted, fontSize: 15 },
  sumValue: { color: colors.text, fontWeight: "700", fontSize: 15 },
  totalRow: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10, marginBottom: 6 },
  totalLabel: { fontSize: 18, fontWeight: "800", color: colors.text },
  totalValue: { fontSize: 20, fontWeight: "800", color: colors.primary },
});
