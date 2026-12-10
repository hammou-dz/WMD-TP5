import { View, FlatList, StyleSheet } from "react-native";
import { useSelector } from "react-redux";
import ProductCard from "../components/ProductCard";
import EmptyState from "../components/EmptyState";
import { colors } from "../theme";

// Products saved with the heart button (saved on the phone)
export default function FavoritesScreen({ navigation }) {
  const favorites = useSelector((state) => state.favorites);
  const items = useSelector((state) => state.products.items);
  const list = items.filter((p) => favorites.includes(p._id));

  if (list.length === 0) {
    return (
      <EmptyState
        icon="heart-outline"
        color={colors.danger}
        title="No favorites yet"
        text="Tap the heart on a product to keep it here for later."
        action="Find products"
        onAction={() => navigation.navigate("Shop")}
      />
    );
  }

  return (
    <FlatList
      style={styles.screen}
      data={list}
      keyExtractor={(p) => p._id}
      numColumns={2}
      columnWrapperStyle={{ gap: 12 }}
      contentContainerStyle={{ gap: 12, padding: 16 }}
      renderItem={({ item }) => (
        <View style={{ flex: 1, maxWidth: "50%" }}>
          <ProductCard product={item} onPress={() => navigation.navigate("Details", { id: item._id })} />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
});
