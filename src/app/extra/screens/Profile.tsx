// @ts-nocheck
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { colors, radius } from "../../../theme";
import { Credit, Screen } from "../../../ui";

const SIGNIN_ROUTE = "/auth/SignInPage";

export default function Profile() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useFocusEffect(
    useCallback(() => {
      async function load() {
        const raw = await AsyncStorage.getItem("currentUser");
        if (!raw) {
          router.replace(SIGNIN_ROUTE);
          return;
        }
        setUser(JSON.parse(raw));
      }
      load();
    }, [router]),
  );

  async function onLogout() {
    await AsyncStorage.removeItem("currentUser");
    router.replace(SIGNIN_ROUTE);
  }

  if (!user) return null;

  const details = [
    { icon: "person", label: "Full name", value: user.fullName, tint: colors.accent, soft: colors.accentSoft },
    { icon: "card", label: "Matric number", value: user.matric, tint: colors.violet, soft: colors.violetSoft },
    { icon: "business", label: "Department", value: user.department, tint: colors.amber, soft: colors.amberSoft },
    { icon: "layers", label: "Level", value: `${user.level} Level`, tint: colors.success, soft: colors.successSoft },
  ];

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.top}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.fullName.trim().charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.name}>{user.fullName}</Text>
          <Text style={styles.sub}>{user.matric}</Text>
        </View>

        <View style={styles.card}>
          {details.map((item, i) => (
            <View key={item.label} style={[styles.row, i > 0 && styles.rowBorder]}>
              <View style={[styles.rowIcon, { backgroundColor: item.soft }]}>
                <Ionicons name={item.icon} size={18} color={item.tint} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.label}>{item.label}</Text>
                <Text style={styles.value}>{item.value}</Text>
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.logout} onPress={onLogout} activeOpacity={0.85}>
          <Ionicons name="log-out-outline" size={20} color={colors.danger} />
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
        <Credit />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },

  top: { alignItems: "center", marginVertical: 24 },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: colors.accentSoft,
    borderWidth: 2,
    borderColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  avatarText: { color: colors.accent, fontSize: 38, fontWeight: "800" },
  name: { fontSize: 24, fontWeight: "800", color: colors.text, letterSpacing: -0.4 },
  sub: { fontSize: 14, color: colors.muted, marginTop: 3 },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 14 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  rowText: { flex: 1 },
  label: { fontSize: 12, color: colors.muted },
  value: { fontSize: 15, fontWeight: "700", color: colors.text, marginTop: 1 },

  logout: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.danger,
    paddingVertical: 15,
    borderRadius: radius.md,
  },
  logoutText: { color: colors.danger, fontSize: 16, fontWeight: "800" },
});