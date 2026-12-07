// @ts-nocheck
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { colors } from "../../../theme";

const HIDDEN = { href: null };
const HIDDEN_FULL = { href: null, tabBarStyle: { display: "none" } };

function icon(name) {
  return ({ color, size }) => <Ionicons name={name} size={size} color={color} />;
}

export default function ScreensLayout() {
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.faint,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
      }}
    >
      <Tabs.Screen name="Home" options={{ title: "Home", tabBarIcon: icon("home") }} />
      <Tabs.Screen name="Decks" options={{ title: "Decks", tabBarIcon: icon("library") }} />
      <Tabs.Screen name="Progress" options={{ title: "Progress", tabBarIcon: icon("stats-chart") }} />
      <Tabs.Screen name="Leaderboard" options={{ title: "Ranking", tabBarIcon: icon("trophy") }} />
      <Tabs.Screen name="Profile" options={{ title: "Profile", tabBarIcon: icon("person") }} />

    </Tabs>
  );
}