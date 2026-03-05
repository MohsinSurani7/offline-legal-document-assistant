import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Alert,
  Platform,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { saveDocument, getPreviewData, clearPreviewData } from "@/lib/storage";
import { generateAndSharePdf } from "@/lib/pdf";

function HtmlPreviewWeb({ html }: { html: string }) {
  const containerRef = useRef<View>(null);

  useEffect(() => {
    if (Platform.OS !== "web" || !containerRef.current) return;
    const node = containerRef.current as unknown as HTMLDivElement;
    node.innerHTML = "";
    const frame = globalThis.document.createElement("iframe");
    frame.srcdoc = html;
    frame.title = "Document Preview";
    frame.style.width = "100%";
    frame.style.height = "100%";
    frame.style.border = "none";
    node.appendChild(frame);
  }, [html]);

  if (Platform.OS !== "web") return null;
  return (
    <View
      ref={containerRef}
      style={{ height: 500, borderRadius: 8, overflow: "hidden", backgroundColor: "#fff" }}
    />
  );
}

function HtmlPreviewNative({ html }: { html: string }) {
  if (Platform.OS === "web") return null;

  const extractText = (source: string): string => {
    let cleaned = source.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "");
    cleaned = cleaned.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "");
    cleaned = cleaned.replace(/<h1[^>]*>(.*?)<\/h1>/gi, "\n━━━━━━━━━━━━━━━━━━━━━━\n$1\n━━━━━━━━━━━━━━━━━━━━━━\n");
    cleaned = cleaned.replace(/<h2[^>]*>(.*?)<\/h2>/gi, "\n▸ $1\n");
    cleaned = cleaned.replace(/<strong>(.*?)<\/strong>/gi, "$1");
    cleaned = cleaned.replace(/<br\s*\/?>/gi, "\n");
    cleaned = cleaned.replace(/<\/p>/gi, "\n");
    cleaned = cleaned.replace(/<\/div>/gi, "\n");
    cleaned = cleaned.replace(/<[^>]*>/g, "");
    cleaned = cleaned.replace(/&amp;/g, "&");
    cleaned = cleaned.replace(/&lt;/g, "<");
    cleaned = cleaned.replace(/&gt;/g, ">");
    cleaned = cleaned.replace(/&quot;/g, '"');
    cleaned = cleaned.replace(/&#39;/g, "'");
    cleaned = cleaned.replace(/&nbsp;/g, " ");
    cleaned = cleaned.replace(/\n{3,}/g, "\n\n");
    return cleaned.trim();
  };

  return (
    <Text style={styles.nativePreviewText}>{extractText(html)}</Text>
  );
}

export default function DocumentPreviewScreen() {
  const insets = useSafeAreaInsets();
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const [html, setHtml] = useState("");
  const [title, setTitle] = useState("Document");
  const [templateId, setTemplateId] = useState("unknown");
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      const data = await getPreviewData();
      if (data) {
        setHtml(data.html);
        setTitle(data.title);
        setTemplateId(data.templateId);
        setFormData(data.formData);
      }
      setLoading(false);
    }
    load();

    return () => {
      clearPreviewData();
    };
  }, []);

  async function handleSaveOnly() {
    if (!html.trim()) return;
    setSaving(true);
    try {
      await saveDocument({
        title,
        type: templateId,
        content: JSON.stringify(formData),
        htmlContent: html,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSaved(true);
      Alert.alert("Saved!", "Document saved to your history.", [
        { text: "OK" },
      ]);
    } catch (error) {
      Alert.alert("Error", "Failed to save document.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSharePdf() {
    if (!html.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await generateAndSharePdf(html, title);
  }

  if (loading) {
    return (
      <View style={styles.emptyContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!html.trim()) {
    return (
      <View style={styles.emptyContainer}>
        <Feather name="alert-circle" size={48} color={Colors.textMuted} />
        <Text style={styles.emptyText}>No document content to preview</Text>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            { opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: 100 + insets.bottom + webBottomInset },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <View style={styles.previewIconWrap}>
              <Feather name="file-text" size={18} color={Colors.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.previewTitle}>{title}</Text>
              <Text style={styles.previewDate}>
                {new Date().toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </Text>
            </View>
            {saved && (
              <View style={styles.savedBadge}>
                <Feather name="check" size={12} color={Colors.success} />
                <Text style={styles.savedBadgeText}>Saved</Text>
              </View>
            )}
          </View>
          <View style={styles.previewDivider} />

          {Platform.OS === "web" ? (
            <HtmlPreviewWeb html={html} />
          ) : (
            <HtmlPreviewNative html={html} />
          )}
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { paddingBottom: insets.bottom + webBottomInset + 12 },
        ]}
      >
        <Pressable
          style={({ pressed }) => [
            styles.saveOnlyButton,
            saved && styles.saveOnlyButtonDone,
            { opacity: pressed || saving ? 0.8 : 1 },
          ]}
          onPress={handleSaveOnly}
          disabled={saving || saved}
        >
          <Feather
            name={saved ? "check-circle" : "save"}
            size={18}
            color={saved ? Colors.success : Colors.primary}
          />
          <Text style={[styles.saveOnlyText, saved && styles.saveOnlyTextDone]}>
            {saving ? "Saving..." : saved ? "Saved" : "Save"}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.shareButton,
            { opacity: pressed ? 0.8 : 1 },
          ]}
          onPress={handleSharePdf}
        >
          <Feather name="download" size={18} color={Colors.white} />
          <Text style={styles.shareText}>Export PDF</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.offWhite,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  previewCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 16,
    elevation: 2,
    ...(Platform.OS === "web"
      ? { boxShadow: "0px 1px 4px rgba(10, 22, 40, 0.08)" }
      : { shadowColor: "#0A1628", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4 }),
  },
  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  previewIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  previewTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 17,
    color: Colors.textPrimary,
  },
  previewDate: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 1,
  },
  savedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(46, 204, 113, 0.1)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  savedBadgeText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: Colors.success,
  },
  previewDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginBottom: 16,
  },
  nativePreviewText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    gap: 10,
    padding: 16,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  saveOnlyButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  saveOnlyButtonDone: {
    borderColor: Colors.success,
    backgroundColor: "rgba(46, 204, 113, 0.05)",
  },
  saveOnlyText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.primary,
  },
  saveOnlyTextDone: {
    color: Colors.success,
  },
  shareButton: {
    flex: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 14,
  },
  shareText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.white,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
  },
  emptyText: {
    fontFamily: "Inter_500Medium",
    fontSize: 16,
    color: Colors.textMuted,
    textAlign: "center" as const,
  },
  backButton: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 8,
  },
  backButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.white,
  },
});
