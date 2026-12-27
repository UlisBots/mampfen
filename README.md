# Frisch & Stark – Protein- & Ballaststoffküche

Mobile-first Web-App (PWA) mit React, TypeScript, Vite und Tailwind CSS zur Unterstützung einer gesunden, protein- und ballaststoffreichen Alltagsküche (konzipiert für eine einfache, kontrastreiche Smartphone-Bedienung im 1-Personen-Haushalt).

**Live-App (GitHub Pages):** https://ulisbots.github.io/mampfen/

---

## Funktionen

- **Entdecken & 1/4/7-Tage-Planer:**
  - 50 kuratierte, nährwertgeprüfte Rezepte (12 Frühstücke, 26 frische Hauptgerichte, 12 Snacks) mit Suche nach Titel/Zutat, Kategorie- & Favoritenfilter, Zubereitungszeit-Filter (10/20/30 Min.) und Sortierung nach Protein, Ballaststoffen, Zeit oder Kalorien.
  - Ausklappbarer **1 / 4 / 7-Tage-Planer mit Startdatum** passend zu den persönlichen Zielen, mit Tausch-Funktion pro Tag und 1-Tap-Übernahme aller benötigten Zutaten auf die Einkaufsliste.
- **Rezeptdetails & Kochmodus:**
  - Portionsrechner (1–4 Portionen, Default: 1) mit dynamischer Mengen-Umrechnung, Favoriten-Herz und Vorkoch-Tipps.
  - 1-Tap-Buttons **„Heute gegessen“** und **„Auf Einkaufsliste“**.
  - Schritt-für-Schritt-Kochmodus mit großer Schrift, aufklappbarer Zutatenliste, automatischem **Koch-Timer** (erkennt Minutenangaben in den Schritten) und **Screen Wake Lock**.
- **Tagesziel, 7-Tage-Verlauf & 1-Tap-Extras:**
  - Fortschrittsbalken für Protein, Ballaststoffe und Kalorien (Standard: 110 g Protein, 35 g Ballaststoffe, 1.600 kcal; frei editierbar) plus **Trink-Tracker** (Gläser Wasser) und **7-Tage-Übersicht**.
  - Kompakte, **2-spaltige 1-Tap-Extras** zum schnellen Eintragen – selbstständig erweiterbar, bearbeitbar, löschbar und auf Standards zurücksetzbar.
  - **Hybride Nährwert-Suche (Offline + Open Food Facts API):** Sofortige Offline-Treffer für 28 häufige Grundlebensmittel sowie Live-Abfrage bei Open Food Facts inklusive **Live-Umrechnung** auf die eingegebene Menge (g/ml).
- **Einkaufsliste:**
  - Gruppiert nach 5 Supermarkt-Kategorien mit automatischer Mengensummierung und Checkbox-Abhaken.
  - Einklappbare **2-spaltige Schnell-Auswahl aus 30 Standardprodukten** per 1-Tap.
  - Freie Erfassung individueller Artikel und gesammeltes Löschen abgehakter Einträge.
- **Offline, Barrierefreiheit & Datenschutz:**
  - Vollwertige Offline-PWA (`vite-plugin-pwa`, Web-App-Manifest, Service Worker) für iPhone & Android.
  - Umschaltbare Schriftgröße (**Normal `A`** / **Extra groß `A+`**) und lokale **JSON-Datensicherung** (Export & Import).
  - Alle persönlichen Daten bleiben ausschließlich lokal im Browser (`localStorage`).

---

## Architektur

```mermaid
flowchart TD
    subgraph UI["UI-Schicht (React + Tailwind CSS)"]
        App["App.tsx (Navigation, History, Toast)"]
        Discover["DiscoverView & DailySuggestionCard (1/4/7-Tage-Planer)"]
        Detail["RecipeDetailView & CookingModeView (Timer + Wake Lock)"]
        Daily["DailyGoalView & FoodLookupField (1-Tap-Extras + Live-Suche)"]
        Shop["ShoppingListView (Kategorien + 30 Standards)"]
        Settings["SettingsModal (A/A+, PWA-Hilfe, Backup)"]
    end

    subgraph State["Zustand & Persistenz (Hooks)"]
        AppState["useAppState (Ziele, Tageslogs, Favoriten, Extras, Liste)"]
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

    App --> Discover
    App --> Detail
    App --> Daily
    App --> Shop
    App --> Settings

    App --> AppState
    AppState --> Storage
    Storage --> LS

    Discover --> Recipes
    Discover --> Utils
    Detail --> Utils
    Detail --> WakeLock
    WakeLock --> BrowserAPI
    Daily --> Utils
    Daily --> Standards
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
│   │   ├── BottomNav.tsx
│   │   ├── CookingModeView.tsx
│   │   ├── DailyGoalView.tsx
│   │   ├── DailySuggestionCard.tsx
│   │   ├── DiscoverView.tsx
│   │   ├── FoodLookupField.tsx
│   │   ├── RecipeCardVisual.tsx
│   │   ├── RecipeDetailView.tsx
│   │   ├── SettingsModal.tsx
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
│   ├── index.css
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
