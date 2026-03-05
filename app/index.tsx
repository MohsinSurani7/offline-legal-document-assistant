import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
  StatusBar,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { getDocumentCount, getInvoiceCount, getDocuments, Document } from "@/lib/storage";

interface CategoryCard {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  route: string;
  gradient: [string, string];
}

const categories: CategoryCard[] = [
  {
    id: "documents",
    title: "Legal Documents",
    subtitle: "Rent, Sale, Affidavit",
    icon: "file-text",
    route: "/documents",
    gradient: ["#0A1628", "#1B2E4A"],
  },
  {
    id: "agreements",
    title: "Agreements",
    subtitle: "Contracts & Deals",
    icon: "edit-3",
    route: "/agreements",
    gradient: ["#1B4D3E", "#2E7D5B"],
  },
  {
    id: "applications",
    title: "Applications",
    subtitle: "Job, FIR, Leave",
    icon: "send",
    route: "/applications",
    gradient: ["#4A1B2E", "#7D2E4A"],
  },
  {
    id: "invoice",
    title: "Invoice Generator",
    subtitle: "Create & Export",
    icon: "dollar-sign",
    route: "/invoice",
    gradient: ["#2E1B4A", "#4A2E7D"],
  },
  {
    id: "calculators",
    title: "Calculators",
    subtitle: "Rent, Tax, Profit",
    icon: "percent",
    route: "/calculators",
    gradient: ["#4A3B1B", "#7D5B2E"],
  },
  {
    id: "legal-guide",
    title: "Legal Guide",
    subtitle: "Rights & Info",
    icon: "book-open",
    route: "/legal-guide",
    gradient: ["#1B3B4A", "#2E5B7D"],
  },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [docCount, setDocCount] = useState(0);
  const [invCount, setInvCount] = useState(0);
  const [recentDocs, setRecentDocs] = useState<Document[]>([]);
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  async function loadData() {
    const [d, i, docs] = await Promise.all([
      getDocumentCount(),
      getInvoiceCount(),
      getDocuments(),
    ]);
    setDocCount(d);
    setInvCount(i);
    setRecentDocs(docs.slice(0, 3));
  }

  function handlePress(route: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(route as any);
  }

  function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={[Colors.primary, Colors.primaryLight]}
        style={[styles.header, { paddingTop: insets.top + webTopInset + 20 }]}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>Legal Assistant</Text>
            <Text style={styles.headerSubtitle}>
              Your offline document companion
            </Text>
          </View>
          <Pressable
            onPress={() => handlePress("/settings")}
            style={({ pressed }) => [
              styles.settingsButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Feather name="settings" size={22} color={Colors.white} />
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <Pressable
            style={styles.statCard}
            onPress={() => handlePress("/document-history")}
          >
            <Text style={styles.statNumber}>{docCount}</Text>
            <Text style={styles.statLabel}>Documents</Text>
          </Pressable>
          <Pressable
            style={styles.statCard}
            onPress={() => handlePress("/invoice-history")}
          >
            <Text style={styles.statNumber}>{invCount}</Text>
            <Text style={styles.statLabel}>Invoices</Text>
          </Pressable>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>4</Text>
            <Text style={styles.statLabel}>Calculators</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + webBottomInset + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grid}>
          {categories.map((cat) => (
            <Pressable
              key={cat.id}
              style={({ pressed }) => [
                styles.card,
                { transform: [{ scale: pressed ? 0.97 : 1 }] },
              ]}
              onPress={() => handlePress(cat.route)}
            >
              <LinearGradient
                colors={cat.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardGradient}
              >
                <View style={styles.cardIconWrap}>
                  <Feather name={cat.icon as any} size={24} color={Colors.white} />
                </View>
                <Text style={styles.cardTitle}>{cat.title}</Text>
                <Text style={styles.cardSubtitle}>{cat.subtitle}</Text>
              </LinearGradient>
            </Pressable>
          ))}
        </View>

        {recentDocs.length > 0 && (
          <View style={styles.recentSection}>
            <View style={styles.recentHeader}>
              <Text style={styles.recentTitle}>Recently Generated</Text>
              <Pressable
                onPress={() => handlePress("/document-history")}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              >
                <Text style={styles.recentViewAll}>View All</Text>
              </Pressable>
            </View>
            {recentDocs.map((doc) => (
              <Pressable
                key={doc.id}
                style={({ pressed }) => [
                  styles.recentCard,
                  { opacity: pressed ? 0.8 : 1 },
                ]}
                onPress={() => handlePress("/document-history")}
              >
                <View style={styles.recentIcon}>
                  <Feather name="file-text" size={16} color={Colors.primary} />
                </View>
                <View style={styles.recentInfo}>
                  <Text style={styles.recentDocTitle} numberOfLines={1}>
                    {doc.title}
                  </Text>
                  <Text style={styles.recentDocDate}>
                    {formatDate(doc.createdAt)}
                  </Text>
                </View>
                <Feather name="chevron-right" size={16} color={Colors.textMuted} />
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.offWhite,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: Colors.white,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  statNumber: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: Colors.white,
  },
  statLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: "rgba(255,255,255,0.7)",
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  card: {
    width: "48%" as any,
    flexBasis: "48%",
    borderRadius: 16,
    overflow: "hidden",
    elevation: 3,
    ...(Platform.OS === "web"
      ? { boxShadow: "0px 2px 8px rgba(10, 22, 40, 0.1)" }
      : { shadowColor: "#0A1628", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 }),
  },
  cardGradient: {
    padding: 18,
    minHeight: 130,
    justifyContent: "flex-end",
  },
  cardIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  cardTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.white,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
  },
  recentSection: {
    marginTop: 24,
  },
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  recentTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.textPrimary,
  },
  recentViewAll: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.accent,
  },
  recentCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    elevation: 1,
    ...(Platform.OS === "web"
      ? { boxShadow: "0px 1px 2px rgba(10, 22, 40, 0.08)" }
      : { shadowColor: "#0A1628", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 2 }),
  },
  recentIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: Colors.offWhite,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  recentInfo: {
    flex: 1,
  },
  recentDocTitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  recentDocDate: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 1,
  },
});
