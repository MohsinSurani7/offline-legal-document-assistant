import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { queryClient } from "@/lib/query-client";
import Colors from "@/constants/colors";

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: Colors.white,
        headerTitleStyle: {
          fontFamily: "Inter_600SemiBold",
          fontSize: 17,
        },
        contentStyle: { backgroundColor: Colors.offWhite },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="documents" options={{ title: "Legal Documents" }} />
      <Stack.Screen name="document-form" options={{ title: "Create Document" }} />
      <Stack.Screen name="document-preview" options={{ title: "Preview" }} />
      <Stack.Screen name="document-history" options={{ title: "Document History" }} />
      <Stack.Screen name="agreements" options={{ title: "Agreements" }} />
      <Stack.Screen name="applications" options={{ title: "Applications" }} />
      <Stack.Screen name="invoice" options={{ title: "Invoice Generator" }} />
      <Stack.Screen name="invoice-history" options={{ title: "Invoice History" }} />
      <Stack.Screen name="calculators" options={{ title: "Calculators" }} />
      <Stack.Screen name="calculator-detail" options={{ title: "Calculator" }} />
      <Stack.Screen name="legal-guide" options={{ title: "Legal Guide" }} />
      <Stack.Screen name="guide-section" options={{ title: "Guide" }} />
      <Stack.Screen name="settings" options={{ title: "Settings" }} />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView>
          <KeyboardProvider>
            <RootLayoutNav />
          </KeyboardProvider>
        </GestureHandlerRootView>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
