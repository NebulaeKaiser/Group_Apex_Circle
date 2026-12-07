// @ts-nocheck
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { cardBase, colors, radius } from "../../../theme";
import { Screen } from "../../../ui";

const DECKS_ROUTE = "/extra/screens/Decks";

export default function Progress() {
  const router = useRouter();
  const [scores, setScores] = useState([]);

  useFocusEffect(
    useCallback(() => {
      async function load() {
        const rawUser = await AsyncStorage.getItem("currentUser");
        const me = rawUser ? JSON.parse(rawUser) : {};

        const rawScores = await AsyncStorage.getItem("scores");
        const all = rawScores ? JSON.parse(rawScores) : [];

        setScores(all.filter((s) => s.matric === me.matric));
      }
      load();
    }, []),
  );

  const attempts = scores.length;
  const average = attempts
    ? Math.round(scores.reduce((sum, s) => sum + s.pct, 0) / attempts)
    : 0;
  const best = attempts ? Math.max(...scores.map((s) => s.pct)) : 0;

  function colorFor(pct) {
    if (pct >= 70) return colors.success;
    if (pct >= 50) return colors.amber;
    return colors.danger;
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Progress</Text>

        {attempts === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="stats-chart" size={34} color={colors.accent} />
            </View>
            <Text style={styles.cardTitle}>No results yet</Text>
            <Text style={styles.emptyText}>
              Finish a practice round or exam and your progress shows up here.
            </Text>
            <TouchableOpacity style={styles.button} onPress={() => router.navigate(DECKS_ROUTE)}>
              <Text style={styles.buttonText}>Go to decks</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <View style={[styles.chip, { backgroundColor: colors.accentSoft }]}>
                  <Ionicons name="flag" size={16} color={colors.accent} />
                </View>
                <Text style={styles.statValue}>{attempts}</Text>
                <Text style={styles.statLabel}>Attempts</Text>
              </View>
              <View style={styles.statCard}>
                <View style={[styles.chip, { backgroundColor: colors.violetSoft }]}>
                  <Ionicons name="speedometer" size={16} color={colors.violet} />
                </View>
                <Text style={styles.statValue}>{average}%</Text>
                <Text style={styles.statLabel}>Average</Text>
              </View>
              <View style={styles.statCard}>
                <View style={[styles.chip, { backgroundColor: colors.amberSoft }]}>
                  <Ionicons name="ribbon" size={16} color={colors.amber} />
                </View>
                <Text style={styles.statValue}>{best}%</Text>
                <Text style={styles.statLabel}>Best</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>History</Text>
            {scores.map((s) => (
              <View key={s.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {s.title}
                    </Text>
                    <View style={styles.metaRow}>
                      <Ionicons
                        name={s.mode === "Timed" ? "timer-outline" : "book-outline"}
                        size={14}
                        color={colors.muted}
                      />
                      <Text style={styles.sub}>
                        {s.mode}, {s.correctCount}/{s.questionsAnswered} correct
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.pct, { color: colorFor(s.pct) }]}>{s.pct}%</Text>
                </View>
                <View style={styles.track}>
                  <View
                    style={[styles.bar, { width: `${s.pct}%`, backgroundColor: colorFor(s.pct) }]}
                  />
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.text,
    letterSpacing: -0.5,
    marginBottom: 18,
  },

  statsRow: { flexDirection: "row", gap: 10, marginBottom: 22 },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
  },
  chip: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: { fontSize: 22, fontWeight: "800", color: colors.text, marginTop: 10 },
  statLabel: { fontSize: 12, color: colors.muted },

  sectionTitle: { fontSize: 16, fontWeight: "800", color: colors.text, marginBottom: 10 },
  card: { ...cardBase },
  cardTop: { flexDirection: "row", alignItems: "center" },
  cardInfo: { flex: 1, marginRight: 12 },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 3 },
  sub: { fontSize: 13, color: colors.muted },
  pct: { fontSize: 22, fontWeight: "800" },

  track: {
    height: 6,
    backgroundColor: colors.surfaceHigh,
    borderRadius: 3,
    overflow: "hidden",
    marginTop: 14,
  },
  bar: { height: 6, borderRadius: 3 },

  empty: { alignItems: "center", paddingVertical: 40, paddingHorizontal: 20 },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyText: {
    fontSize: 13,
    color: colors.muted,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 20,
  },
  button: {
    backgroundColor: colors.accent,
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: radius.md,
  },
  buttonText: { color: colors.onAccent, fontWeight: "800", fontSize: 15 },
});