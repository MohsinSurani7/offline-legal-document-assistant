import { Platform, Alert } from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

export async function generateAndSharePdf(html: string, title: string): Promise<void> {
  try {
    if (Platform.OS === "web") {
      await Print.printAsync({ html });
      return;
    }

    const { uri } = await Print.printToFileAsync({
      html,
      base64: false,
    });

    const isAvailable = await Sharing.isAvailableAsync();
    if (isAvailable) {
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: `Share ${title}`,
        UTI: "com.adobe.pdf",
      });
    } else {
      Alert.alert("PDF Generated", "PDF has been saved to your device.");
    }
  } catch (error) {
    console.error("PDF generation error:", error);
    Alert.alert("Error", "Failed to generate PDF. Please try again.");
  }
}

export async function previewPdf(html: string): Promise<void> {
  try {
    await Print.printAsync({ html });
  } catch (error) {
    console.error("PDF preview error:", error);
    Alert.alert("Error", "Failed to preview document.");
  }
}
