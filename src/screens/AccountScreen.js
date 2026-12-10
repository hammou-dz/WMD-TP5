import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { logout } from "../store";
import AppButton from "../components/AppButton";
import confirm from "../confirm";
import { colors, radius, shadow } from "../theme";

// One row of the menu
function Row({ icon, label, value, onPress, color = colors.text }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.bg }]}>
      <View style={[styles.rowIcon, { backgroundColor: color + "15" }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={[styles.rowLabel, { color }]}>{label}</Text>
      {value != null && <Text style={styles.rowValue}>{value}</Text>}
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

export default function AccountScreen({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const productCount = useSelector((state) => state.products.items.length);
  const favCount = useSelector((state) => state.favorites.length);
  const cartCount = useSelector((state) => state.cart.reduce((sum, item) => sum + item.qty, 0));

  async function signOut() {
    if (await confirm("Log out", "Do you want to log out?", "Log out")) dispatch(logout());
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 16, gap: 16 }}>
      {/* Profile card */}
      <View style={styles.profile}>
        <View style={styles.avatar}>
          {user ? (
            <Text style={styles.avatarText}>{user.email[0].toUpperCase()}</Text>
          ) : (
            <Ionicons name="person" size={32} color={colors.primary} />
          )}
        </View>
        {user ? (
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user.email.split("@")[0]}</Text>
            <Text style={styles.email}>{user.email}</Text>
            <View style={styles.badge}>
              <Ionicons name="shield-checkmark" size={13} color={colors.success} />
              <Text style={styles.badgeText}>Store manager</Text>
            </View>
          </View>
        ) : (
          <View style={{ flex: 1, gap: 10 }}>
            <Text style={styles.name}>Welcome!</Text>
            <Text style={styles.email}>Log in to add, edit and delete products.</Text>
            <AppButton title="Log in / Register" icon="log-in-outline" small onPress={() => navigation.navigate("Login")} />
          </View>
        )}
      </View>

      {/* Small statistics */}
      <View style={styles.stats}>
        {[
          ["cube-outline", productCount, "Products", () => navigation.navigate("Shop")],
          ["heart-outline", favCount, "Favorites", () => navigation.navigate("Favorites")],
          ["cart-outline", cartCount, "In cart", () => navigation.navigate("Cart")],
        ].map(([icon, value, label, onPress]) => (
          <Pressable key={label} onPress={onPress} style={styles.stat}>
            <Ionicons name={icon} size={20} color={colors.primary} />
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {user && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Store management</Text>
          <Row icon="add-circle-outline" label="Add a product" color={colors.primary} onPress={() => navigation.navigate("ProductForm")} />
          <Row icon="list-outline" label="Manage products" value={productCount} onPress={() => navigation.navigate("Shop")} />
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>App</Text>
        <Row icon="information-circle-outline" label="About & photo credits" onPress={() => navigation.navigate("Credits")} />
        {user && <Row icon="log-out-outline" label="Log out" color={colors.danger} onPress={signOut} />}
      </View>

      <Text style={styles.version}>General Links · version 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  profile: { flexDirection: "row", gap: 16, alignItems: "center", backgroundColor: colors.white, borderRadius: radius.lg, padding: 18, ...shadow },
  avatar: { width: 68, height: 68, borderRadius: 34, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 28, fontWeight: "800", color: colors.primary },
  name: { fontSize: 20, fontWeight: "800", color: colors.text },
  email: { color: colors.muted, marginTop: 2 },
  badge: {
    flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", marginTop: 8,
    backgroundColor: colors.successSoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10,
  },
  badgeText: { color: colors.success, fontWeight: "700", fontSize: 12 },
  stats: { flexDirection: "row", gap: 10 },
  stat: { flex: 1, backgroundColor: colors.white, borderRadius: radius.md, padding: 14, alignItems: "center", gap: 2 },
  statValue: { fontSize: 22, fontWeight: "800", color: colors.text, marginTop: 4 },
  statLabel: { color: colors.muted, fontSize: 12, fontWeight: "600" },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, paddingVertical: 8, overflow: "hidden" },
  cardTitle: { fontSize: 13, fontWeight: "800", color: colors.muted, textTransform: "uppercase", paddingHorizontal: 16, paddingVertical: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  rowIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: "600" },
  rowValue: { color: colors.muted, fontWeight: "600" },
  version: { textAlign: "center", color: colors.muted, fontSize: 12, marginBottom: 8 },
});
