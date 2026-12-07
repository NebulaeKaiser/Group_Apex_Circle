// @ts-nocheck
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { cardBase, colors } from "../../../theme";
import { Screen } from "../../../ui";

const MEDAL_COLORS = ["#fbbf24", "#cbd5e1", "#fb923c"];

export default function Leaderboard() {
  const [rows, setRows] = useState([]);
  const [myMatric, setMyMatric] = useState("");

  useFocusEffect(
    useCallback(() => {
      async function load() {
        const rawUser = await AsyncStorage.getItem("currentUser");
        const me = rawUser ? JSON.parse(rawUser) : {};
        setMyMatric(me.matric || "");

        const rawScores = await AsyncStorage.getItem("scores");
        const scores = rawScores ? JSON.parse(rawScores) : [];

        const students = {};
        for (const s of scores) {
          const key = (s.matric || s.student).toLowerCase();
          if (!students[key]) {
            students[key] = {
              key,
              student: s.student,
              matric: s.matric,
              exams: 0,
              answered: 0,
              correct: 0,
            };
          }
          students[key].exams += 1;
          students[key].answered += s.questionsAnswered;
          students[key].correct += s.correctCount;
        }

        const list = Object.values(students).map((r) => ({
          ...r,
          accuracy: r.answered ? Math.round((r.correct / r.answered) * 100) : 0,
        }));

        list.sort((a, b) => b.correct - a.correct || b.accuracy - a.accuracy);
        setRows(list);
      }
      load();
    }, []),
  );

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Leaderboard</Text>
        <Text style={styles.sub}>Ranked by total correct answers.</Text>

        {rows.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="trophy" size={34} color={colors.amber} />
            </View>
            <Text style={styles.cardTitle}>No rankings yet</Text>
            <Text style={styles.emptyText}>Finish an exam to appear on the leaderboard.</Text>
          </View>
        ) : (
          rows.map((row, i) => {
            const isMe = row.matric === myMatric;
            return (
              <View key={row.key} style={[styles.card, isMe && styles.cardMe]}>
                <View style={styles.rank}>
                  {i < 3 ? (
                    <Ionicons name="trophy" size={26} color={MEDAL_COLORS[i]} />
                  ) : (
                    <Text style={styles.rankText}>{i + 1}</Text>
                  )}
                </View>

                <View style={styles.info}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {row.student}
                    {isMe ? " (You)" : ""}
                  </Text>
                  <Text style={styles.sub} numberOfLines={1}>
                    {row.matric}, {row.exams} {row.exams === 1 ? "exam" : "exams"}
                  </Text>
                </View>

                <View style={styles.score}>
                  <Text style={styles.scoreValue}>{row.correct}</Text>
                  <Text style={styles.sub}>{row.accuracy}% accuracy</Text>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 28, fontWeight: "800", color: colors.text, letterSpacing: -0.5 },
  sub: { fontSize: 13, color: colors.muted, marginBottom: 2 },

  card: { ...cardBase, flexDirection: "row", alignItems: "center", padding: 14, marginTop: 12, marginBottom: 0 },
  cardMe: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text },

  rank: { width: 38, alignItems: "center" },
  rankText: { fontSize: 16, fontWeight: "800", color: colors.faint },
  info: { flex: 1, marginHorizontal: 10 },
  score: { alignItems: "flex-end" },
  scoreValue: { fontSize: 24, fontWeight: "800", color: colors.accent },

  empty: { alignItems: "center", paddingVertical: 48, paddingHorizontal: 20 },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.amberSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyText: { fontSize: 13, color: colors.muted, textAlign: "center", marginTop: 6 },
});