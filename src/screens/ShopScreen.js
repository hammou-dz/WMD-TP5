import { useEffect, useMemo, useRef, useState } from "react";
import { View, Text, TextInput, FlatList, Pressable, StyleSheet, RefreshControl, ActivityIndicator } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { fetchProducts } from "../store";
import ProductCard from "../components/ProductCard";
import CategoryChips from "../components/CategoryChips";
import EmptyState from "../components/EmptyState";
import { colors, radius } from "../theme";

const SORTS = [
  { key: "default", label: "Popular" },
  { key: "newest", label: "Newest" },
  { key: "price-asc", label: "Price ↑" },
  { key: "price-desc", label: "Price ↓" },
];

// All products: search, filter by category, sort, 2-column grid
export default function ShopScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector((state) => state.products);
  const user = useSelector((state) => state.auth.user);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");
  const searchRef = useRef(null);

  // the Home screen can open this tab with a category, a sort or the search focused
  const params = route.params || {};
  useEffect(() => {
    if (params.category) setCategory(params.category);
    if (params.sort) setSort(params.sort);
    if (params.focusSearch) setTimeout(() => searchRef.current?.focus(), 300);
  }, [params.category, params.sort, params.focusSearch]);

  const categories = useMemo(() => ["All", ...new Set(items.map((p) => p.category))], [items]);

  const visible = useMemo(() => {
    const text = search.trim().toLowerCase();
    let list = items.filter(
      (p) =>
        (category === "All" || p.category === category) &&
        (!text || p.name.toLowerCase().includes(text) || p.description?.toLowerCase().includes(text))
    );
    if (sort === "newest") list = [...list].sort((a, b) => (a._id < b._id ? 1 : -1));
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [items, search, category, sort]);

  if (status === "loading" && items.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.muted, marginTop: 10 }}>Loading products...</Text>
      </View>
    );
  }

  if (status === "failed" && items.length === 0) {
    return (
      <EmptyState icon="cloud-offline-outline" color={colors.danger} title="No connection" text={error}
        action="Try again" onAction={() => dispatch(fetchProducts())} />
    );
  }

  const header = (
    <View style={{ gap: 12, paddingBottom: 12 }}>
      <View style={styles.searchRow}>
        <View style={styles.search}>
          <Ionicons name="search" size={20} color={colors.muted} />
          <TextInput
            ref={searchRef}
            value={search}
            onChangeText={setSearch}
            placeholder="Search a product"
            placeholderTextColor={colors.muted}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {search ? (
            <Pressable onPress={() => setSearch("")} hitSlop={8}>
              <Ionicons name="close-circle" size={20} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
        {user && (
          <Pressable onPress={() => navigation.navigate("ProductForm")} style={styles.addBtn}>
            <Ionicons name="add" size={26} color={colors.white} />
          </Pressable>
        )}
      </View>

      <CategoryChips categories={categories} value={category} onChange={setCategory} />

      <View style={styles.sortRow}>
        <Text style={styles.count}>{visible.length} products</Text>
        <View style={styles.sorts}>
          {SORTS.map((s) => (
            <Pressable key={s.key} onPress={() => setSort(s.key)} style={[styles.sort, sort === s.key && styles.sortActive]}>
              <Text style={[styles.sortText, sort === s.key && { color: colors.primary }]}>{s.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );

  return (
    <FlatList
      style={styles.screen}
      data={visible}
      keyExtractor={(p) => p._id}
      numColumns={2}
      ListHeaderComponent={header}
      columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
      contentContainerStyle={{ gap: 12, paddingTop: 12, paddingBottom: 24 }}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={status === "loading"} onRefresh={() => dispatch(fetchProducts())} />}
      renderItem={({ item }) => (
        <View style={{ flex: 1, maxWidth: "50%" }}>
          <ProductCard product={item} onPress={() => navigation.navigate("Details", { id: item._id })} />
        </View>
      )}
      ListEmptyComponent={
        <EmptyState icon="search-outline" title="No product found" text="Try another word or another category." />
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  searchRow: { flexDirection: "row", gap: 10, paddingHorizontal: 16 },
  search: {
    flex: 1, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.white,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, height: 48,
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.text, height: "100%" },
  addBtn: { width: 48, height: 48, borderRadius: radius.md, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center" },
  sortRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16 },
  count: { color: colors.muted, fontWeight: "600" },
  sorts: { flexDirection: "row", gap: 4 },
  sort: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8 },
  sortActive: { backgroundColor: colors.primarySoft },
  sortText: { color: colors.muted, fontWeight: "700", fontSize: 13 },
});
