// @ts-nocheck
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors, GROUP_NAME, radius } from "./theme";

function Glow({ color, size, style }) {
  return (
    <View
      pointerEvents="none"
      style={[{ position: "absolute", width: size, height: size }, style]}
    >
      {[1, 0.75, 0.5, 0.28].map((scale) => (
        <View
          key={scale}
          style={{
            position: "absolute",
            width: size * scale,
            height: size * scale,
            borderRadius: size,
            backgroundColor: color,
            opacity: 0.05,
            top: (size - size * scale) / 2,
            left: (size - size * scale) / 2,
          }}
        />
      ))}
    </View>
  );
}

export function Screen({ children }) {
  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <Glow color={colors.accent} size={360} style={{ top: -140, right: -120 }} />
      <Glow color={colors.violet} size={380} style={{ bottom: -160, left: -140 }} />
      <SafeAreaView style={styles.safe}>{children}</SafeAreaView>
    </View>
  );
}

export function Field({ icon, secure, ...props }) {
  const [hidden, setHidden] = useState(!!secure);
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.field, focused && styles.fieldFocused]}>
      <Ionicons name={icon} size={20} color={focused ? colors.accent : colors.faint} />
      <TextInput
        style={styles.fieldInput}
        placeholderTextColor={colors.faint}
        selectionColor={colors.accent}
        keyboardAppearance="dark"
        secureTextEntry={hidden}
        {...props}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {secure && (
        <TouchableOpacity onPress={() => setHidden(!hidden)} hitSlop={10}>
          <Ionicons
            name={hidden ? "eye-outline" : "eye-off-outline"}
            size={20}
            color={colors.faint}
          />
        </TouchableOpacity>
      )}
    </View>
  );
}
export function Credit() {
  return (
    <View style={styles.credit}>
      <Ionicons name="diamond" size={12} color={colors.accent} />
      <Text style={styles.creditText}>Built by </Text>
      <Text style={styles.creditName}>{GROUP_NAME}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: "hidden" },
  safe: { flex: 1 },
  field: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  fieldFocused: { borderColor: colors.accent, backgroundColor: colors.surfaceHigh },
  fieldInput: {
    flex: 1,
    paddingVertical: 15,
    paddingHorizontal: 10,
    fontSize: 15,
    color: colors.text,
  },
    credit: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 6,
    marginTop: 28,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  creditText: { fontSize: 12, color: colors.muted },
  creditName: { fontSize: 12, fontWeight: "800", color: colors.accent, marginLeft: -6 },
});