import React from "react";
import { StyleSheet, Text, View, Pressable, ScrollView, Platform } from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { documentTemplates } from "@/lib/templates";

const docTemplates = documentTemplates.filter((t) =>
  ["rent_agreement", "sale_agreement", "affidavit"].includes(t.id)
);

export default function DocumentsScreen() {
  const insets = useSafeAreaInsets();
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  function handleSelect(templateId: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/document-form", params: { templateId } } as any);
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
      <Text style={styles.sectionTitle}>Select Document Type</Text>
      {docTemplates.map((template) => (
        <Pressable
          key={template.id}
          style={({ pressed }) => [
            styles.templateCard,
            { transform: [{ scale: pressed ? 0.98 : 1 }] },
          ]}
          onPress={() => handleSelect(template.id)}
        >
          <View style={styles.templateIcon}>
            <Feather name={template.icon as any} size={22} color={Colors.primary} />
          </View>
          <View style={styles.templateInfo}>
            <Text style={styles.templateName}>{template.name}</Text>
            <Text style={styles.templateFields}>
              {template.fields.length} fields to fill
            </Text>
          </View>
          <Feather name="chevron-right" size={20} color={Colors.textMuted} />
        </Pressable>
      ))}

      <Pressable
        style={({ pressed }) => [
          styles.historyButton,
          { opacity: pressed ? 0.8 : 1 },
        ]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push("/document-history" as any);
        }}
      >
        <Feather name="clock" size={18} color={Colors.primary} />
        <Text style={styles.historyText}>View Document History</Text>
      </Pressable>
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
  templateCard: {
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
  templateIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.offWhite,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  templateInfo: {
    flex: 1,
  },
  templateName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  templateFields: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  historyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  historyText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.primary,
  },
});
