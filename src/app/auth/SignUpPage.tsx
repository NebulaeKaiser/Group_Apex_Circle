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

const HOME_ROUTE = "/extra/screens/Home";
const SIGNIN_ROUTE = "/auth/SignInPage";

export default function SignUpPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [matric, setMatric] = useState("");
  const [department, setDepartment] = useState("");
  const [level, setLevel] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  function change(setter) {
    return (text) => {
      setter(text);
      setError("");
    };
  }

  async function onSignUp() {
    if (
      !fullName.trim() ||
      !matric.trim() ||
      !department.trim() ||
      !level.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const profile = {
        fullName: fullName.trim(),
        matric: matric.trim(),
        department: department.trim(),
        level: level.trim(),
      };

      await AsyncStorage.setItem("account", JSON.stringify({ ...profile, password }));
      await AsyncStorage.setItem("currentUser", JSON.stringify(profile));

      setError("");
      router.replace(HOME_ROUTE);
    } catch {
      setError("Could not save your account. Try again.");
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
            <Ionicons name="rocket" size={32} color={colors.violet} />
          </View>
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Tell us a bit about you to get started.</Text>

          <Field
            icon="person-outline"
            value={fullName}
            onChangeText={change(setFullName)}
            placeholder="Full name"
            autoCapitalize="words"
            returnKeyType="next"
          />
          <Field
            icon="card-outline"
            value={matric}
            onChangeText={change(setMatric)}
            placeholder="Matric number, e.g 24/1894"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
          />
          <Field
            icon="business-outline"
            value={department}
            onChangeText={change(setDepartment)}
            placeholder="Department"
            autoCapitalize="words"
            returnKeyType="next"
          />
          <Field
            icon="layers-outline"
            value={level}
            onChangeText={change(setLevel)}
            placeholder="Level, e.g 200"
            keyboardType="numeric"
            returnKeyType="next"
          />
          <Field
            icon="lock-closed-outline"
            secure
            value={password}
            onChangeText={change(setPassword)}
            placeholder="Password"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
          />
          <Field
            icon="shield-checkmark-outline"
            secure
            value={confirmPassword}
            onChangeText={change(setConfirmPassword)}
            placeholder="Confirm password"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={onSignUp}
          />

          {error !== "" && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity style={styles.button} onPress={onSignUp} activeOpacity={0.85}>
            <Text style={styles.buttonText}>Sign up</Text>
            <Ionicons name="arrow-forward" size={18} color={colors.onAccent} />
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.navigate(SIGNIN_ROUTE)}>
              <Text style={styles.footerLink}>Sign in</Text>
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
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: colors.violetSoft,
    borderWidth: 1,
    borderColor: colors.violet,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 18,
  },
  title: {
    fontSize: 28,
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
    marginBottom: 24,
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