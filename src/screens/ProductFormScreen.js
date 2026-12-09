import { useLayoutEffect, useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { createProduct, updateProduct, clearSaveError } from "../store";
import AppButton from "../components/AppButton";
import { colors, common } from "../theme";

const CATEGORIES = ["Network", "Cables", "Power", "Cabinets"];

// Add a product (no id) or edit one (route.params.id)
export default function ProductFormScreen({ route, navigation }) {
  const dispatch = useDispatch();
  const id = route.params?.id;
  const product = useSelector((state) => state.products.items.find((p) => p._id === id));
  const { saving, saveError } = useSelector((state) => state.products);

  const [form, setForm] = useState({
    name: product?.name || "",
    description: product?.description || "",
    price: product ? String(product.price) : "",
    stock: product ? String(product.stock) : "0",
    category: product?.category || CATEGORIES[0],
    imageUrl: product?.imageUrl || "",
  });
  const set = (key) => (value) => setForm({ ...form, [key]: value });

  useLayoutEffect(() => {
    navigation.setOptions({ title: product ? "Edit product" : "Add product" });
    return () => dispatch(clearSaveError());
  }, [navigation, product, dispatch]);

  async function save() {
    const data = { ...form, price: Number(form.price), stock: Number(form.stock) };
    const action = product ? updateProduct({ id: product._id, ...data }) : createProduct(data);
    const result = await dispatch(action);
    if (!result.error) navigation.goBack();
  }

  const categories = [...new Set([...CATEGORIES, form.category])];

  return (
    <ScrollView style={common.screen} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <Text style={common.label}>Name</Text>
      <TextInput style={common.input} value={form.name} onChangeText={set("name")} />

      <Text style={common.label}>Description</Text>
      <TextInput style={[common.input, { height: 90, textAlignVertical: "top" }]} multiline
        value={form.description} onChangeText={set("description")} />

      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={common.label}>Price (DA)</Text>
          <TextInput style={common.input} keyboardType="numeric" value={form.price} onChangeText={set("price")} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={common.label}>Stock</Text>
          <TextInput style={common.input} keyboardType="numeric" value={form.stock} onChangeText={set("stock")} />
        </View>
      </View>

      <Text style={common.label}>Category</Text>
      <View style={styles.chips}>
        {categories.map((c) => (
          <Pressable key={c} onPress={() => set("category")(c)} style={[styles.chip, form.category === c && styles.chipActive]}>
            <Text style={{ color: form.category === c ? "#fff" : colors.text }}>{c}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={common.label}>Image URL</Text>
      <TextInput style={common.input} value={form.imageUrl} onChangeText={set("imageUrl")}
        autoCapitalize="none" placeholder="https://..." />

      {saveError && <Text style={common.error}>{saveError}</Text>}

      <AppButton title="Save" onPress={save} loading={saving} disabled={!form.name || form.price === ""} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  chip: { borderWidth: 1, borderColor: colors.border, backgroundColor: "#fff", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
});
