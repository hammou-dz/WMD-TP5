import { useEffect, useLayoutEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, Pressable, StyleSheet, RefreshControl } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../store";
import ProductItem from "../components/ProductItem";
import HeaderButtons from "../components/HeaderButtons";
import AppButton from "../components/AppButton";
import { colors, common } from "../theme";

export default function ProductsScreen({ navigation }) {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector((state) => state.products);
  const loggedIn = useSelector((state) => Boolean(state.auth.token));
  const [category, setCategory] = useState("All");

  // GET /api/products when the screen opens
  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  useLayoutEffect(() => {
    navigation.setOptions({ headerRight: () => <HeaderButtons navigation={navigation} /> });
  }, [navigation]);

  const categories = ["All", ...new Set(items.map((p) => p.category))];
  const shown = items.filter((p) => category === "All" || p.category === category);

  if (status === "loading" && items.length === 0) {
    return (
      <View style={common.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.muted}>Loading products...</Text>
      </View>
    );
  }

  if (status === "failed" && items.length === 0) {
    return (
      <View style={common.center}>
        <Text style={common.error}>Could not load the products: {error}</Text>
        <AppButton title="Try again" onPress={() => dispatch(fetchProducts())} />
      </View>
    );
  }

  return (
    <View style={common.screen}>
      <View style={styles.chips}>
        {categories.map((c) => (
          <Pressable key={c} onPress={() => setCategory(c)} style={[styles.chip, c === category && styles.chipActive]}>
            <Text style={[styles.chipText, c === category && styles.chipTextActive]}>{c}</Text>
          </Pressable>
        ))}
      </View>

      {status === "failed" && <Text style={[common.error, { marginHorizontal: 12 }]}>{error}</Text>}

      <FlatList
        data={shown}
        keyExtractor={(p) => p._id}
        renderItem={({ item }) => (
          <ProductItem product={item} onPress={() => navigation.navigate("Details", { id: item._id })} />
        )}
        contentContainerStyle={{ paddingBottom: 90 }}
        ListEmptyComponent={<Text style={[styles.muted, { textAlign: "center", marginTop: 40 }]}>No products.</Text>}
        refreshControl={
          <RefreshControl refreshing={status === "loading"} onRefresh={() => dispatch(fetchProducts())} />
        }
      />

      {loggedIn && (
        <AppButton title="+ Add product" onPress={() => navigation.navigate("ProductForm")} style={styles.fab} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  muted: { color: colors.muted, marginTop: 10 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 12 },
  chip: { borderWidth: 1, borderColor: colors.border, backgroundColor: "#fff", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text },
  chipTextActive: { color: "#fff", fontWeight: "700" },
  fab: { position: "absolute", right: 16, bottom: 20, borderRadius: 24, elevation: 4 },
});
