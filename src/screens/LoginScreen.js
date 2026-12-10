import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { login, register, clearAuthError } from "../store";
import AppButton from "../components/AppButton";
import { colors, radius } from "../theme";

// Text field with an icon on the left
function Field({ icon, right, ...props }) {
  return (
    <View style={styles.field}>
      <Ionicons name={icon} size={20} color={colors.muted} />
      <TextInput style={styles.input} placeholderTextColor={colors.muted} {...props} />
      {right}
    </View>
  );
}

// Login and registration on the same screen
export default function LoginScreen({ navigation }) {
  const dispatch = useDispatch();
  const { status, error } = useSelector((state) => state.auth);
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function submit() {
    const action = mode === "login" ? login({ email, password }) : register({ name, email, password });
    const result = await dispatch(action);
    if (!result.error) navigation.goBack();
  }

  function switchMode(next) {
    setMode(next);
    dispatch(clearAuthError());
  }

  const isLogin = mode === "login";

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logo}>
          <Ionicons name="git-network" size={34} color={colors.white} />
        </View>
        <Text style={styles.title}>{isLogin ? "Welcome back" : "Create your account"}</Text>
        <Text style={styles.subtitle}>
          {isLogin ? "Log in to manage the store products." : "It only takes a minute."}
        </Text>

        <View style={styles.tabs}>
          {[["login", "Log in"], ["register", "Register"]].map(([key, label]) => (
            <Pressable key={key} onPress={() => switchMode(key)} style={[styles.tab, mode === key && styles.tabActive]}>
              <Text style={[styles.tabText, mode === key && { color: colors.primary }]}>{label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={{ gap: 12 }}>
          {!isLogin && <Field icon="person-outline" value={name} onChangeText={setName} placeholder="Full name" />}
          <Field
            icon="mail-outline" value={email} onChangeText={setEmail} placeholder="E-mail"
            keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
          />
          <Field
            icon="lock-closed-outline" value={password} onChangeText={setPassword}
            placeholder="Password (6 characters min.)" secureTextEntry={!showPassword} autoCapitalize="none"
            right={
              <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={8}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={colors.muted} />
              </Pressable>
            }
          />
        </View>

        {error && (
          <View style={styles.error}>
            <Ionicons name="alert-circle" size={18} color={colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <AppButton
          title={isLogin ? "Log in" : "Create account"}
          onPress={submit}
          loading={status === "loading"}
          disabled={!email || !password || (!isLogin && !name)}
          style={{ marginTop: 20 }}
        />

        <Pressable onPress={() => switchMode(isLogin ? "register" : "login")} style={{ marginTop: 18 }}>
          <Text style={styles.link}>
            {isLogin ? "New here? " : "Already have an account? "}
            <Text style={{ color: colors.primary, fontWeight: "800" }}>{isLogin ? "Create an account" : "Log in"}</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  container: { padding: 24, paddingTop: 8 },
  logo: {
    width: 70, height: 70, borderRadius: 22, backgroundColor: colors.primary, alignSelf: "center",
    alignItems: "center", justifyContent: "center", marginBottom: 18,
  },
  title: { fontSize: 26, fontWeight: "800", color: colors.text, textAlign: "center" },
  subtitle: { color: colors.muted, textAlign: "center", marginTop: 6, marginBottom: 22 },
  tabs: { flexDirection: "row", backgroundColor: colors.bg, borderRadius: radius.md, padding: 4, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center" },
  tabActive: { backgroundColor: colors.white, elevation: 2 },
  tabText: { fontWeight: "700", color: colors.muted },
  field: {
    flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.bg,
    borderRadius: radius.md, paddingHorizontal: 14, height: 54,
  },
  input: { flex: 1, fontSize: 16, color: colors.text, height: "100%" },
  error: {
    flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.dangerSoft,
    borderRadius: radius.sm, padding: 12, marginTop: 14,
  },
  errorText: { color: colors.danger, flex: 1 },
  link: { textAlign: "center", color: colors.muted },
});
