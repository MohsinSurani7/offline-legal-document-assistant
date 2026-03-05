# Legal Assistant - Offline Legal & Document App

## Overview
An offline legal document assistant built with Expo React Native. Allows users to create legal documents from structured form fields (auto-generated text), generate invoices with discount/tax logic, use financial calculators, and access legal guides - all without an internet connection.

## Architecture
- **Frontend**: Expo Router (file-based routing) with React Native
- **Backend**: Express server (port 5000) serving landing page and API
- **Storage**: AsyncStorage for local data persistence
- **PDF**: expo-print + expo-sharing for document generation and sharing

## Key Features
1. **Document Generator** - 7 legal document templates with structured form fields that auto-generate professional legal text. Templates: Rent Agreement, Sale Agreement, Affidavit, Job/FIR/Leave Applications, Freelance Contract. Includes form validation, date auto-fill, HTML preview, save confirmation, and PDF export/share.
2. **Invoice Generator** - Dynamic item entry, discount (percentage or flat amount toggle), tax %, auto-calculated subtotal/discount/tax/grand total with live preview, invoice history, confirmation before save, PDF export.
3. **Calculators** - Rent Increment, Commission, Profit, and Stamp Estimate with clear/calculate buttons and formatted results.
4. **Legal Guide** - Offline reference content with accordion UI: Tenant Rights, Property Rights, Basic Contracts, Business Registration.
5. **Settings** - Clear all data (with confirmation), export backup as JSON file.
6. **Home Screen** - Category grid, stats counters, recently generated documents section.

## File Structure
```
app/
  _layout.tsx              - Root layout with stack navigation
  index.tsx                - Home screen with category grid + recent docs
  documents.tsx            - Legal documents list
  agreements.tsx           - Agreements list
  applications.tsx         - Applications list
  document-form.tsx        - Document form with template fields + date auto-fill
  document-preview.tsx     - Document preview and share
  document-history.tsx     - Saved documents list
  invoice.tsx              - Invoice creator with discount/tax logic
  invoice-history.tsx      - Saved invoices list
  calculators.tsx          - Calculator list
  calculator-detail.tsx    - Individual calculator
  legal-guide.tsx          - Guide topics list
  guide-section.tsx        - Guide section with accordion items
  settings.tsx             - Settings and data management

lib/
  storage.ts               - AsyncStorage CRUD operations (with try/catch)
  templates.ts             - Document template definitions and HTML generators
  legal-guide.ts           - Legal guide content data
  pdf.ts                   - PDF generation and sharing utilities (platform-aware)
  query-client.ts          - React Query client configuration

constants/
  colors.ts                - Theme colors (Dark Blue + White + Gold accent)
```

## Theme
- Primary: #0A1628 (Dark Navy)
- Accent: #D4A853 (Gold)
- Background: #F5F6FA (Off White)

## Dependencies
- expo-print (PDF generation)
- expo-sharing (file sharing)
- expo-haptics (haptic feedback)
- expo-linear-gradient (gradient backgrounds)
- @react-native-async-storage/async-storage (local storage)
- react-native-reanimated (animations)
