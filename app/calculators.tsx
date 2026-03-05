import React from "react";
import { StyleSheet, Text, View, Pressable, ScrollView, Platform } from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";

const calculators = [
  {
    id: "rent_increment",
    name: "Rent Increment",
    description: "Calculate rent increase over time",
    icon: "trending-up",
    color: "#0A1628",
  },
  {
    id: "commission",
    name: "Commission",
    description: "Calculate sales commission",
    icon: "percent",
    color: "#1B4D3E",
  },
  {
    id: "profit",
    name: "Profit",
    description: "Calculate profit margin",
    icon: "bar-chart-2",
    color: "#2E1B4A",
  },
  {
    id: "stamp_estimate",
    name: "Stamp Estimate",
    description: "Estimate stamp duty cost",
    icon: "file-plus",
    color: "#4A3B1B",
  },
];

export default function CalculatorsScreen() {
  const insets = useSafeAreaInsets();
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  function handleSelect(calcId: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/calculator-detail", params: { calcId } } as any);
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
      <Text style={styles.sectionTitle}>Select Calculator</Text>
      {calculators.map((calc) => (
        <Pressable
          key={calc.id}
          style={({ pressed }) => [
            styles.card,
            { transform: [{ scale: pressed ? 0.98 : 1 }] },
          ]}
          onPress={() => handleSelect(calc.id)}
        >
          <View style={[styles.cardIcon, { backgroundColor: calc.color }]}>
            <Feather name={calc.icon as any} size={20} color={Colors.white} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{calc.name}</Text>
            <Text style={styles.cardDesc}>{calc.description}</Text>
          </View>
          <Feather name="chevron-right" size={20} color={Colors.textMuted} />
        </Pressable>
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
  cardDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
  },
});
