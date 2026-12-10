import { useLayoutEffect, useMemo, useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, Image, StyleSheet } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { createProduct, updateProduct, clearSaveError } from "../store";
import AppButton from "../components/AppButton";
import { colors, radius, imageSource, iconFor } from "../theme";

const CATEGORIES = ["Network", "Wireless", "Cables", "Power", "Cabinets", "Security", "Accessories"];

function Label({ children }) {
  return <Text style={styles.label}>{children}</Text>;
}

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
    navigation.setOptions({ title: product ? "Edit product" : "New product" });
    return () => dispatch(clearSaveError());
  }, [navigation, product, dispatch]);

  // simple checks before sending to the API (the API checks again)
  const problems = useMemo(() => {
    const list = [];
    if (!form.name.trim()) list.push("name");
    if (form.price === "" || isNaN(Number(form.price)) || Number(form.price) < 0) list.push("price");
    if (form.stock === "" || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) list.push("stock");
    return list;
  }, [form]);

  async function save() {
    const data = { ...form, name: form.name.trim(), price: Number(form.price), stock: Number(form.stock) };
    const action = product ? updateProduct({ id: product._id, ...data }) : createProduct(data);
    const result = await dispatch(action);
    if (!result.error) navigation.goBack();
  }

  const categories = [...new Set([...CATEGORIES, form.category])];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 16, gap: 14 }} keyboardShouldPersistTaps="handled">
      {/* Image preview */}
      <View style={styles.preview}>
        {/^https?:\/\//.test(form.imageUrl) ? (
          <Image source={imageSource(form.imageUrl)} style={styles.previewImg} />
        ) : (
          <View style={{ alignItems: "center", gap: 6 }}>
            <Ionicons name={iconFor(form.category)} size={46} color={colors.primary} />
            <Text style={{ color: colors.muted }}>Paste an image link below</Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Label>Product name</Label>
        <TextInput style={styles.input} value={form.name} onChangeText={set("name")} placeholder="Ex: Switch 8 ports Gigabit" placeholderTextColor={colors.muted} />

        <Label>Description</Label>
        <TextInput
          style={[styles.input, { height: 100, textAlignVertical: "top", paddingTop: 12 }]} multiline
          value={form.description} onChangeText={set("description")} placeholder="Main features of the product" placeholderTextColor={colors.muted}
        />

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Label>Price (DA)</Label>
            <TextInput style={[styles.input, problems.includes("price") && form.price !== "" && styles.bad]}
              keyboardType="numeric" value={form.price} onChangeText={set("price")} placeholder="0" placeholderTextColor={colors.muted} />
          </View>
          <View style={{ flex: 1 }}>
            <Label>Stock</Label>
            <TextInput style={[styles.input, problems.includes("stock") && styles.bad]}
              keyboardType="numeric" value={form.stock} onChangeText={set("stock")} />
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Label>Category</Label>
        <View style={styles.chips}>
          {categories.map((c) => {
            const active = form.category === c;
            return (
              <Pressable key={c} onPress={() => set("category")(c)} style={[styles.chip, active && styles.chipActive]}>
                <Ionicons name={iconFor(c)} size={15} color={active ? colors.white : colors.primary} />
                <Text style={{ color: active ? colors.white : colors.text, fontWeight: "600" }}>{c}</Text>
              </Pressable>
            );
          })}
        </View>

        <Label>Image link</Label>
        <TextInput style={styles.input} value={form.imageUrl} onChangeText={set("imageUrl")}
          autoCapitalize="none" autoCorrect={false} placeholder="https://..." placeholderTextColor={colors.muted} />
      </View>

      {saveError && <Text style={styles.error}>{saveError}</Text>}

      <AppButton
        title={product ? "Save changes" : "Add product"}
        icon={product ? "save-outline" : "add-circle-outline"}
        onPress={save}
        loading={saving}
        disabled={problems.length > 0}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  preview: {
    height: 190, borderRadius: radius.lg, backgroundColor: colors.primarySoft, overflow: "hidden",
    alignItems: "center", justifyContent: "center",
  },
  previewImg: { width: "100%", height: "100%" },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16 },
  label: { fontWeight: "700", color: colors.text, marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: colors.bg, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 16, color: colors.text, borderWidth: 1, borderColor: colors.bg,
  },
  bad: { borderColor: colors.danger },
  row: { flexDirection: "row", gap: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.white, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  error: { backgroundColor: colors.dangerSoft, color: colors.danger, padding: 12, borderRadius: radius.sm },
});
