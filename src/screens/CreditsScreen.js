import { View, Text, ScrollView, Pressable, StyleSheet, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { photoCredits } from "../data/credits";
import { colors, radius } from "../theme";

// About the app + the authors and licenses of the product photos
export default function CreditsScreen() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <View style={styles.card}>
        <View style={styles.logo}>
          <Ionicons name="git-network" size={30} color={colors.white} />
        </View>
        <Text style={styles.title}>General Links</Text>
        <Text style={styles.text}>
          Mobile store for network and power equipment: switches, cables, UPS, cabinets and more.
          Built with React Native (Expo), Redux Toolkit and a Node.js / Express / MongoDB REST API.
        </Text>
        <Text style={styles.author}>Made by HOUACHE Hammou - ENSTA, WAMD TP5</Text>
      </View>

      <Text style={styles.section}>Photo credits</Text>
      <Text style={styles.note}>The product photos come from Wikimedia Commons. Tap a line to open the original photo and its license.</Text>
      {photoCredits.map((c) => (
        <Pressable key={c.url} onPress={() => Linking.openURL(c.url)} style={styles.credit}>
          <View style={{ flex: 1 }}>
            <Text style={styles.product}>{c.product}</Text>
            <Text style={styles.meta}>{c.author} · {c.license}</Text>
          </View>
          <Ionicons name="open-outline" size={18} color={colors.primary} />
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 20, alignItems: "center", gap: 8 },
  logo: { width: 64, height: 64, borderRadius: 20, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "800", color: colors.text },
  text: { textAlign: "center", color: colors.muted, lineHeight: 21 },
  author: { fontWeight: "700", color: colors.primary, marginTop: 4 },
  section: { fontSize: 18, fontWeight: "800", color: colors.text, marginTop: 8 },
  note: { color: colors.muted, lineHeight: 20 },
  credit: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.white, borderRadius: radius.md, padding: 12 },
  product: { fontWeight: "700", color: colors.text },
  meta: { color: colors.muted, fontSize: 12, marginTop: 2 },
});
