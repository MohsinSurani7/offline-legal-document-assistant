import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Sharing from "expo-sharing";
import Colors from "@/constants/colors";
import { clearAllData, exportBackup } from "@/lib/storage";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const webBottomInset = Platform.OS === "web" ? 34 : 0;
  const [clearing, setClearing] = useState(false);
  const [exporting, setExporting] = useState(false);

  async function handleClearData() {
    Alert.alert(
      "Clear All Data",
      "This will delete all documents and invoices. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            setClearing(true);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await clearAllData();
            setClearing(false);
            Alert.alert("Done", "All data has been cleared.");
          },
        },
      ]
    );
  }

  async function handleExportBackup() {
    setExporting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const backup = await exportBackup();

      if (Platform.OS === "web") {
        const blob = new Blob([backup], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = globalThis.document.createElement("a");
        a.href = url;
        a.download = `legal-assistant-backup-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          const FileSystem = await import("expo-file-system");
          const docDir = (FileSystem as any).documentDirectory || "";
          const fileUri = docDir + `legal-assistant-backup-${Date.now()}.json`;
          await (FileSystem as any).writeAsStringAsync(fileUri, backup);
          await Sharing.shareAsync(fileUri, {
            mimeType: "application/json",
            dialogTitle: "Export Backup",
          });
        } else {
          Alert.alert("Backup Data", "Backup created successfully.");
        }
      }
    } catch (error) {
      Alert.alert("Error", "Failed to export backup.");
    } finally {
      setExporting(false);
    }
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
      <Text style={styles.sectionTitle}>Data Management</Text>

      <Pressable
        style={({ pressed }) => [
          styles.settingCard,
          { opacity: pressed || exporting ? 0.8 : 1 },
        ]}
        onPress={handleExportBackup}
        disabled={exporting}
      >
        <View style={styles.settingIcon}>
          <Feather name="download" size={20} color={Colors.primary} />
        </View>
        <View style={styles.settingInfo}>
          <Text style={styles.settingName}>
            {exporting ? "Exporting..." : "Export Backup"}
          </Text>
          <Text style={styles.settingDesc}>
            Save all data as a JSON file
          </Text>
        </View>
        <Feather name="chevron-right" size={18} color={Colors.textMuted} />
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.settingCard,
          { opacity: pressed || clearing ? 0.8 : 1 },
        ]}
        onPress={handleClearData}
        disabled={clearing}
      >
        <View style={[styles.settingIcon, { backgroundColor: "rgba(231,76,60,0.1)" }]}>
          <Feather name="trash-2" size={20} color={Colors.error} />
        </View>
        <View style={styles.settingInfo}>
          <Text style={[styles.settingName, { color: Colors.error }]}>
            {clearing ? "Clearing..." : "Clear All Data"}
          </Text>
          <Text style={styles.settingDesc}>
            Delete all documents and invoices
          </Text>
        </View>
        <Feather name="chevron-right" size={18} color={Colors.textMuted} />
      </Pressable>

      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>About</Text>

      <View style={styles.aboutCard}>
        <Text style={styles.aboutTitle}>Legal Assistant</Text>
        <Text style={styles.aboutVersion}>Version 1.0.0</Text>
        <Text style={styles.aboutDesc}>
          An offline legal document and invoice generator. Create professional
          documents, generate invoices, calculate financial figures, and access
          legal guides - all without an internet connection.
        </Text>
        <View style={styles.aboutDivider} />
        <View style={styles.featureList}>
          <View style={styles.featureItem}>
            <Feather name="check-circle" size={14} color={Colors.success} />
            <Text style={styles.featureText}>100% Offline</Text>
          </View>
          <View style={styles.featureItem}>
            <Feather name="check-circle" size={14} color={Colors.success} />
            <Text style={styles.featureText}>PDF Export</Text>
          </View>
          <View style={styles.featureItem}>
            <Feather name="check-circle" size={14} color={Colors.success} />
            <Text style={styles.featureText}>7 Document Templates</Text>
          </View>
          <View style={styles.featureItem}>
            <Feather name="check-circle" size={14} color={Colors.success} />
            <Text style={styles.featureText}>4 Calculators</Text>
          </View>
          <View style={styles.featureItem}>
            <Feather name="check-circle" size={14} color={Colors.success} />
            <Text style={styles.featureText}>Data Backup & Restore</Text>
          </View>
        </View>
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
  settingCard: {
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
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.offWhite,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  settingInfo: {
    flex: 1,
  },
  settingName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  settingDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  aboutCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 20,
    elevation: 2,
    ...(Platform.OS === "web"
      ? { boxShadow: "0px 1px 4px rgba(10, 22, 40, 0.08)" }
      : { shadowColor: "#0A1628", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4 }),
  },
  aboutTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: Colors.primary,
    marginBottom: 4,
  },
  aboutVersion: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: 12,
  },
  aboutDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  aboutDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 16,
  },
  featureList: {
    gap: 10,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  featureText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textPrimary,
  },
});
