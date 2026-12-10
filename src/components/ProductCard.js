import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { addToCart, toggleFavorite } from "../store";
import { colors, radius, shadow, formatPrice, imageSource, iconFor } from "../theme";

// Product card used in the grids and carousels. Tap = open the product page.
export default function ProductCard({ product, onPress, width }) {
  const dispatch = useDispatch();
  const isFavorite = useSelector((state) => state.favorites.includes(product._id));
  const inCart = useSelector((state) => state.cart.some((item) => item.id === product._id));
  const outOfStock = product.stock <= 0;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, width && { width }, pressed && { opacity: 0.9 }]}>
      <View style={styles.imageBox}>
        {product.imageUrl ? (
          <Image source={imageSource(product.imageUrl)} style={styles.image} />
        ) : (
          <Ionicons name={iconFor(product.category)} size={40} color={colors.primary} />
        )}
        <Pressable hitSlop={8} onPress={() => dispatch(toggleFavorite(product._id))} style={styles.heart}>
          <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={18} color={isFavorite ? colors.danger : colors.text} />
        </Pressable>
        {outOfStock && <Text style={styles.badge}>Sold out</Text>}
      </View>
      <View style={styles.body}>
        <Text style={styles.category}>{product.category}</Text>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <View style={styles.row}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          <Pressable
            hitSlop={6}
            disabled={outOfStock}
            onPress={() => dispatch(addToCart(product._id))}
            style={[styles.add, inCart && styles.addDone, outOfStock && { opacity: 0.4 }]}
          >
            <Ionicons name={inCart ? "checkmark" : "add"} size={18} color={colors.white} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.md, overflow: "hidden", flex: 1, ...shadow },
  imageBox: { height: 128, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  image: { width: "100%", height: "100%", resizeMode: "cover" },
  heart: {
    position: "absolute", top: 8, right: 8, width: 32, height: 32, borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.92)", alignItems: "center", justifyContent: "center",
  },
  badge: {
    position: "absolute", left: 8, top: 8, backgroundColor: colors.text, color: colors.white,
    fontSize: 11, fontWeight: "700", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, overflow: "hidden",
  },
  body: { padding: 10, gap: 3, flex: 1 },
  category: { fontSize: 11, color: colors.muted, fontWeight: "600" },
  name: { fontSize: 14, fontWeight: "700", color: colors.text, minHeight: 36 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  price: { fontSize: 14, fontWeight: "800", color: colors.primary, flexShrink: 1 },
  add: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center" },
  addDone: { backgroundColor: colors.success },
});
