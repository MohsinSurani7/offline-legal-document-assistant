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
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { saveInvoice, InvoiceItem } from "@/lib/storage";
import { generateAndSharePdf } from "@/lib/pdf";

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function formatCurrency(value: number): string {
  return value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getTodayDate(): string {
  return new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function InvoiceScreen() {
  const insets = useSafeAreaInsets();
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const [clientName, setClientName] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState(
    `INV-${Date.now().toString().slice(-6)}`
  );
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: generateId(), description: "", quantity: 1, rate: 0, amount: 0 },
  ]);
  const [taxPercent, setTaxPercent] = useState("");
  const [discountValue, setDiscountValue] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "flat">("percent");
  const [saving, setSaving] = useState(false);

  function addItem() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setItems((prev) => [
      ...prev,
      { id: generateId(), description: "", quantity: 1, rate: 0, amount: 0 },
    ]);
  }

  function removeItem(id: string) {
    if (items.length <= 1) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function updateItem(id: string, field: string, value: string) {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, [field]: value };
        if (field === "quantity" || field === "rate") {
          const qty =
            field === "quantity" ? parseFloat(value) || 0 : item.quantity;
          const rate = field === "rate" ? parseFloat(value) || 0 : item.rate;
          updated.quantity = qty;
          updated.rate = rate;
          updated.amount = qty * rate;
        }
        return updated;
      })
    );
  }

  const calculations = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const discountNum = parseFloat(discountValue) || 0;
    let discountAmount = 0;
    if (discountType === "percent") {
      discountAmount = subtotal * (discountNum / 100);
    } else {
      discountAmount = discountNum;
    }
    discountAmount = Math.min(discountAmount, subtotal);
    const afterDiscount = Math.max(subtotal - discountAmount, 0);
    const taxNum = parseFloat(taxPercent) || 0;
    const taxAmount = afterDiscount * (taxNum / 100);
    const grandTotal = afterDiscount + taxAmount;

    return {
      subtotal,
      discountAmount,
      afterDiscount,
      taxAmount,
      grandTotal,
      taxNum,
      discountNum,
    };
  }, [items, discountValue, discountType, taxPercent]);

  function generateInvoiceHtml(): string {
    const { subtotal, discountAmount, taxAmount, grandTotal, taxNum } = calculations;
    return `<html><head><style>
      body { font-family: Arial, sans-serif; padding: 30px; color: #1a1a1a; }
      .header { display: flex; justify-content: space-between; margin-bottom: 30px; }
      h1 { color: #0A1628; font-size: 28px; margin: 0; }
      .invoice-info { text-align: right; }
      .client { margin-bottom: 30px; }
      .client h3 { color: #0A1628; margin-bottom: 5px; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
      th { background: #0A1628; color: white; padding: 10px; text-align: left; font-size: 13px; }
      td { padding: 10px; border-bottom: 1px solid #e0e0e0; font-size: 13px; }
      .totals { text-align: right; margin-top: 20px; }
      .totals p { margin: 5px 0; font-size: 14px; }
      .total-line { font-size: 18px; font-weight: bold; color: #0A1628; border-top: 2px solid #0A1628; padding-top: 8px; margin-top: 8px; }
      .discount { color: #E74C3C; }
    </style></head><body>
      <div class="header">
        <h1>INVOICE</h1>
        <div class="invoice-info">
          <p><strong>${invoiceNumber}</strong></p>
          <p>Date: ${getTodayDate()}</p>
        </div>
      </div>
      <div class="client">
        <h3>Bill To:</h3>
        <p>${clientName}</p>
        <p>${clientAddress.replace(/\n/g, "<br>")}</p>
      </div>
      <table>
        <tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr>
        ${items
          .filter((i) => i.description)
          .map(
            (i) =>
              `<tr><td>${i.description}</td><td>${i.quantity}</td><td>${formatCurrency(i.rate)}</td><td>${formatCurrency(i.amount)}</td></tr>`
          )
          .join("")}
      </table>
      <div class="totals">
        <p>Subtotal: ${formatCurrency(subtotal)}</p>
        ${discountAmount > 0 ? `<p class="discount">Discount${discountType === "percent" ? ` (${discountValue}%)` : ""}: -${formatCurrency(discountAmount)}</p>` : ""}
        ${taxNum > 0 ? `<p>Tax (${taxPercent}%): ${formatCurrency(taxAmount)}</p>` : ""}
        <p class="total-line">Grand Total: ${formatCurrency(grandTotal)}</p>
      </div>
    </body></html>`;
  }

  async function handleSaveAndShare() {
    if (!clientName.trim()) {
      Alert.alert("Missing Info", "Please enter the client name.");
      return;
    }
    if (!items.some((i) => i.description.trim())) {
      Alert.alert("Missing Info", "Please add at least one item with a description.");
      return;
    }

    Alert.alert(
      "Confirm Save",
      `Save invoice for ${clientName}?\nGrand Total: ${formatCurrency(calculations.grandTotal)}`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Save & Share",
          onPress: async () => {
            setSaving(true);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            try {
              const html = generateInvoiceHtml();
              await saveInvoice({
                clientName,
                clientAddress,
                invoiceNumber,
                items,
                subtotal: calculations.subtotal,
                taxPercent: parseFloat(taxPercent) || 0,
                taxAmount: calculations.taxAmount,
                total: calculations.grandTotal,
              });
              await generateAndSharePdf(html, `Invoice-${invoiceNumber}`);
            } catch (error) {
              Alert.alert("Error", "Failed to save invoice.");
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: 100 + insets.bottom + webBottomInset },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.dateBar}>
          <Feather name="calendar" size={14} color={Colors.textSecondary} />
          <Text style={styles.dateText}>{getTodayDate()}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Client Details</Text>
          <TextInput
            style={styles.input}
            placeholder="Client Name *"
            placeholderTextColor={Colors.textMuted}
            value={clientName}
            onChangeText={setClientName}
          />
          <TextInput
            style={[styles.input, styles.inputMultiline]}
            placeholder="Client Address"
            placeholderTextColor={Colors.textMuted}
            value={clientAddress}
            onChangeText={setClientAddress}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
          <TextInput
            style={styles.input}
            placeholder="Invoice Number"
            placeholderTextColor={Colors.textMuted}
            value={invoiceNumber}
            onChangeText={setInvoiceNumber}
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Items</Text>
            <Pressable
              onPress={addItem}
              style={({ pressed }) => [
                styles.addItemButton,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Feather name="plus" size={16} color={Colors.white} />
              <Text style={styles.addItemText}>Add</Text>
            </Pressable>
          </View>

          {items.map((item, idx) => (
            <View key={item.id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemNumber}>Item {idx + 1}</Text>
                {items.length > 1 && (
                  <Pressable
                    onPress={() => removeItem(item.id)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  >
                    <Feather name="x" size={18} color={Colors.error} />
                  </Pressable>
                )}
              </View>
              <TextInput
                style={styles.input}
                placeholder="Description"
                placeholderTextColor={Colors.textMuted}
                value={item.description}
                onChangeText={(v) => updateItem(item.id, "description", v)}
              />
              <View style={styles.itemRow}>
                <View style={styles.itemField}>
                  <Text style={styles.itemFieldLabel}>Qty</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="1"
                    placeholderTextColor={Colors.textMuted}
                    value={item.quantity ? item.quantity.toString() : ""}
                    onChangeText={(v) => updateItem(item.id, "quantity", v)}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.itemField}>
                  <Text style={styles.itemFieldLabel}>Rate</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0.00"
                    placeholderTextColor={Colors.textMuted}
                    value={item.rate ? item.rate.toString() : ""}
                    onChangeText={(v) => updateItem(item.id, "rate", v)}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.itemField}>
                  <Text style={styles.itemFieldLabel}>Amount</Text>
                  <View style={styles.amountDisplay}>
                    <Text style={styles.amountText}>
                      {formatCurrency(item.amount)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Discount</Text>
          <View style={styles.discountRow}>
            <View style={styles.discountToggle}>
              <Pressable
                style={[
                  styles.toggleButton,
                  discountType === "percent" && styles.toggleButtonActive,
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setDiscountType("percent");
                }}
              >
                <Feather
                  name="percent"
                  size={14}
                  color={discountType === "percent" ? Colors.white : Colors.textSecondary}
                />
              </Pressable>
              <Pressable
                style={[
                  styles.toggleButton,
                  discountType === "flat" && styles.toggleButtonActive,
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setDiscountType("flat");
                }}
              >
                <Text
                  style={[
                    styles.toggleText,
                    discountType === "flat" && styles.toggleTextActive,
                  ]}
                >
                  Flat
                </Text>
              </Pressable>
            </View>
            <TextInput
              style={[styles.input, styles.discountInput]}
              placeholder={discountType === "percent" ? "Discount %" : "Discount Amount"}
              placeholderTextColor={Colors.textMuted}
              value={discountValue}
              onChangeText={setDiscountValue}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tax</Text>
          <TextInput
            style={styles.input}
            placeholder="Tax % (optional)"
            placeholderTextColor={Colors.textMuted}
            value={taxPercent}
            onChangeText={setTaxPercent}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.totalsCard}>
          <Text style={styles.totalsTitle}>Invoice Summary</Text>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>{formatCurrency(calculations.subtotal)}</Text>
          </View>
          {calculations.discountAmount > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.discountLabel}>
                Discount{discountType === "percent" ? ` (${discountValue}%)` : " (Flat)"}
              </Text>
              <Text style={styles.discountValue}>
                -{formatCurrency(calculations.discountAmount)}
              </Text>
            </View>
          )}
          {calculations.discountAmount > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>After Discount</Text>
              <Text style={styles.totalValue}>{formatCurrency(calculations.afterDiscount)}</Text>
            </View>
          )}
          {calculations.taxAmount > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Tax ({taxPercent}%)</Text>
              <Text style={styles.totalValue}>{formatCurrency(calculations.taxAmount)}</Text>
            </View>
          )}
          <View style={styles.totalDivider} />
          <View style={styles.totalRow}>
            <Text style={styles.grandTotalLabel}>Grand Total</Text>
            <Text style={styles.grandTotalValue}>{formatCurrency(calculations.grandTotal)}</Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.historyLink,
            { opacity: pressed ? 0.8 : 1 },
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/invoice-history" as any);
          }}
        >
          <Feather name="clock" size={16} color={Colors.primary} />
          <Text style={styles.historyLinkText}>View Invoice History</Text>
        </Pressable>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { paddingBottom: insets.bottom + webBottomInset + 12 },
        ]}
      >
        <Pressable
          style={({ pressed }) => [
            styles.saveButton,
            { opacity: pressed || saving ? 0.8 : 1 },
          ]}
          onPress={handleSaveAndShare}
          disabled={saving}
        >
          <Feather name="share" size={18} color={Colors.white} />
          <Text style={styles.saveText}>
            {saving ? "Saving..." : "Save & Share PDF"}
          </Text>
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
  content: {
    padding: 16,
  },
  dateBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.white,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dateText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.textSecondary,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
    marginBottom: 10,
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
    marginBottom: 10,
  },
  inputMultiline: {
    minHeight: 70,
    paddingTop: 14,
  },
  addItemButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  addItemText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.white,
  },
  itemCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  itemNumber: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  itemRow: {
    flexDirection: "row",
    gap: 8,
  },
  itemField: {
    flex: 1,
  },
  itemFieldLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginBottom: 4,
  },
  amountDisplay: {
    backgroundColor: Colors.offWhite,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
  },
  amountText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.primary,
  },
  discountRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
  },
  discountToggle: {
    flexDirection: "row",
    backgroundColor: Colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  toggleButton: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleButtonActive: {
    backgroundColor: Colors.primary,
  },
  toggleText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  toggleTextActive: {
    color: Colors.white,
  },
  discountInput: {
    flex: 1,
  },
  totalsCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 18,
    elevation: 2,
    ...(Platform.OS === "web"
      ? { boxShadow: "0px 1px 4px rgba(10, 22, 40, 0.08)" }
      : { shadowColor: "#0A1628", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4 }),
    marginBottom: 16,
  },
  totalsTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.primary,
    marginBottom: 14,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  totalLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  totalValue: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  discountLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.error,
  },
  discountValue: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.error,
  },
  totalDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 8,
  },
  grandTotalLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: Colors.primary,
  },
  grandTotalValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: Colors.primary,
  },
  historyLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
  },
  historyLinkText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.primary,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 16,
  },
  saveText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.white,
  },
});
