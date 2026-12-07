// @ts-nocheck
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { cardBase, colors, radius } from "../../../theme";
import { Credit, Screen } from "../../../ui";

const SIGNIN_ROUTE = "/auth/SignInPage";
const DECKS_ROUTE = "/extra/screens/Decks";

export default function Home() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [scores, setScores] = useState([]);
  const [decks, setDecks] = useState([]);

  useFocusEffect(
    useCallback(() => {
      async function load() {
        const rawUser = await AsyncStorage.getItem("currentUser");
        if (!rawUser) {
          router.replace(SIGNIN_ROUTE);
          return;
        }
        const profile = JSON.parse(rawUser);
        setUser(profile);

        const rawScores = await AsyncStorage.getItem("scores");
        const allScores = rawScores ? JSON.parse(rawScores) : [];
        setScores(allScores.filter((s) => s.matric === profile.matric));

        const rawDecks = await AsyncStorage.getItem("decks");
        setDecks(rawDecks ? JSON.parse(rawDecks) : []);
      }
      load();
    }, []),
  );

  async function onLogout() {
    await AsyncStorage.removeItem("currentUser");
    router.replace(SIGNIN_ROUTE);
  }

  function goDecks() {
    router.navigate(DECKS_ROUTE);
  }

  if (!user) return null;

  const attempts = scores.length;
  const average = attempts
    ? Math.round(scores.reduce((sum, s) => sum + s.pct, 0) / attempts)
    : null;
  const best = attempts ? Math.max(...scores.map((s) => s.pct)) : null;
  const latest = scores[0];

  const firstName = user.fullName.trim().split(" ")[0];
  const initial = user.fullName.trim().charAt(0).toUpperCase();

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={styles.headerText}>
            <Text style={styles.greeting} numberOfLines={1}>
              Hi, {firstName}
            </Text>
            <Text style={styles.sub} numberOfLines={1}>
              {user.department}, {user.level} Level
            </Text>
          </View>
          <TouchableOpacity style={styles.iconButton} onPress={onLogout}>
            <Ionicons name="log-out-outline" size={20} color={colors.muted} />
          </TouchableOpacity>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroRing} />
          <Text style={styles.heroTitle}>Ready to practise?</Text>
          <Text style={styles.heroText}>
            Pick a deck and test yourself with practice questions or a timed exam.
          </Text>
          <TouchableOpacity style={styles.heroButton} onPress={goDecks} activeOpacity={0.85}>
            <Ionicons name="play" size={16} color={colors.accent} />
            <Text style={styles.heroButtonText}>Start practising</Text>
          </TouchableOpacity>
        </View>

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
            <Text style={styles.statValue}>{average === null ? "-" : `${average}%`}</Text>
            <Text style={styles.statLabel}>Average</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.chip, { backgroundColor: colors.amberSoft }]}>
              <Ionicons name="ribbon" size={16} color={colors.amber} />
            </View>
            <Text style={styles.statValue}>{best === null ? "-" : `${best}%`}</Text>
            <Text style={styles.statLabel}>Best</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Latest result</Text>
        <View style={styles.card}>
          {latest ? (
            <View style={styles.resultRow}>
              <View style={styles.resultInfo}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {latest.title}
                </Text>
                <Text style={styles.sub}>
                  {latest.mode}, {latest.correctCount}/{latest.questionsAnswered} correct
                </Text>
              </View>
              <Text style={styles.resultPct}>{latest.pct}%</Text>
            </View>
          ) : (
            <Text style={styles.sub}>
              No results yet. Finish an exam and it will show up here.
            </Text>
          )}
        </View>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Your decks</Text>
          <TouchableOpacity onPress={goDecks}>
            <Text style={styles.link}>See all</Text>
          </TouchableOpacity>
        </View>

        {decks.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.sub}>
              You have no decks yet. Open the Decks tab to create one from your notes.
            </Text>
          </View>
        ) : (
          decks.slice(0, 3).map((deck) => (
            <TouchableOpacity
              key={deck.id}
              style={[styles.card, styles.deckRow]}
              onPress={goDecks}
              activeOpacity={0.8}
            >
              <View style={styles.deckIcon}>
                <Ionicons name="book" size={20} color={colors.violet} />
              </View>
              <View style={styles.resultInfo}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {deck.title}
                </Text>
                <Text style={styles.sub}>{deck.questions.length} questions</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.faint} />
            </TouchableOpacity>
          ))
        )}
        <Credit />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },

  header: { flexDirection: "row", alignItems: "center", marginBottom: 18 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(46,230,197,0.14)',
    borderWidth: 1,
    borderColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: colors.accent, fontSize: 19, fontWeight: "800" },
  headerText: { flex: 1, marginHorizontal: 12 },
  greeting: { fontSize: 22, fontWeight: "800", color: colors.text, letterSpacing: -0.3 },
  sub: { fontSize: 13, color: colors.muted, lineHeight: 18 },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },

  hero: {
    backgroundColor: colors.accent,
    borderRadius: 26,
    padding: 22,
    marginBottom: 16,
    overflow: "hidden",
  },
  heroRing: {
    position: "absolute",
    right: -50,
    top: -50,
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 30,
    borderColor: "rgba(255,255,255,0.2)",
  },
  heroTitle: { fontSize: 25, fontWeight: "800", color: colors.onAccent, letterSpacing: -0.5 },
  heroText: {
    fontSize: 14,
    color: "rgba(4,32,27,0.75)",
    marginTop: 6,
    marginBottom: 18,
    lineHeight: 20,
    maxWidth: "85%",
  },
  heroButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
    backgroundColor: colors.onAccent,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: radius.pill,
  },
  heroButtonText: { color: colors.accent, fontSize: 15, fontWeight: "800" },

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
  sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  link: { color: colors.accent, fontSize: 14, fontWeight: "700", marginBottom: 10 },

  card: { ...cardBase },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
  resultRow: { flexDirection: "row", alignItems: "center" },
  resultInfo: { flex: 1, marginRight: 12 },
  resultPct: { fontSize: 26, fontWeight: "800", color: colors.accent },
  deckRow: { flexDirection: "row", alignItems: "center" },
  deckIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.violetSoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
});