import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
  Alert,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, router } from "expo-router";
import Colors from "@/constants/colors";
import { getDocuments, deleteDocument, setPreviewData, Document } from "@/lib/storage";
import { generateAndSharePdf } from "@/lib/pdf";

export default function DocumentHistoryScreen() {
  const insets = useSafeAreaInsets();
  const webBottomInset = Platform.OS === "web" ? 34 : 0;
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadDocuments();
    }, [])
  );

  async function loadDocuments() {
    setLoading(true);
    const docs = await getDocuments();
    setDocuments(docs);
    setLoading(false);
  }

  async function handleDelete(id: string) {
    Alert.alert("Delete Document", "Are you sure you want to delete this document?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await deleteDocument(id);
          await loadDocuments();
        },
      },
    ]);
  }

  async function handleView(doc: Document) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    let formData = {};
    try {
      formData = JSON.parse(doc.content);
    } catch {}
    await setPreviewData({
      html: doc.htmlContent,
      title: doc.title,
      templateId: doc.type,
      formData: formData as Record<string, string>,
    });
    router.push("/document-preview" as any);
  }

  async function handleShare(doc: Document) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await generateAndSharePdf(doc.htmlContent, doc.title);
  }

  function formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function getTypeIcon(type: string): string {
    const map: Record<string, string> = {
      rent_agreement: "home",
      sale_agreement: "file-text",
      affidavit: "shield",
      freelance_contract: "edit-3",
      job_application: "briefcase",
      fir_application: "alert-triangle",
      leave_application: "calendar",
    };
    return map[type] || "file-text";
  }

  function renderItem({ item }: { item: Document }) {
    return (
      <Pressable
        style={({ pressed }) => [styles.card, { opacity: pressed ? 0.9 : 1 }]}
        onPress={() => handleView(item)}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardIcon}>
            <Feather name={getTypeIcon(item.type) as any} size={18} color={Colors.primary} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.cardDate}>{formatDate(item.createdAt)}</Text>
          </View>
        </View>
        <View style={styles.cardActions}>
          <Pressable
            onPress={() => handleShare(item)}
            style={({ pressed }) => [
              styles.actionButton,
              styles.shareAction,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Feather name="download" size={15} color={Colors.primary} />
          </Pressable>
          <Pressable
            onPress={() => handleDelete(item.id)}
            style={({ pressed }) => [
              styles.actionButton,
              styles.deleteAction,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Feather name="trash-2" size={15} color={Colors.error} />
          </Pressable>
        </View>
      </Pressable>
    );
  }

  return (
    <View style={styles.container}>
      {documents.length > 0 && (
        <View style={styles.countBar}>
          <Text style={styles.countText}>
            {documents.length} document{documents.length !== 1 ? "s" : ""}
          </Text>
        </View>
      )}
      <FlatList
        data={documents}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + webBottomInset + 20 },
          documents.length === 0 && styles.emptyList,
        ]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={documents.length > 0}
        ListEmptyComponent={
          loading ? null : (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconWrap}>
                <Feather name="file" size={32} color={Colors.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>No Documents Yet</Text>
              <Text style={styles.emptyText}>
                Create a document from the home screen and save it to see it here
              </Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.offWhite,
  },
  countBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  countText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.textMuted,
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
  },
  emptyList: {
    flex: 1,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 2,
    ...(Platform.OS === "web"
      ? { boxShadow: "0px 1px 4px rgba(10, 22, 40, 0.08)" }
      : { shadowColor: "#0A1628", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4 }),
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  cardIcon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: Colors.offWhite,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.textPrimary,
  },
  cardDate: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 3,
  },
  cardActions: {
    flexDirection: "row",
    gap: 6,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  shareAction: {
    backgroundColor: "rgba(10, 22, 40, 0.06)",
  },
  deleteAction: {
    backgroundColor: "rgba(231, 76, 60, 0.08)",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 40,
  },
  emptyIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: Colors.offWhite,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: Colors.textPrimary,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: "center" as const,
    lineHeight: 20,
  },
});
