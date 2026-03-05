import React, { useState, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { documentTemplates } from "@/lib/templates";
import { saveDocument, setPreviewData } from "@/lib/storage";
import { generateAndSharePdf, previewPdf } from "@/lib/pdf";

export default function DocumentFormScreen() {
  const { templateId } = useLocalSearchParams<{ templateId: string }>();
  const insets = useSafeAreaInsets();
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const template = useMemo(
    () => documentTemplates.find((t) => t.id === templateId),
    [templateId]
  );

  const initialFormData = useMemo(() => {
    if (!template) return {};
    const data: Record<string, string> = {};
    const today = new Date();
    const todayStr = `${today.getDate().toString().padStart(2, "0")}/${(today.getMonth() + 1).toString().padStart(2, "0")}/${today.getFullYear()}`;
    template.fields.forEach((field) => {
      if (field.key.toLowerCase().includes("date") || field.key.toLowerCase().includes("Date")) {
        data[field.key] = todayStr;
      }
    });
    return data;
  }, [template]);

  const [formData, setFormData] = useState<Record<string, string>>(initialFormData);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  if (!template) {
    return (
      <View style={styles.emptyContainer}>
        <Feather name="alert-circle" size={48} color={Colors.textMuted} />
        <Text style={styles.emptyText}>Template not found</Text>
      </View>
    );
  }

  function validate(): boolean {
    const newErrors: Record<string, boolean> = {};
    let valid = true;
    template!.fields.forEach((field) => {
      if (field.required && !formData[field.key]?.trim()) {
        newErrors[field.key] = true;
        valid = false;
      }
    });
    setErrors(newErrors);
    return valid;
  }

  async function handlePreview() {
    if (!validate()) {
      Alert.alert("Missing Fields", "Please fill all required fields.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const html = template!.generateHtml(formData);
    await setPreviewData({
      html,
      title: template!.name,
      templateId: template!.id,
      formData,
    });
    router.push("/document-preview" as any);
  }

  async function handleSaveAndShare() {
    if (!validate()) {
      Alert.alert("Missing Fields", "Please fill all required fields.");
      return;
    }
    setSaving(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    try {
      const html = template!.generateHtml(formData);
      await saveDocument({
        title: template!.name,
        type: template!.id,
        content: JSON.stringify(formData),
        htmlContent: html,
      });
      await generateAndSharePdf(html, template!.name);
      Alert.alert("Success", "Document saved and PDF generated!");
    } catch (error) {
      Alert.alert("Error", "Failed to save document.");
    } finally {
      setSaving(false);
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
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.templateHeader}>
        <View style={styles.templateIconWrap}>
          <Feather name={template.icon as any} size={22} color={Colors.white} />
        </View>
        <Text style={styles.templateTitle}>{template.name}</Text>
      </View>

      {template.fields.map((field) => (
        <View key={field.key} style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>
            {field.label}
            {field.required ? " *" : ""}
          </Text>
          <TextInput
            style={[
              styles.input,
              field.multiline && styles.inputMultiline,
              errors[field.key] && styles.inputError,
            ]}
            placeholder={field.placeholder}
            placeholderTextColor={Colors.textMuted}
            value={formData[field.key] || ""}
            onChangeText={(text) => {
              setFormData((prev) => ({ ...prev, [field.key]: text }));
              if (errors[field.key]) {
                setErrors((prev) => ({ ...prev, [field.key]: false }));
              }
            }}
            multiline={field.multiline}
            numberOfLines={field.multiline ? 4 : 1}
            textAlignVertical={field.multiline ? "top" : "center"}
            keyboardType={field.keyboardType || "default"}
          />
          {errors[field.key] && (
            <Text style={styles.errorText}>This field is required</Text>
          )}
        </View>
      ))}

      <View style={styles.buttonRow}>
        <Pressable
          style={({ pressed }) => [
            styles.previewButton,
            { opacity: pressed ? 0.8 : 1 },
          ]}
          onPress={handlePreview}
        >
          <Feather name="eye" size={18} color={Colors.primary} />
          <Text style={styles.previewButtonText}>Preview</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.saveButton,
            { opacity: pressed || saving ? 0.8 : 1 },
          ]}
          onPress={handleSaveAndShare}
          disabled={saving}
        >
          <Feather name="share" size={18} color={Colors.white} />
          <Text style={styles.saveButtonText}>
            {saving ? "Saving..." : "Save & Share PDF"}
          </Text>
        </Pressable>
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
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  emptyText: {
    fontFamily: "Inter_500Medium",
    fontSize: 16,
    color: Colors.textMuted,
  },
  templateHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    gap: 12,
  },
  templateIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  templateTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: Colors.white,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.white,
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inputMultiline: {
    minHeight: 100,
    paddingTop: 14,
  },
  inputError: {
    borderColor: Colors.error,
  },
  errorText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.error,
    marginTop: 4,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  previewButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  previewButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.primary,
  },
  saveButton: {
    flex: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 16,
  },
  saveButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.white,
  },
});
