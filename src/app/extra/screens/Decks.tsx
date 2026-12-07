// @ts-nocheck
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as DocumentPicker from "expo-document-picker";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { cardBase, colors, inputBase, radius } from "../../../theme";
import { Screen } from "../../../ui";

const EXAM_ROUTE = "/exam/Exam";

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeQuestions(notes, count) {
  const sentences = notes
    .split(/[.!?\n]+/)
    .map((s) => s.replace(/^[-*•]\s+/, "").replace(/\s+/g, " ").trim())
    .filter((s) => s.split(" ").length >= 4);

  const definitionPattern =
    /^(.{2,50}?)(?:\s+(?:is|are|means|refers to)\s+|:\s+)(.{10,})$/i;

  const items = sentences.map((sentence) => {
    const match = sentence.match(definitionPattern);
    if (match) {
      return { kind: "definition", term: match[1].trim(), definition: match[2].trim(), sentence };
    }
    return { kind: "blank", sentence };
  });

  const definitions = [
    ...new Set(items.filter((i) => i.kind === "definition").map((i) => i.definition)),
  ];

  function keywordOf(sentence) {
    return sentence
      .split(" ")
      .map((w) => w.replace(/[^A-Za-z0-9-]/g, ""))
      .filter((w) => w.length >= 6)
      .sort((a, b) => b.length - a.length)[0];
  }

  const allKeywords = [
    ...new Set(items.map((i) => keywordOf(i.sentence)).filter((k) => k)),
  ];

  const questions = [];

  for (const item of shuffle(items)) {
    if (questions.length >= count) break;

    if (item.kind === "definition") {
      const wrong = shuffle(definitions.filter((d) => d !== item.definition)).slice(0, 3);
      if (wrong.length < 1) continue;
      const opts = shuffle([item.definition, ...wrong]);
      questions.push({
        q: `Which statement best describes "${item.term}"?`,
        opts,
        ans: opts.indexOf(item.definition),
        exp: `${item.sentence}.`,
      });
    } else {
      const word = keywordOf(item.sentence);
      if (!word) continue;
      const wrong = shuffle(
        allKeywords.filter((k) => k.toLowerCase() !== word.toLowerCase()),
      ).slice(0, 3);
      if (wrong.length < 1) continue;
      const opts = shuffle([word, ...wrong]);
      questions.push({
        q: `Fill in the blank: ${item.sentence.replace(word, "_____")}.`,
        opts,
        ans: opts.indexOf(word),
        exp: `${item.sentence}.`,
      });
    }
  }

  return questions;
}

export default function Decks() {
  const router = useRouter();

  const [decks, setDecks] = useState([]);
  const [minutes, setMinutes] = useState(10);

  const [creating, setCreating] = useState(false);
  const [subject, setSubject] = useState("");
  const [notes, setNotes] = useState("");
  const [count, setCount] = useState("10");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");

  useFocusEffect(
    useCallback(() => {
      async function load() {
        const raw = await AsyncStorage.getItem("decks");
        setDecks(raw ? JSON.parse(raw) : []);
      }
      load();
    }, []),
  );

  function resetForm() {
    setSubject("");
    setNotes("");
    setCount("10");
    setFileName("");
    setError("");
  }

  function toggleCreate() {
    if (creating) resetForm();
    setCreating(!creating);
  }

  async function pickFile() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;

      const file = result.assets[0];
      const name = file.name.toLowerCase();

      if (!name.endsWith(".txt") && !name.endsWith(".md")) {
        Alert.alert(
          "File not supported",
          "Use a .txt or .md file, or paste your notes into the box.",
        );
        return;
      }

      const response = await fetch(file.uri);
      const text = await response.text();

      setNotes((old) => (old.trim() ? `${old.trim()}\n${text}` : text));
      setFileName(file.name);
      setError("");
    } catch {
      Alert.alert("Upload error", "Could not read that file.");
    }
  }

  async function onGenerate() {
    if (!subject.trim()) {
      setError("Enter a subject.");
      return;
    }
    if (notes.trim().length < 50) {
      setError("Add more notes. Write at least a few full sentences.");
      return;
    }

    const wanted = Math.min(Math.max(parseInt(count, 10) || 10, 1), 30);
    const questions = makeQuestions(notes, wanted);

    if (questions.length === 0) {
      setError("Could not make questions from these notes. Try longer sentences.");
      return;
    }

    try {
      const raw = await AsyncStorage.getItem("decks");
      const saved = raw ? JSON.parse(raw) : [];
      const deck = { id: String(Date.now()), title: subject.trim(), questions };
      const updated = [deck, ...saved];
      await AsyncStorage.setItem("decks", JSON.stringify(updated));
      setDecks(updated);

      if (questions.length < wanted) {
        Alert.alert(
          "Deck created",
          `Only ${questions.length} questions could be made from these notes.`,
        );
      }
      resetForm();
      setCreating(false);
    } catch {
      setError("Could not save the deck. Try again.");
    }
  }

    function startExam(deck, mode) {
    router.push({
      pathname: EXAM_ROUTE,
      params: { deckId: String(deck.id), mode, minutes: String(minutes) },
    });
  }
  function confirmDelete(deck) {
    Alert.alert("Delete deck?", `"${deck.title}" will be removed.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const left = decks.filter((d) => d.id !== deck.id);
          setDecks(left);
          await AsyncStorage.setItem("decks", JSON.stringify(left));
        },
      },
    ]);
  }

  function changeMinutes(step) {
    setMinutes((m) => Math.min(Math.max(m + step, 5), 120));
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
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Decks</Text>
              <Text style={styles.sub}>
                {decks.length} {decks.length === 1 ? "deck" : "decks"}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.addButton, creating && styles.cancelButton]}
              onPress={toggleCreate}
              activeOpacity={0.85}
            >
              <Ionicons
                name={creating ? "close" : "add"}
                size={20}
                color={creating ? colors.text : colors.onAccent}
              />
              <Text style={[styles.addButtonText, creating && styles.cancelButtonText]}>
                {creating ? "Cancel" : "New deck"}
              </Text>
            </TouchableOpacity>
          </View>

          {creating && (
            <View style={[styles.card, styles.formCard]}>
              <Text style={styles.formTitle}>Create a deck from your notes</Text>

              <Text style={styles.label}>Subject</Text>
              <TextInput
                style={styles.input}
                value={subject}
                onChangeText={(t) => {
                  setSubject(t);
                  setError("");
                }}
                placeholder="e.g. Database Systems"
                placeholderTextColor={colors.faint}
                selectionColor={colors.accent}
                keyboardAppearance="dark"
              />

              <Text style={styles.label}>Notes</Text>
              <TouchableOpacity style={styles.uploadButton} onPress={pickFile} activeOpacity={0.85}>
                <Ionicons
                  name={fileName ? "document-text" : "cloud-upload-outline"}
                  size={18}
                  color={colors.accent}
                />
                <Text style={styles.uploadText} numberOfLines={1}>
                  {fileName || "Upload a .txt or .md file"}
                </Text>
              </TouchableOpacity>

              <TextInput
                style={[styles.input, styles.notesInput]}
                value={notes}
                onChangeText={(t) => {
                  setNotes(t);
                  setError("");
                }}
                placeholder="Or paste your notes here. Full sentences like 'A Primary Key is ...' work best."
                placeholderTextColor={colors.faint}
                selectionColor={colors.accent}
                keyboardAppearance="dark"
                multiline
                textAlignVertical="top"
              />

              <Text style={styles.label}>Number of questions (max 30)</Text>
              <TextInput
                style={styles.input}
                value={count}
                onChangeText={setCount}
                keyboardType="numeric"
                placeholder="10"
                placeholderTextColor={colors.faint}
                selectionColor={colors.accent}
                keyboardAppearance="dark"
              />

              {error !== "" && (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle" size={16} color={colors.danger} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <TouchableOpacity style={styles.button} onPress={onGenerate} activeOpacity={0.85}>
                <Ionicons name="sparkles" size={18} color={colors.onAccent} />
                <Text style={styles.buttonText}>Generate questions</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.card}>
            <View style={styles.minutesRow}>
              <View style={styles.row}>
                <Ionicons name="timer-outline" size={20} color={colors.accent} />
                <Text style={styles.cardTitle}>Timed exam length</Text>
              </View>
              <View style={styles.row}>
                <TouchableOpacity style={styles.stepButton} onPress={() => changeMinutes(-5)}>
                  <Ionicons name="remove" size={18} color={colors.accent} />
                </TouchableOpacity>
                <Text style={styles.minutes}>{minutes} min</Text>
                <TouchableOpacity style={styles.stepButton} onPress={() => changeMinutes(5)}>
                  <Ionicons name="add" size={18} color={colors.accent} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {decks.length === 0 ? (
            !creating && (
              <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                  <Ionicons name="library-outline" size={34} color={colors.accent} />
                </View>
                <Text style={styles.cardTitle}>No decks yet</Text>
                <Text style={styles.emptyText}>
                  Tap New deck and upload or paste your notes to start practising.
                </Text>
              </View>
            )
          ) : (
            decks.map((deck) => (
              <View key={deck.id} style={styles.card}>
                <View style={styles.deckTop}>
                  <View style={styles.deckIcon}>
                    <Ionicons name="book" size={20} color={colors.violet} />
                  </View>
                  <View style={styles.deckInfo}>
                    <Text style={styles.cardTitle} numberOfLines={2}>
                      {deck.title}
                    </Text>
                    <Text style={styles.sub}>{deck.questions.length} questions</Text>
                  </View>
                  <TouchableOpacity onPress={() => confirmDelete(deck)} hitSlop={10}>
                    <Ionicons name="trash-outline" size={20} color={colors.faint} />
                  </TouchableOpacity>
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[styles.deckButton, styles.softButton]}
                    onPress={() => startExam(deck, "practice")}
                    activeOpacity={0.85}
                  >
                    <Ionicons name="book-outline" size={18} color={colors.accent} />
                    <Text style={styles.softButtonText}>Practice</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.deckButton, styles.solidButton]}
                    onPress={() => startExam(deck, "timed")}
                    activeOpacity={0.85}
                  >
                    <Ionicons name="timer-outline" size={18} color={colors.onAccent} />
                    <Text style={styles.solidButtonText}>Timed exam</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  title: { fontSize: 28, fontWeight: "800", color: colors.text, letterSpacing: -0.5 },
  sub: { fontSize: 13, color: colors.muted },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.accent,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
  },
  addButtonText: { color: colors.onAccent, fontWeight: "800", fontSize: 14 },
  cancelButton: { backgroundColor: colors.surfaceHigh, borderWidth: 1, borderColor: colors.border },
  cancelButtonText: { color: colors.text },

  card: { ...cardBase },
  formCard: { borderColor: colors.accent },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },

  formTitle: { fontSize: 18, fontWeight: "800", color: colors.text, marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 6 },
  input: { ...inputBase },
  notesInput: { minHeight: 150 },
  uploadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  uploadText: { color: colors.accent, fontSize: 15, fontWeight: "700", flexShrink: 1 },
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
  },
  buttonText: { color: colors.onAccent, fontSize: 16, fontWeight: "800" },

  minutesRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  stepButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  minutes: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
    minWidth: 64,
    textAlign: "center",
  },

  deckTop: { flexDirection: "row", alignItems: "center" },
  deckIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.violetSoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  deckInfo: { flex: 1, marginRight: 10 },

  buttonRow: { flexDirection: "row", gap: 10, marginTop: 16 },
  deckButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 13,
    borderRadius: radius.md,
  },
  softButton: { backgroundColor: colors.accentSoft, borderWidth: 1, borderColor: colors.accent },
  softButtonText: { color: colors.accent, fontWeight: "800", fontSize: 14 },
  solidButton: { backgroundColor: colors.accent },
  solidButtonText: { color: colors.onAccent, fontWeight: "800", fontSize: 14 },

  empty: { alignItems: "center", paddingVertical: 36, paddingHorizontal: 20 },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyText: { fontSize: 13, color: colors.muted, textAlign: "center", marginTop: 6 },
});