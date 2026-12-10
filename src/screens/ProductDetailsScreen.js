import { View, Text, Image, ScrollView, StyleSheet } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, deleteProduct } from "../store";
import AppButton from "../components/AppButton";
import confirm from "../confirm";
import { colors, common, formatPrice, imageUri } from "../theme";

export default function ProductDetailsScreen({ route, navigation }) {
  const dispatch = useDispatch();
  const { id } = route.params;
  const product = useSelector((state) => state.products.items.find((p) => p._id === id));
  const inCart = useSelector((state) => state.cart.find((item) => item.id === id)?.qty || 0);
  const loggedIn = useSelector((state) => Boolean(state.auth.token));
  const { saving, saveError } = useSelector((state) => state.products);

  if (!product) {
    return (
      <View style={common.center}>
        <Text>This product does not exist anymore.</Text>
      </View>
    );
  }

  async function remove() {
    if (!(await confirm("Delete product", `Delete "${product.name}"?`))) return;
    const result = await dispatch(deleteProduct(product._id));
    if (!result.error) navigation.goBack();
  }

  return (
    <ScrollView style={common.screen} contentContainerStyle={{ padding: 16 }}>
      {product.imageUrl ? <Image source={{ uri: imageUri(product.imageUrl) }} style={styles.image} /> : null}
      <Text style={styles.category}>{product.category}</Text>
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.price}>{formatPrice(product.price)}</Text>
      <Text style={styles.stock}>{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}</Text>
      {product.description ? <Text style={styles.desc}>{product.description}</Text> : null}

      <AppButton
        title={inCart ? `Add to cart (${inCart} in cart)` : "Add to cart"}
        onPress={() => dispatch(addToCart(product._id))}
        disabled={product.stock === 0}
        style={{ marginTop: 16 }}
      />
      <AppButton title="Go to cart" variant="outline" onPress={() => navigation.navigate("Cart")} style={{ marginTop: 8 }} />

      {loggedIn && (
        <View style={styles.admin}>
          {saveError && <Text style={common.error}>{saveError}</Text>}
          <View style={styles.row}>
            <AppButton title="Edit" variant="outline" style={{ flex: 1 }}
              onPress={() => navigation.navigate("ProductForm", { id: product._id })} />
            <AppButton title="Delete" variant="danger" style={{ flex: 1 }} loading={saving} onPress={remove} />
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  image: { width: "100%", height: 220, borderRadius: 12, marginBottom: 12, backgroundColor: "#fff" },
  category: { color: colors.muted },
  name: { fontSize: 22, fontWeight: "700", color: colors.text, marginVertical: 4 },
  price: { fontSize: 20, fontWeight: "700", color: colors.primary },
  stock: { color: colors.muted, marginTop: 2 },
  desc: { marginTop: 12, fontSize: 15, lineHeight: 22, color: colors.text },
  admin: { marginTop: 24, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 16 },
  row: { flexDirection: "row", gap: 10 },
});
