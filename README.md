# Frisch & Stark – Protein- & Ballaststoffküche

Mobile-first Web-App (PWA) mit React, TypeScript, Vite und Tailwind CSS zur Unterstützung einer gesunden, protein- und ballaststoffreichen Alltagsküche – reduziert, kontrastreich und optimiert für die Smartphone-Nutzung.

**Live-App (GitHub Pages):** https://ulisbots.github.io/mampfen/

---

## Funktionen

- **Tagesziel (`Ziel` – Start-Tab):**
  - Kompakter Header mit Tageswechsel und direkter *Ziele*-Abkürzung sowie **4 einheitlichen Fortschrittsbalken** direkt im Blickfeld: Protein, Ballaststoffe, Kalorien und **Wasser** (mit `− / + 1 Glas` direkt am Balken).
  - **7-Tage-Übersicht** mit Umschalter für alle 4 Metriken (*Protein · Ballastst. · kcal · Wasser*).
- **Mahlzeiten (`Essen`):**
  - Kompakte **2-spaltige 1-Tap-Schnelleingabe** mit mehrzeiligen Produktnamen – selbstständig erweiterbar, bearbeitbar, löschbar und auf Standards zurücksetzbar.
  - Einklappbare **hybride Suche (50 App-Rezepte + 28 Offline-Grundlebensmittel + Open Food Facts API)** inklusive **Live-Umrechnung** auf die eingegebene Menge (g/ml).
  - Sofort sichtbares Tagesprotokoll mit Direktlink zum Rezept und **„Rückgängig“**-Aktion im Toast beim Entfernen.
- **Rezepte entdecken (`Rezepte`) & Kochmodus:**
  - 50 kuratierte, nährwertgeprüfte Rezepte (12 Frühstücke, 26 Hauptgerichte, 12 Snacks) direkt über Suche, Filter-Reihenfolge `Favoriten → Frühstück → Hauptgericht → Snack → Alle` (mit **Smart Default**) und kompakt einklappbare *Zeit- & Sortierfilter*.
  - Ausklappbarer, **dauerhaft gespeicherter 1 / 4 / 7-Tage-Planer** (`localStorage`) mit Startdatum, Tausch-Funktion pro Tag, 1-Tap-Buchen einzelner geplanter Mahlzeiten und 1-Tap-Übernahme auf die Einkaufsliste.
  - Rezeptdetail mit Portionsrechner (1–4), **Heute/Gestern**-Wahl beim Buchen, Vorkoch-Tipps sowie **Schritt-für-Schritt-Kochmodus** mit großer Schrift, automatischem **Koch-Timer** und **Screen Wake Lock**.
- **Einkaufsliste (`Einkauf`):**
  - **Content First:** Die nach 5 Supermarkt-Kategorien gruppierte Einkaufsliste steht direkt oben unter einer kompakten 2-Button-Leiste (*Eigener Artikel* & *30 Standards*, beide einklappbar) mit automatischer Mengensummierung und Checkbox-Abhaken.
- **Einstellungen (`Mehr`):**
  - **Persönliche Tagesziele** direkt oben (mit Änderungs-Status), **3 reduzierte Farbschemas** ohne Signalfarben (*Salbei & Stein*, *Sand & Espresso*, *Schiefer & Nebel*), unabhängiger **Darstellungsmodus** (*Hell / Dunkel / System*), Schriftgröße (**Normal `A`** / **Extra groß `A+`**), PWA-Installationshilfe, lokale **JSON-Datensicherung** (inkl. Wochenplan) und Richtwert-Hinweis.

---

## Architektur

```mermaid
flowchart TD
    subgraph UI["UI-Schicht (5 Tabs · React + Tailwind CSS)"]
        App["App.tsx (5-Tab-Routing, Theme/Dark-Mode, History, Toast)"]
        Daily["DailyGoalView (Start-Tab: 4 Fortschrittsbalken + 7-Tage-Verlauf)"]
        Meals["MealsView & FoodLookupField (1-Tap-Extras + Live-Suche + Protokoll)"]
        Discover["DiscoverView & DailySuggestionCard (Suche, Smart-Favoriten, 1/4/7-Tage-Planer)"]
        Detail["RecipeDetailView & CookingModeView (Portionsrechner, Timer, Wake Lock)"]
        Shop["ShoppingListView (Kategorien + 30 Standards)"]
        Settings["SettingsView (3 Farbschemas, Dark Mode, A/A+, Ziele, Backup)"]
    end

    subgraph State["Zustand & Persistenz (Hooks)"]
        AppState["useAppState (Ziele, Logs, Favoriten, Extras, Liste, Theme)"]
        Storage["useLocalStorage"]
        WakeLock["useWakeLock"]
    end

    subgraph Data["Daten & Fachlogik"]
        Recipes["50 Rezepte (src/data/recipes/block1-5.ts)"]
        Standards["30 Standardprodukte & 28 Offline-Lebensmittel"]
        Utils["Utils (mealPlan, quantities, dates, timer, openFoodFacts)"]
    end

    subgraph External["Browser-APIs & Externe Dienste"]
        LS["Browser localStorage"]
        OFF["Open Food Facts API (optional, live)"]
        PWA["Service Worker & Web App Manifest"]
        BrowserAPI["Screen Wake Lock & Web Audio API"]
    end

    App --> Daily
    App --> Meals
    App --> Discover
    App --> Detail
    App --> Shop
    App --> Settings

    App --> AppState
    AppState --> Storage
    Storage --> LS

    Meals --> Standards
    Meals --> Utils
    Discover --> Recipes
    Discover --> Utils
    Detail --> Utils
    Detail --> WakeLock
    WakeLock --> BrowserAPI
    Shop --> Standards
    Shop --> Utils

    Utils --> OFF
    App -.-> PWA
```

---

## Projektstruktur

```text
.
├── .github/workflows/
│   └── deploy.yml                # Automatisches Build & Deploy auf GitHub Pages
├── public/                       # PWA-App-Icons (SVG & PNG)
├── src/
│   ├── components/
│   │   ├── BottomNav.tsx         # 5-Tab-Leiste (Ziel · Essen · Rezepte · Einkauf · Mehr)
│   │   ├── CookingModeView.tsx
│   │   ├── DailyGoalView.tsx
│   │   ├── DailySuggestionCard.tsx
│   │   ├── DiscoverView.tsx
│   │   ├── FoodLookupField.tsx
│   │   ├── MealsView.tsx
│   │   ├── RecipeCardVisual.tsx
│   │   ├── RecipeDetailView.tsx
│   │   ├── SettingsView.tsx
│   │   ├── ShoppingListView.tsx
│   │   └── Toast.tsx
│   ├── data/
│   │   ├── recipes/block1.ts–block5.ts   # 50 kuratierte Rezepte
│   │   ├── recipes.ts
│   │   ├── localFoods.ts                 # 28 Offline-Grundlebensmittel
│   │   └── standardProducts.ts           # 30 Einkaufs-Standardprodukte
│   ├── hooks/
│   │   ├── useAppState.ts
│   │   ├── useLocalStorage.ts
│   │   └── useWakeLock.ts
│   ├── types/
│   │   └── recipe.ts
│   ├── utils/
│   │   ├── dates.ts
│   │   ├── mealPlan.ts
│   │   ├── openFoodFacts.ts
│   │   ├── quantities.ts
│   │   ├── recipeVisuals.ts
│   │   └── timer.ts
│   ├── App.tsx
│   ├── index.css                 # CSS-Variablen für 3 Farbschemas × Light/Dark Mode
│   └── main.tsx
├── index.html
├── tailwind.config.js
└── vite.config.ts
```

---

## Tech-Stack & Deployment

- **Frontend:** React 18, TypeScript 5, Vite 6, Tailwind CSS 3, Lucide Icons
- **PWA:** `vite-plugin-pwa` (Workbox Precache & Auto-Update)
- **Hosting / CI:** GitHub Actions → GitHub Pages (`base: '/mampfen/'` im Production-Build)

### Lokal starten

```bash
npm install
npm run dev
```

Produktions-Build prüfen:

```bash
npm run build
```
