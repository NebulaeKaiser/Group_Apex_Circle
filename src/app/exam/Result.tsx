// @ts-nocheck
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { cardBase, colors, radius } from "../../theme";
import { Screen } from "../../ui";

const HOME_ROUTE = "/extra/screens/Home";
const DECKS_ROUTE = "/extra/screens/Decks";

function clock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function Result() {
  const router = useRouter();
  const [result, setResult] = useState(null);

  useFocusEffect(
    useCallback(() => {
      async function load() {
        const raw = await AsyncStorage.getItem("lastResult");
        setResult(raw ? JSON.parse(raw) : null);
      }
      load();
    }, []),
  );

  if (!result) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={styles.cardTitle}>No result to show</Text>
          <TouchableOpacity style={styles.button} onPress={() => router.replace(HOME_ROUTE)}>
            <Text style={styles.buttonText}>Back to home</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  const color =
    result.pct >= 70 ? colors.success : result.pct >= 50 ? colors.amber : colors.danger;
  const message =
    result.pct >= 70 ? "Great work!" : result.pct >= 50 ? "Good effort, keep going." : "Keep practising.";

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.card, styles.scoreCard]}>
          <View style={[styles.ring, { borderColor: color }]}>
            <Text style={[styles.ringText, { color }]}>{result.pct}%</Text>
          </View>
          <Text style={styles.cardTitle}>{message}</Text>
          <Text style={styles.sub}>
            {result.correctCount} of {result.questionsAnswered} correct in {clock(result.secs)}
          </Text>
          <Text style={styles.sub}>
            {result.title}, {result.mode}
          </Text>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.rowButton, styles.softButton]}
              onPress={() => router.replace(DECKS_ROUTE)}
            >
              <Ionicons name="library-outline" size={18} color={colors.text} />
              <Text style={styles.softButtonText}>Decks</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.rowButton, styles.solidButton]}
              onPress={() => router.replace(HOME_ROUTE)}
            >
              <Ionicons name="home-outline" size={18} color={colors.onAccent} />
              <Text style={styles.solidButtonText}>Home</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Review</Text>
        {result.review.map((item, i) => (
          <View key={i} style={styles.card}>
            <View style={styles.reviewTop}>
              <Ionicons
                name={item.correct ? "checkmark-circle" : "close-circle"}
                size={24}
                color={item.correct ? colors.success : colors.danger}
              />
              <Text style={styles.question}>{item.q}</Text>
            </View>
            {!item.correct && (
              <Text style={styles.wrong}>You chose: {item.picked ?? "No answer"}</Text>
            )}
            <Text style={styles.right}>Answer: {item.answer}</Text>
            <Text style={styles.sub}>{item.exp}</Text>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },

  card: { ...cardBase },
  scoreCard: { alignItems: "center", paddingVertical: 28 },
  cardTitle: { fontSize: 20, fontWeight: "800", color: colors.text, marginBottom: 4 },
  sub: { fontSize: 13, color: colors.muted, lineHeight: 19, marginTop: 4 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
    marginTop: 10,
    marginBottom: 10,
  },

  ring: {
    width: 124,
    height: 124,
    borderRadius: 62,
    borderWidth: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  ringText: { fontSize: 32, fontWeight: "800" },

  buttonRow: { flexDirection: "row", gap: 10, marginTop: 20, alignSelf: "stretch" },
  rowButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    borderRadius: radius.md,
  },
  softButton: { backgroundColor: colors.surfaceHigh, borderWidth: 1, borderColor: colors.border },
  softButtonText: { color: colors.text, fontWeight: "700", fontSize: 15 },
  solidButton: { backgroundColor: colors.accent },
  solidButtonText: { color: colors.onAccent, fontWeight: "800", fontSize: 15 },

  reviewTop: { flexDirection: "row", gap: 10, marginBottom: 6 },
  question: { flex: 1, fontSize: 15, fontWeight: "700", color: colors.text, lineHeight: 21 },
  wrong: { color: colors.danger, fontSize: 14, marginTop: 4 },
  right: { color: colors.success, fontSize: 14, fontWeight: "700", marginTop: 4 },

  button: {
    backgroundColor: colors.accent,
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: radius.md,
  },
  buttonText: { color: colors.onAccent, fontWeight: "800", fontSize: 15 },
});