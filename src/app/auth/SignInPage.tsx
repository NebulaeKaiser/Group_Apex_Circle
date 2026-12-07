// @ts-nocheck
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { colors, radius } from "../../theme";
import { Credit, Field, Screen } from "../../ui";
import user from "./user.json";

const HOME_ROUTE = "/extra/screens/Home";
const SIGNUP_ROUTE = "/auth/SignUpPage";

export default function SignInPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSignIn() {
    if (!username.trim() || !password) {
      setError("Enter your username and password.");
      return;
    }

    const typedUsername = username.trim().toLowerCase();

    try {
      const raw = await AsyncStorage.getItem("account");
      const account = raw ? JSON.parse(raw) : null;

      let profile = null;

      if (
        account &&
        account.matric.toLowerCase() === typedUsername &&
        account.password === password
      ) {
        profile = {
          fullName: account.fullName,
          matric: account.matric,
          department: account.department,
          level: account.level,
        };
      } else if (typedUsername === user.username.toLowerCase() && password === user.password) {
        profile = {
          fullName: user.fullName,
          matric: user.username,
          department: user.department,
          level: user.level,
        };
      }

      if (!profile) {
        setError("Wrong username or password.");
        return;
      }

      await AsyncStorage.setItem("currentUser", JSON.stringify(profile));
      setError("");
      router.replace(HOME_ROUTE);
    } catch {
      setError("Something went wrong. Please try again.");
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logo}>
            <Ionicons name="school" size={34} color={colors.accent} />
          </View>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in with your matric number.</Text>

          <Field
            icon="person-outline"
            value={username}
            onChangeText={(text) => {
              setUsername(text);
              setError("");
            }}
            placeholder="Matric number, e.g 24/1894"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
          />
          <Field
            icon="lock-closed-outline"
            secure
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setError("");
            }}
            placeholder="Password"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={onSignIn}
          />

          {error !== "" && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity style={styles.button} onPress={onSignIn} activeOpacity={0.85}>
            <Text style={styles.buttonText}>Sign in</Text>
            <Ionicons name="arrow-forward" size={18} color={colors.onAccent} />
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>New here? </Text>
            <TouchableOpacity onPress={() => router.navigate(SIGNUP_ROUTE)}>
              <Text style={styles.footerLink}>Create account</Text>
            </TouchableOpacity>
          </View>
          <Credit />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 28,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.sm,
    padding: 12,
    marginBottom: 12,
  },
  errorText: { color: colors.danger, fontSize: 13, flex: 1 },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.accent,
    paddingVertical: 15,
    borderRadius: radius.md,
    marginTop: 4,
  },
  buttonText: { color: colors.onAccent, fontSize: 16, fontWeight: "800" },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 24 },
  footerText: { color: colors.muted, fontSize: 14 },
  footerLink: { color: colors.accent, fontSize: 14, fontWeight: "700" },
});