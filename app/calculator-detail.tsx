import React, { useState, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  ScrollView,
  Platform,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";

interface CalcConfig {
  title: string;
  icon: string;
  fields: { key: string; label: string; placeholder: string }[];
  calculate: (values: Record<string, string>) => { label: string; value: string }[];
}

const calculatorConfigs: Record<string, CalcConfig> = {
  rent_increment: {
    title: "Rent Increment Calculator",
    icon: "trending-up",
    fields: [
      { key: "currentRent", label: "Current Monthly Rent", placeholder: "e.g., 10000" },
      { key: "incrementPercent", label: "Annual Increment (%)", placeholder: "e.g., 10" },
      { key: "years", label: "Number of Years", placeholder: "e.g., 5" },
    ],
    calculate: (v) => {
      const rent = parseFloat(v.currentRent) || 0;
      const pct = parseFloat(v.incrementPercent) || 0;
      const years = parseInt(v.years) || 0;
      const results: { label: string; value: string }[] = [];
      let current = rent;
      for (let i = 1; i <= years; i++) {
        current = current * (1 + pct / 100);
        results.push({
          label: `Year ${i} Rent`,
          value: current.toFixed(2),
        });
      }
      if (years > 0) {
        const totalIncrease = current - rent;
        results.push({
          label: "Total Increase",
          value: totalIncrease.toFixed(2),
        });
        results.push({
          label: `Final Rent (Year ${years})`,
          value: current.toFixed(2),
        });
      }
      return results;
    },
  },
  commission: {
    title: "Commission Calculator",
    icon: "percent",
    fields: [
      { key: "saleAmount", label: "Sale Amount", placeholder: "e.g., 500000" },
      { key: "commissionRate", label: "Commission Rate (%)", placeholder: "e.g., 5" },
      { key: "bonusThreshold", label: "Bonus Threshold (optional)", placeholder: "e.g., 100000" },
      { key: "bonusRate", label: "Bonus Rate % (optional)", placeholder: "e.g., 2" },
    ],
    calculate: (v) => {
      const sale = parseFloat(v.saleAmount) || 0;
      const rate = parseFloat(v.commissionRate) || 0;
      const threshold = parseFloat(v.bonusThreshold) || 0;
      const bonusRate = parseFloat(v.bonusRate) || 0;

      const commission = sale * (rate / 100);
      const bonus = sale > threshold && threshold > 0 ? (sale - threshold) * (bonusRate / 100) : 0;
      const total = commission + bonus;

      const results = [
        { label: "Base Commission", value: commission.toFixed(2) },
      ];
      if (bonus > 0) {
        results.push({ label: "Bonus Commission", value: bonus.toFixed(2) });
      }
      results.push({ label: "Total Earnings", value: total.toFixed(2) });
      return results;
    },
  },
  profit: {
    title: "Profit Calculator",
    icon: "bar-chart-2",
    fields: [
      { key: "costPrice", label: "Cost Price", placeholder: "e.g., 50000" },
      { key: "sellingPrice", label: "Selling Price", placeholder: "e.g., 75000" },
      { key: "additionalCosts", label: "Additional Costs (optional)", placeholder: "e.g., 5000" },
    ],
    calculate: (v) => {
      const cost = parseFloat(v.costPrice) || 0;
      const selling = parseFloat(v.sellingPrice) || 0;
      const additional = parseFloat(v.additionalCosts) || 0;
      const totalCost = cost + additional;
      const profit = selling - totalCost;
      const margin = selling > 0 ? (profit / selling) * 100 : 0;
      const markup = totalCost > 0 ? (profit / totalCost) * 100 : 0;

      return [
        { label: "Total Cost", value: totalCost.toFixed(2) },
        { label: "Profit/Loss", value: profit.toFixed(2) },
        { label: "Profit Margin", value: `${margin.toFixed(1)}%` },
        { label: "Markup", value: `${markup.toFixed(1)}%` },
      ];
    },
  },
  stamp_estimate: {
    title: "Stamp Duty Estimator",
    icon: "file-plus",
    fields: [
      { key: "propertyValue", label: "Property Value", placeholder: "e.g., 5000000" },
      { key: "stampRate", label: "Stamp Duty Rate (%)", placeholder: "e.g., 6" },
      { key: "registrationRate", label: "Registration Fee (%)", placeholder: "e.g., 1" },
    ],
    calculate: (v) => {
      const value = parseFloat(v.propertyValue) || 0;
      const stampRate = parseFloat(v.stampRate) || 0;
      const regRate = parseFloat(v.registrationRate) || 0;

      const stampDuty = value * (stampRate / 100);
      const regFee = value * (regRate / 100);
      const total = stampDuty + regFee;

      return [
        { label: "Property Value", value: value.toFixed(2) },
        { label: `Stamp Duty (${stampRate}%)`, value: stampDuty.toFixed(2) },
        { label: `Registration Fee (${regRate}%)`, value: regFee.toFixed(2) },
        { label: "Total Cost", value: total.toFixed(2) },
      ];
    },
  },
};

export default function CalculatorDetailScreen() {
  const { calcId } = useLocalSearchParams<{ calcId: string }>();
  const insets = useSafeAreaInsets();
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const config = calculatorConfigs[calcId || ""];
  const [values, setValues] = useState<Record<string, string>>({});
  const [results, setResults] = useState<{ label: string; value: string }[]>([]);

  if (!config) {
    return (
      <View style={styles.emptyContainer}>
        <Feather name="alert-circle" size={48} color={Colors.textMuted} />
        <Text style={styles.emptyText}>Calculator not found</Text>
      </View>
    );
  }

  function handleCalculate() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const result = config.calculate(values);
    setResults(result);
  }

  function handleClear() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setValues({});
    setResults([]);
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
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Feather name={config.icon as any} size={22} color={Colors.white} />
        </View>
        <Text style={styles.headerTitle}>{config.title}</Text>
      </View>

      {config.fields.map((field) => (
        <View key={field.key} style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>{field.label}</Text>
          <TextInput
            style={styles.input}
            placeholder={field.placeholder}
            placeholderTextColor={Colors.textMuted}
            value={values[field.key] || ""}
            onChangeText={(text) =>
              setValues((prev) => ({ ...prev, [field.key]: text }))
            }
            keyboardType="numeric"
          />
        </View>
      ))}

      <View style={styles.buttonRow}>
        <Pressable
          style={({ pressed }) => [
            styles.clearButton,
            { opacity: pressed ? 0.8 : 1 },
          ]}
          onPress={handleClear}
        >
          <Text style={styles.clearText}>Clear</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.calcButton,
            { opacity: pressed ? 0.8 : 1 },
          ]}
          onPress={handleCalculate}
        >
          <Feather name="zap" size={18} color={Colors.white} />
          <Text style={styles.calcText}>Calculate</Text>
        </Pressable>
      </View>

      {results.length > 0 && (
        <View style={styles.resultsCard}>
          <Text style={styles.resultsTitle}>Results</Text>
          {results.map((r, i) => (
            <View
              key={i}
              style={[
                styles.resultRow,
                i === results.length - 1 && styles.resultRowLast,
              ]}
            >
              <Text style={styles.resultLabel}>{r.label}</Text>
              <Text
                style={[
                  styles.resultValue,
                  i === results.length - 1 && styles.resultValueHighlight,
                ]}
              >
                {r.value}
              </Text>
            </View>
          ))}
        </View>
      )}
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
    marginBottom: 20,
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
    fontSize: 17,
    color: Colors.white,
  },
  fieldGroup: {
    marginBottom: 14,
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
  buttonRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
    marginBottom: 20,
  },
  clearButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  clearText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: Colors.textSecondary,
  },
  calcButton: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 14,
  },
  calcText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.white,
  },
  resultsCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 18,
    elevation: 2,
    ...(Platform.OS === "web"
      ? { boxShadow: "0px 1px 4px rgba(10, 22, 40, 0.08)" }
      : { shadowColor: "#0A1628", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4 }),
  },
  resultsTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.primary,
    marginBottom: 14,
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  resultRowLast: {
    borderBottomWidth: 0,
    paddingTop: 12,
    borderTopWidth: 2,
    borderTopColor: Colors.primary,
    marginTop: 4,
  },
  resultLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  resultValue: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  resultValueHighlight: {
    fontSize: 18,
    color: Colors.primary,
    fontFamily: "Inter_700Bold",
  },
});
