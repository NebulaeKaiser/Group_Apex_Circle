// @ts-nocheck
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { cardBase, colors, radius } from "../../theme";
import { Screen } from "../../ui";

const RESULT_ROUTE = "/exam/Result";
const DECKS_ROUTE = "/extra/screens/Decks";

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function clock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function Exam() {
  const router = useRouter();
  const { deckId, mode, minutes } = useLocalSearchParams();
  const timed = mode === "timed";

  const [loaded, setLoaded] = useState(false);
  const [deckTitle, setDeckTitle] = useState("");
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(null);

  const startRef = useRef(Date.now());
  const finishedRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function load() {
        finishedRef.current = false;
        setLoaded(false);
        setIndex(0);
        setPicks({});
        setSecondsLeft(null);

        const raw = await AsyncStorage.getItem("decks");
        const decks = raw ? JSON.parse(raw) : [];
        const deck = decks.find((d) => d.id === deckId);
        if (!active) return;

        if (deck) {
          setDeckTitle(deck.title);
          setQuestions(shuffle(deck.questions));
          if (timed) setSecondsLeft((parseInt(minutes, 10) || 10) * 60);
        } else {
          setQuestions([]);
        }
        startRef.current = Date.now();
        setLoaded(true);
      }
      load();

      return () => {
        active = false;
        finishedRef.current = true;
        setSecondsLeft(null);
      };
    }, [deckId, mode, minutes]),
  );

  const running = secondsLeft !== null;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSecondsLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (secondsLeft === 0) finish();
  }, [secondsLeft]);

  async function finish() {
    if (finishedRef.current || questions.length === 0) return;
    finishedRef.current = true;

    const total = questions.length;
    const correct = questions.filter((q, i) => picks[i] === q.ans).length;
    const pct = Math.round((correct / total) * 100);
    const secs = Math.max(1, Math.round((Date.now() - startRef.current) / 1000));

    try {
      const rawUser = await AsyncStorage.getItem("currentUser");
      const me = rawUser ? JSON.parse(rawUser) : {};

      const entry = {
        id: String(Date.now()),
        student: me.fullName || "Student",
        matric: me.matric || "",
        title: deckTitle,
        pct,
        secs,
        mode: timed ? "Timed" : "Practice",
        questionsAnswered: total,
        correctCount: correct,
      };

      const rawScores = await AsyncStorage.getItem("scores");
      const scores = rawScores ? JSON.parse(rawScores) : [];
      await AsyncStorage.setItem("scores", JSON.stringify([entry, ...scores]));

      const review = questions.map((q, i) => ({
        q: q.q,
        picked: picks[i] === undefined ? null : q.opts[picks[i]],
        answer: q.opts[q.ans],
        correct: picks[i] === q.ans,
        exp: q.exp,
      }));
      await AsyncStorage.setItem("lastResult", JSON.stringify({ ...entry, review }));
    } catch {}

    router.replace(RESULT_ROUTE);
  }

  function onSubmit() {
    const unanswered = questions.length - Object.keys(picks).length;
    if (unanswered > 0) {
      Alert.alert("Submit exam?", `You have ${unanswered} unanswered.`, [
        { text: "Keep going", style: "cancel" },
        { text: "Submit", onPress: finish },
      ]);
    } else {
      finish();
    }
  }

  function onPick(optionIndex) {
    if (!timed && picks[index] !== undefined) return;
    setPicks({ ...picks, [index]: optionIndex });
  }

  function onLeave() {
    Alert.alert("Leave this exam?", "Your progress will not be saved.", [
      { text: "Stay", style: "cancel" },
      { text: "Leave", style: "destructive", onPress: () => router.replace(DECKS_ROUTE) },
    ]);
  }

  if (!loaded) return null;

  if (questions.length === 0) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={styles.cardTitle}>Deck not found</Text>
          <TouchableOpacity style={styles.button} onPress={() => router.replace(DECKS_ROUTE)}>
            <Text style={styles.buttonText}>Back to decks</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  const current = questions[index];
  const picked = picks[index];
  const revealed = !timed && picked !== undefined;
  const lowTime = timed && secondsLeft !== null && secondsLeft <= 60;
  const progress = ((index + 1) / questions.length) * 100;
  const isLast = index === questions.length - 1;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.iconButton} onPress={onLeave}>
            <Ionicons name="close" size={20} color={colors.muted} />
          </TouchableOpacity>
          <View style={styles.topText}>
            <Text style={styles.deckTitle} numberOfLines={1}>
              {deckTitle}
            </Text>
            <Text style={styles.sub}>
              Question {index + 1} of {questions.length}
            </Text>
          </View>
          {timed && (
            <View style={[styles.timer, lowTime && styles.timerLow]}>
              <Ionicons
                name="timer-outline"
                size={16}
                color={lowTime ? colors.danger : colors.accent}
              />
              <Text style={[styles.timerText, lowTime && styles.timerTextLow]}>
                {clock(secondsLeft ?? 0)}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.track}>
          <View style={[styles.bar, { width: `${progress}%` }]} />
        </View>

        <View style={styles.questionCard}>
          <Text style={styles.question}>{current.q}</Text>
        </View>

        {current.opts.map((option, i) => {
          const isPicked = picked === i;
          const isAnswer = revealed && i === current.ans;
          const isWrong = revealed && isPicked && i !== current.ans;

          return (
            <TouchableOpacity
              key={i}
              activeOpacity={0.8}
              onPress={() => onPick(i)}
              style={[
                styles.option,
                isPicked && styles.optionPicked,
                isAnswer && styles.optionCorrect,
                isWrong && styles.optionWrong,
              ]}
            >
              <View
                style={[
                  styles.letter,
                  isPicked && styles.letterPicked,
                  isAnswer && styles.letterCorrect,
                  isWrong && styles.letterWrong,
                ]}
              >
                <Text style={[styles.letterText, (isPicked || isAnswer) && styles.letterTextOn]}>
                  {String.fromCharCode(65 + i)}
                </Text>
              </View>
              <Text style={styles.optionText}>{option}</Text>
              {isAnswer && <Ionicons name="checkmark-circle" size={22} color={colors.success} />}
              {isWrong && <Ionicons name="close-circle" size={22} color={colors.danger} />}
            </TouchableOpacity>
          );
        })}

        {revealed && (
          <View style={styles.explain}>
            <Ionicons name="bulb" size={18} color={colors.amber} />
            <Text style={styles.explainText}>{current.exp}</Text>
          </View>
        )}

        <View style={styles.navRow}>
          <TouchableOpacity
            style={[styles.navButton, styles.softButton, index === 0 && styles.disabled]}
            disabled={index === 0}
            onPress={() => setIndex(index - 1)}
          >
            <Ionicons name="chevron-back" size={18} color={colors.text} />
            <Text style={styles.softButtonText}>Previous</Text>
          </TouchableOpacity>

          {isLast ? (
            <TouchableOpacity style={[styles.navButton, styles.solidButton]} onPress={onSubmit}>
              <Ionicons name="checkmark-done" size={18} color={colors.onAccent} />
              <Text style={styles.solidButtonText}>Submit</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.navButton, styles.solidButton]}
              onPress={() => setIndex(index + 1)}
            >
              <Text style={styles.solidButtonText}>Next</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.onAccent} />
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },

  topBar: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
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
  topText: { flex: 1 },
  deckTitle: { fontSize: 16, fontWeight: "800", color: colors.text },
  sub: { fontSize: 13, color: colors.muted },

  timer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.accentSoft,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  timerLow: { backgroundColor: colors.dangerSoft },
  timerText: { fontWeight: "800", color: colors.accent },
  timerTextLow: { color: colors.danger },

  track: {
    height: 6,
    backgroundColor: colors.surfaceHigh,
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 18,
  },
  bar: { height: 6, backgroundColor: colors.accent, borderRadius: 3 },

  cardTitle: { fontSize: 18, fontWeight: "800", color: colors.text },
  questionCard: { ...cardBase, padding: 20, marginBottom: 16 },
  question: { fontSize: 18, fontWeight: "700", color: colors.text, lineHeight: 26 },

  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 10,
  },
  optionPicked: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  optionCorrect: { borderColor: colors.success, backgroundColor: colors.successSoft },
  optionWrong: { borderColor: colors.danger, backgroundColor: colors.dangerSoft },
  optionText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 21 },

  letter: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.surfaceHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  letterPicked: { backgroundColor: colors.accent },
  letterCorrect: { backgroundColor: colors.success },
  letterWrong: { backgroundColor: colors.danger },
  letterText: { fontWeight: "800", fontSize: 13, color: colors.muted },
  letterTextOn: { color: colors.onAccent },

  explain: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: colors.amberSoft,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 10,
  },
  explainText: { flex: 1, fontSize: 13, color: colors.text, lineHeight: 19 },

  navRow: { flexDirection: "row", gap: 10, marginTop: 8 },
  navButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    borderRadius: radius.md,
  },
  softButton: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  softButtonText: { color: colors.text, fontWeight: "700", fontSize: 15 },
  solidButton: { backgroundColor: colors.accent },
  solidButtonText: { color: colors.onAccent, fontWeight: "800", fontSize: 15 },
  disabled: { opacity: 0.4 },

  button: {
    backgroundColor: colors.accent,
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: radius.md,
  },
  buttonText: { color: colors.onAccent, fontWeight: "800", fontSize: 15 },
});