import { useMemo, useState } from "react";
import { View, Text, Image, ScrollView, Pressable, StyleSheet, Share, FlatList } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { addToCart, deleteProduct, toggleFavorite } from "../store";
import AppButton from "../components/AppButton";
import ProductCard from "../components/ProductCard";
import QuantityStepper from "../components/QuantityStepper";
import EmptyState from "../components/EmptyState";
import confirm from "../confirm";
import { colors, radius, formatPrice, imageSource, iconFor, stockInfo } from "../theme";

// Round button on top of the photo
function RoundButton({ icon, color = colors.text, onPress }) {
  return (
    <Pressable onPress={onPress} hitSlop={6} style={({ pressed }) => [styles.round, pressed && { opacity: 0.7 }]}>
      <Ionicons name={icon} size={21} color={color} />
    </Pressable>
  );
}

export default function ProductDetailsScreen({ route, navigation }) {
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const { id } = route.params;
  const items = useSelector((state) => state.products.items);
  const product = items.find((p) => p._id === id);
  const inCart = useSelector((state) => state.cart.find((item) => item.id === id)?.qty || 0);
  const isFavorite = useSelector((state) => state.favorites.includes(id));
  const loggedIn = useSelector((state) => Boolean(state.auth.token));
  const { saving, saveError } = useSelector((state) => state.products);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  // other products of the same category
  const related = useMemo(
    () => (product ? items.filter((p) => p.category === product.category && p._id !== id).slice(0, 8) : []),
    [items, product, id]
  );

  if (!product) {
    return (
      <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.bg }}>
        <EmptyState icon="alert-circle-outline" title="Product not found" text="This product does not exist anymore."
          action="Back" onAction={() => navigation.goBack()} />
      </View>
    );
  }

  const stock = stockInfo(product.stock);
  const maxQty = Math.max(1, product.stock - inCart);

  function add() {
    dispatch(addToCart({ id: product._id, qty }));
    setQty(1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  async function remove() {
    if (!(await confirm("Delete product", `Delete "${product.name}"?`))) return;
    const result = await dispatch(deleteProduct(product._id));
    if (!result.error) navigation.goBack();
  }

  function share() {
    Share.share({ message: `${product.name} - ${formatPrice(product.price)} at General Links` }).catch(() => {});
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.imageBox}>
          {product.imageUrl ? (
            <Image source={imageSource(product.imageUrl)} style={styles.image} />
          ) : (
            <Ionicons name={iconFor(product.category)} size={90} color={colors.primary} />
          )}
          <View style={[styles.topBar, { top: insets.top + 8 }]}>
            <RoundButton icon="arrow-back" onPress={() => navigation.goBack()} />
            <View style={{ flexDirection: "row", gap: 10 }}>
              <RoundButton icon="share-social-outline" onPress={share} />
              <RoundButton
                icon={isFavorite ? "heart" : "heart-outline"}
                color={isFavorite ? colors.danger : colors.text}
                onPress={() => dispatch(toggleFavorite(product._id))}
              />
            </View>
          </View>
        </View>

        <View style={styles.sheet}>
          <View style={styles.tags}>
            <View style={styles.tag}>
              <Ionicons name={iconFor(product.category)} size={14} color={colors.primary} />
              <Text style={styles.tagText}>{product.category}</Text>
            </View>
            <View style={[styles.tag, { backgroundColor: stock.bg }]}>
              <View style={[styles.dot, { backgroundColor: stock.color }]} />
              <Text style={[styles.tagText, { color: stock.color }]}>{stock.label}</Text>
            </View>
          </View>

          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>

          <View style={styles.perks}>
            {[
              ["car-outline", "Delivery in 48 h"],
              ["shield-checkmark-outline", "1 year warranty"],
              ["cube-outline", `${product.stock} available`],
            ].map(([icon, text]) => (
              <View key={text} style={styles.perk}>
                <Ionicons name={icon} size={20} color={colors.primary} />
                <Text style={styles.perkText}>{text}</Text>
              </View>
            ))}
          </View>

          {product.description ? (
            <>
              <Text style={styles.subtitle}>Description</Text>
              <Text style={styles.desc}>{product.description}</Text>
            </>
          ) : null}

          {loggedIn && (
            <View style={styles.admin}>
              <Text style={styles.subtitle}>Manage product</Text>
              {saveError && <Text style={styles.error}>{saveError}</Text>}
              <View style={{ flexDirection: "row", gap: 10 }}>
                <AppButton title="Edit" icon="create-outline" variant="outline" style={{ flex: 1 }}
                  onPress={() => navigation.navigate("ProductForm", { id: product._id })} />
                <AppButton title="Delete" icon="trash-outline" variant="danger" style={{ flex: 1 }} loading={saving} onPress={remove} />
              </View>
            </View>
          )}
        </View>

        {related.length > 0 && (
          <View style={{ marginTop: 8 }}>
            <Text style={[styles.subtitle, { marginHorizontal: 16 }]}>You may also like</Text>
            <FlatList
              horizontal
              data={related}
              keyExtractor={(p) => p._id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12, paddingHorizontal: 16, paddingBottom: 6 }}
              renderItem={({ item }) => (
                <ProductCard product={item} width={160} onPress={() => navigation.push("Details", { id: item._id })} />
              )}
            />
          </View>
        )}
      </ScrollView>

      {/* Bar fixed at the bottom: quantity + add to cart */}
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
        {product.stock > 0 ? (
          <>
            <QuantityStepper value={qty} max={maxQty} onMinus={() => setQty(Math.max(1, qty - 1))} onPlus={() => setQty(Math.min(maxQty, qty + 1))} />
            <AppButton
              title={added ? "Added!" : inCart ? `Add · ${inCart} in cart` : "Add to cart"}
              icon={added ? "checkmark-circle" : "cart-outline"}
              variant={added ? "primary" : "accent"}
              onPress={inCart >= product.stock ? () => navigation.navigate("Tabs", { screen: "Cart" }) : add}
              style={{ flex: 1 }}
            />
          </>
        ) : (
          <AppButton title="Out of stock" disabled style={{ flex: 1 }} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  imageBox: { height: 340, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  image: { width: "100%", height: "100%", resizeMode: "cover" },
  topBar: { position: "absolute", left: 16, right: 16, flexDirection: "row", justifyContent: "space-between" },
  round: {
    width: 42, height: 42, borderRadius: 21, backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center", justifyContent: "center", elevation: 2,
  },
  sheet: {
    backgroundColor: colors.white, marginTop: -24, borderTopLeftRadius: 26, borderTopRightRadius: 26,
    padding: 20, paddingTop: 22, marginBottom: 16,
  },
  tags: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  tag: {
    flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.primarySoft,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  tagText: { color: colors.primary, fontWeight: "700", fontSize: 13 },
  name: { fontSize: 24, fontWeight: "800", color: colors.text, marginTop: 12, lineHeight: 30 },
  price: { fontSize: 26, fontWeight: "800", color: colors.primary, marginTop: 6 },
  perks: { flexDirection: "row", gap: 8, marginTop: 18 },
  perk: { flex: 1, backgroundColor: colors.bg, borderRadius: radius.md, padding: 10, alignItems: "center", gap: 4 },
  perkText: { fontSize: 12, color: colors.text, fontWeight: "600", textAlign: "center" },
  subtitle: { fontSize: 17, fontWeight: "800", color: colors.text, marginTop: 20, marginBottom: 10 },
  desc: { fontSize: 15, lineHeight: 23, color: colors.muted },
  admin: { marginTop: 8, borderTopWidth: 1, borderTopColor: colors.border },
  error: { backgroundColor: colors.dangerSoft, color: colors.danger, padding: 10, borderRadius: 8, marginBottom: 10 },
  bottom: {
    position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: colors.white, paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border,
  },
});
