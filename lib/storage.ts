import AsyncStorage from "@react-native-async-storage/async-storage";

export interface Document {
  id: string;
  title: string;
  type: string;
  content: string;
  htmlContent: string;
  createdAt: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface Invoice {
  id: string;
  clientName: string;
  clientAddress: string;
  invoiceNumber: string;
  items: InvoiceItem[];
  subtotal: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
  createdAt: string;
}

export interface AppSettings {
  language: "en" | "ur";
}

const KEYS = {
  DOCUMENTS: "legal_documents",
  INVOICES: "legal_invoices",
  SETTINGS: "legal_settings",
};

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export async function getDocuments(): Promise<Document[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.DOCUMENTS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveDocument(doc: Omit<Document, "id" | "createdAt">): Promise<Document> {
  const docs = await getDocuments();
  const newDoc: Document = {
    ...doc,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  docs.unshift(newDoc);
  await AsyncStorage.setItem(KEYS.DOCUMENTS, JSON.stringify(docs));
  return newDoc;
}

export async function deleteDocument(id: string): Promise<void> {
  const docs = await getDocuments();
  const filtered = docs.filter((d) => d.id !== id);
  await AsyncStorage.setItem(KEYS.DOCUMENTS, JSON.stringify(filtered));
}

export async function getInvoices(): Promise<Invoice[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.INVOICES);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveInvoice(inv: Omit<Invoice, "id" | "createdAt">): Promise<Invoice> {
  const invoices = await getInvoices();
  const newInv: Invoice = {
    ...inv,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  invoices.unshift(newInv);
  await AsyncStorage.setItem(KEYS.INVOICES, JSON.stringify(invoices));
  return newInv;
}

export async function deleteInvoice(id: string): Promise<void> {
  const invoices = await getInvoices();
  const filtered = invoices.filter((i) => i.id !== id);
  await AsyncStorage.setItem(KEYS.INVOICES, JSON.stringify(filtered));
}

export async function getSettings(): Promise<AppSettings> {
  try {
    const data = await AsyncStorage.getItem(KEYS.SETTINGS);
    return data ? JSON.parse(data) : { language: "en" };
  } catch {
    return { language: "en" };
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export async function clearAllData(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.DOCUMENTS, KEYS.INVOICES]);
}

export async function exportBackup(): Promise<string> {
  const documents = await getDocuments();
  const invoices = await getInvoices();
  const settings = await getSettings();
  return JSON.stringify({ documents, invoices, settings, exportedAt: new Date().toISOString() }, null, 2);
}

export async function importBackup(jsonString: string): Promise<void> {
  const data = JSON.parse(jsonString);
  if (data.documents) {
    await AsyncStorage.setItem(KEYS.DOCUMENTS, JSON.stringify(data.documents));
  }
  if (data.invoices) {
    await AsyncStorage.setItem(KEYS.INVOICES, JSON.stringify(data.invoices));
  }
  if (data.settings) {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(data.settings));
  }
}

export async function getDocumentCount(): Promise<number> {
  const docs = await getDocuments();
  return docs.length;
}

export async function getInvoiceCount(): Promise<number> {
  const invoices = await getInvoices();
  return invoices.length;
}

const PREVIEW_KEY = "temp_preview_data";

export interface PreviewData {
  html: string;
  title: string;
  templateId: string;
  formData: Record<string, string>;
}

export async function setPreviewData(data: PreviewData): Promise<void> {
  try {
    await AsyncStorage.setItem(PREVIEW_KEY, JSON.stringify(data));
  } catch {
  }
}

export async function getPreviewData(): Promise<PreviewData | null> {
  try {
    const raw = await AsyncStorage.getItem(PREVIEW_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function clearPreviewData(): Promise<void> {
  try {
    await AsyncStorage.removeItem(PREVIEW_KEY);
  } catch {
  }
}
