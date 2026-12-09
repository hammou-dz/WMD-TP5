import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { login, register, clearAuthError } from "../store";
import AppButton from "../components/AppButton";
import { colors, common } from "../theme";

// Login and registration on the same screen
export default function LoginScreen({ navigation }) {
  const dispatch = useDispatch();
  const { status, error } = useSelector((state) => state.auth);
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function submit() {
    const action = mode === "login" ? login({ email, password }) : register({ name, email, password });
    const result = await dispatch(action);
    if (!result.error) navigation.goBack(); // logged in: back to the products
  }

  function switchMode() {
    setMode(mode === "login" ? "register" : "login");
    dispatch(clearAuthError());
  }

  return (
    <ScrollView style={common.screen} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>{mode === "login" ? "Log in" : "Create an account"}</Text>

      {mode === "register" && (
        <>
          <Text style={common.label}>Name</Text>
          <TextInput style={common.input} value={name} onChangeText={setName} placeholder="Your name" />
        </>
      )}

      <Text style={common.label}>Email</Text>
      <TextInput
        style={common.input} value={email} onChangeText={setEmail} placeholder="email@example.com"
        keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
      />

      <Text style={common.label}>Password</Text>
      <TextInput
        style={common.input} value={password} onChangeText={setPassword} placeholder="At least 6 characters"
        secureTextEntry
      />

      {error && <Text style={common.error}>{error}</Text>}

      <AppButton
        title={mode === "login" ? "Log in" : "Register"}
        onPress={submit}
        loading={status === "loading"}
        disabled={!email || !password || (mode === "register" && !name)}
      />

      <Pressable onPress={switchMode} style={{ marginTop: 16 }}>
        <Text style={styles.link}>
          {mode === "login" ? "No account? Register" : "Already registered? Log in"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 24, fontWeight: "700", color: colors.text, marginBottom: 20 },
  link: { color: colors.primary, textAlign: "center", fontWeight: "600" },
});
