import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../store";

// Buttons shown at the top right of the Products screen: Cart (n) and Login / Logout
export default function HeaderButtons({ navigation }) {
  const dispatch = useDispatch();
  const count = useSelector((state) => state.cart.reduce((sum, item) => sum + item.qty, 0));
  const loggedIn = useSelector((state) => Boolean(state.auth.token));

  return (
    <View style={styles.row}>
      <Pressable onPress={() => navigation.navigate("Cart")} style={styles.btn}>
        <Text style={styles.text}>Cart ({count})</Text>
      </Pressable>
      <Pressable
        onPress={() => (loggedIn ? dispatch(logout()) : navigation.navigate("Login"))}
        style={styles.btn}
      >
        <Text style={styles.text}>{loggedIn ? "Logout" : "Login"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 6 },
  btn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.18)" },
  text: { color: "#fff", fontWeight: "700" },
});
