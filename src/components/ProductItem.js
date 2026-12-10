import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { colors, formatPrice, imageUri } from "../theme";

// One line of the product list. Tapping it opens the details screen.
export default function ProductItem({ product, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
      {product.imageUrl ? (
        <Image source={{ uri: imageUri(product.imageUrl) }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.noImage]}>
          <Text style={styles.noImageText}>{product.category?.[0] || "?"}</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.category}>{product.category}</Text>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <View style={styles.row}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          <Text style={[styles.stock, product.stock === 0 && { color: colors.danger }]}>
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row", backgroundColor: colors.card, borderRadius: 12, padding: 10,
    marginHorizontal: 12, marginBottom: 10, gap: 12,
  },
  image: { width: 84, height: 84, borderRadius: 8, backgroundColor: colors.bg },
  noImage: { alignItems: "center", justifyContent: "center" },
  noImageText: { fontSize: 28, fontWeight: "700", color: colors.primary },
  info: { flex: 1, justifyContent: "space-between" },
  category: { color: colors.muted, fontSize: 12 },
  name: { fontSize: 15, fontWeight: "700", color: colors.text },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  price: { fontWeight: "700", color: colors.primary },
  stock: { fontSize: 12, color: colors.muted },
});
