import { useMemo } from "react";
import {
  View, Text, ScrollView, Pressable, StyleSheet, RefreshControl, ActivityIndicator, FlatList,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fetchProducts } from "../store";
import ProductCard from "../components/ProductCard";
import EmptyState from "../components/EmptyState";
import { colors, radius, shadow, iconFor } from "../theme";

const SERVICES = [
  { icon: "car-outline", title: "Delivery", text: "All 58 wilayas" },
  { icon: "shield-checkmark-outline", title: "Warranty", text: "1 year" },
  { icon: "headset-outline", title: "Support", text: "Install help" },
];

// Section title with a "See all" link
function Section({ title, onSeeAll, children }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {onSeeAll && (
          <Pressable onPress={onSeeAll} hitSlop={8}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        )}
      </View>
      {children}
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const { items, status, error } = useSelector((state) => state.products);
  const user = useSelector((state) => state.auth.user);

  const categories = useMemo(() => {
    const count = {};
    items.forEach((p) => (count[p.category] = (count[p.category] || 0) + 1));
    return Object.entries(count).sort((a, b) => b[1] - a[1]);
  }, [items]);

  // newest products first (MongoDB ids start with the creation time)
  const newest = useMemo(() => [...items].sort((a, b) => (a._id < b._id ? 1 : -1)).slice(0, 6), [items]);
  // "best deals": the cheapest products that are in stock
  const deals = useMemo(() => items.filter((p) => p.stock > 0).sort((a, b) => a.price - b.price).slice(0, 6), [items]);

  const openShop = (params) => navigation.navigate("Shop", params);
  const openProduct = (product) => navigation.navigate("Details", { id: product._id });

  const firstName = user?.email?.split("@")[0];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: 24 }}
      refreshControl={
        <RefreshControl refreshing={status === "loading" && items.length > 0} onRefresh={() => dispatch(fetchProducts())} />
      }
    >
      {/* Header with gradient, greeting and search bar */}
      <LinearGradient colors={[colors.primaryDark, colors.primary]} style={[styles.hero, { paddingTop: insets.top + 16 }]}>
        <View style={styles.heroTop}>
          <View style={styles.logo}>
            <Ionicons name="git-network" size={22} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.hello}>{firstName ? `Hello, ${firstName}` : "Welcome to"}</Text>
            <Text style={styles.brand}>General Links</Text>
          </View>
          <Pressable onPress={() => navigation.navigate("Cart")} style={styles.iconBtn} hitSlop={6}>
            <Ionicons name="cart-outline" size={22} color={colors.white} />
          </Pressable>
        </View>

        <Pressable onPress={() => openShop({ focusSearch: Date.now() })} style={styles.search}>
          <Ionicons name="search" size={20} color={colors.muted} />
          <Text style={styles.searchText}>Search switches, cables, UPS...</Text>
        </Pressable>
      </LinearGradient>

      {/* Promo banner */}
      <Pressable onPress={() => openShop({ category: "Wireless" })} style={styles.bannerWrap}>
        <LinearGradient colors={[colors.accent, "#e8590c"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.banner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTag}>NEW</Text>
            <Text style={styles.bannerTitle}>Wi-Fi 6 is here</Text>
            <Text style={styles.bannerText}>Faster routers and access points for your home and office.</Text>
            <View style={styles.bannerBtn}>
              <Text style={styles.bannerBtnText}>Shop now</Text>
              <Ionicons name="arrow-forward" size={16} color={colors.accent} />
            </View>
          </View>
          <Ionicons name="wifi" size={86} color="rgba(255,255,255,0.35)" />
        </LinearGradient>
      </Pressable>

      {/* Services */}
      <View style={styles.services}>
        {SERVICES.map((s) => (
          <View key={s.title} style={styles.service}>
            <Ionicons name={s.icon} size={22} color={colors.primary} />
            <Text style={styles.serviceTitle}>{s.title}</Text>
            <Text style={styles.serviceText}>{s.text}</Text>
          </View>
        ))}
      </View>

      {status === "loading" && items.length === 0 && <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />}

      {status === "failed" && items.length === 0 && (
        <EmptyState
          icon="cloud-offline-outline"
          color={colors.danger}
          title="No connection"
          text={error}
          action="Try again"
          onAction={() => dispatch(fetchProducts())}
        />
      )}

      {categories.length > 0 && (
        <Section title="Categories" onSeeAll={() => openShop({ category: "All" })}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catGrid}>
            {categories.map(([name, count]) => (
              <Pressable key={name} onPress={() => openShop({ category: name })} style={styles.cat}>
                <View style={styles.catIcon}>
                  <Ionicons name={iconFor(name)} size={24} color={colors.primary} />
                </View>
                <Text style={styles.catName} numberOfLines={1}>{name}</Text>
                <Text style={styles.catCount}>{count} items</Text>
              </Pressable>
            ))}
          </ScrollView>
        </Section>
      )}

      {newest.length > 0 && (
        <Section title="New arrivals" onSeeAll={() => openShop({ sort: "newest" })}>
          <FlatList
            horizontal
            data={newest}
            keyExtractor={(p) => p._id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 12, paddingHorizontal: 16, paddingBottom: 6 }}
            renderItem={({ item }) => <ProductCard product={item} width={170} onPress={() => openProduct(item)} />}
          />
        </Section>
      )}

      {deals.length > 0 && (
        <Section title="Best prices" onSeeAll={() => openShop({ sort: "price-asc" })}>
          <FlatList
            horizontal
            data={deals}
            keyExtractor={(p) => p._id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 12, paddingHorizontal: 16, paddingBottom: 6 }}
            renderItem={({ item }) => <ProductCard product={item} width={170} onPress={() => openProduct(item)} />}
          />
        </Section>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  hero: { paddingHorizontal: 16, paddingBottom: 46, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  heroTop: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 18 },
  logo: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  hello: { color: "rgba(255,255,255,0.75)", fontSize: 13 },
  brand: { color: colors.white, fontSize: 22, fontWeight: "800" },
  iconBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  search: {
    flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.white,
    borderRadius: radius.md, paddingHorizontal: 14, height: 50,
  },
  searchText: { color: colors.muted, fontSize: 15 },
  bannerWrap: { marginHorizontal: 16, marginTop: -28, borderRadius: radius.lg, ...shadow },
  banner: { flexDirection: "row", alignItems: "center", borderRadius: radius.lg, padding: 18, overflow: "hidden" },
  bannerTag: {
    alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.25)", color: colors.white, fontWeight: "800",
    fontSize: 11, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, overflow: "hidden",
  },
  bannerTitle: { color: colors.white, fontSize: 22, fontWeight: "800", marginTop: 8 },
  bannerText: { color: "rgba(255,255,255,0.92)", marginTop: 4, lineHeight: 19 },
  bannerBtn: {
    flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", backgroundColor: colors.white,
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginTop: 12,
  },
  bannerBtnText: { color: colors.accent, fontWeight: "800" },
  services: { flexDirection: "row", gap: 10, marginHorizontal: 16, marginTop: 16 },
  service: { flex: 1, backgroundColor: colors.white, borderRadius: radius.md, padding: 12, alignItems: "center", gap: 2 },
  serviceTitle: { fontWeight: "700", color: colors.text, marginTop: 4 },
  serviceText: { fontSize: 12, color: colors.muted },
  section: { marginTop: 24 },
  sectionHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, marginBottom: 12 },
  sectionTitle: { fontSize: 19, fontWeight: "800", color: colors.text },
  seeAll: { color: colors.primary, fontWeight: "700" },
  catGrid: { paddingHorizontal: 16, gap: 10, paddingBottom: 4 },
  cat: { width: 104, backgroundColor: colors.white, borderRadius: radius.md, padding: 12, alignItems: "center" },
  catIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  catName: { fontWeight: "700", color: colors.text },
  catCount: { fontSize: 12, color: colors.muted, marginTop: 2 },
});
