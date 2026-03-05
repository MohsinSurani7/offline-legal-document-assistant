import React from "react";
import { StyleSheet, Text, View, Pressable, ScrollView, Platform } from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { legalGuideData } from "@/lib/legal-guide";

export default function LegalGuideScreen() {
  const insets = useSafeAreaInsets();
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  function handleSelect(sectionId: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/guide-section", params: { sectionId } } as any);
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + webBottomInset + 20 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.sectionTitle}>Browse Topics</Text>
      {legalGuideData.map((section) => (
        <Pressable
          key={section.id}
          style={({ pressed }) => [
            styles.card,
            { transform: [{ scale: pressed ? 0.98 : 1 }] },
          ]}
          onPress={() => handleSelect(section.id)}
        >
          <View style={styles.cardIcon}>
            <Feather name={section.icon as any} size={22} color={Colors.primary} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{section.title}</Text>
            <Text style={styles.cardCount}>
              {section.content.length} articles
            </Text>
          </View>
          <Feather name="chevron-right" size={20} color={Colors.textMuted} />
        </Pressable>
      ))}

      <View style={styles.disclaimer}>
        <Feather name="alert-circle" size={14} color={Colors.accent} />
        <Text style={styles.disclaimerText}>
          This guide provides general legal information only. For specific legal
          advice, please consult a qualified legal professional.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.offWhite,
  },
  content: {
    padding: 16,
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.textSecondary,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    elevation: 2,
    ...(Platform.OS === "web"
      ? { boxShadow: "0px 1px 4px rgba(10, 22, 40, 0.08)" }
      : { shadowColor: "#0A1628", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4 }),
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.offWhite,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  cardCount: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  disclaimer: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "rgba(212, 168, 83, 0.1)",
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
    gap: 10,
  },
  disclaimerText: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
});
