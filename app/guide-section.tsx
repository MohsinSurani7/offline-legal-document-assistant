import React, { useState, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  Platform,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  withTiming,
  useSharedValue,
} from "react-native-reanimated";
import Colors from "@/constants/colors";
import { legalGuideData, GuideItem } from "@/lib/legal-guide";

function AccordionItem({ item, index }: { item: GuideItem; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const height = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    maxHeight: withTiming(expanded ? 500 : 0, { duration: 250 }),
    opacity: withTiming(expanded ? 1 : 0, { duration: 200 }),
  }));

  return (
    <View style={styles.accordionItem}>
      <Pressable
        style={styles.accordionHeader}
        onPress={() => setExpanded(!expanded)}
      >
        <View style={styles.accordionNumber}>
          <Text style={styles.accordionNumberText}>{index + 1}</Text>
        </View>
        <Text style={styles.accordionTitle}>{item.title}</Text>
        <Feather
          name={expanded ? "chevron-up" : "chevron-down"}
          size={18}
          color={Colors.textMuted}
        />
      </Pressable>
      <Animated.View style={[styles.accordionBody, animatedStyle]}>
        <Text style={styles.accordionText}>{item.body}</Text>
      </Animated.View>
    </View>
  );
}

export default function GuideSectionScreen() {
  const { sectionId } = useLocalSearchParams<{ sectionId: string }>();
  const insets = useSafeAreaInsets();
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const section = useMemo(
    () => legalGuideData.find((s) => s.id === sectionId),
    [sectionId]
  );

  if (!section) {
    return (
      <View style={styles.emptyContainer}>
        <Feather name="alert-circle" size={48} color={Colors.textMuted} />
        <Text style={styles.emptyText}>Section not found</Text>
      </View>
    );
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
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Feather name={section.icon as any} size={22} color={Colors.white} />
        </View>
        <Text style={styles.headerTitle}>{section.title}</Text>
      </View>

      {section.content.map((item, idx) => (
        <AccordionItem key={idx} item={item} index={idx} />
      ))}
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    gap: 12,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: Colors.white,
  },
  accordionItem: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    marginBottom: 10,
    overflow: "hidden",
    elevation: 2,
    ...(Platform.OS === "web"
      ? { boxShadow: "0px 1px 4px rgba(10, 22, 40, 0.08)" }
      : { shadowColor: "#0A1628", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4 }),
  },
  accordionHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  accordionNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  accordionNumberText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.white,
  },
  accordionTitle: {
    flex: 1,
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.textPrimary,
  },
  accordionBody: {
    overflow: "hidden",
  },
  accordionText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 0,
  },
});
