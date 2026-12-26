# Frisch & Stark – Protein- & Ballaststoffküche

Mobile-first Web-App (PWA) mit React, TypeScript, Vite und Tailwind CSS für eine gesunde, protein- und ballaststoffreiche Alltagsküche.

**Live-App (GitHub Pages):** https://ulisbots.github.io/mampfen/

## Funktionen

- **Entdecken:** 50 kuratierte, nährwertgeprüfte Rezepte (12 Frühstücke, 26 frische Hauptgerichte, 12 Snacks) mit Suche, Kategorie- & Favoritenfilter, Zubereitungszeit-Filter, Sortierung und Tagesplan-Generator (*„Tagesplan-Idee für heute“*).
- **Rezeptdetails & Kochmodus:** Portionsrechner (1–4 Portionen), 1-Tap-Übernahme für *Heute gegessen* & *Auf Einkaufsliste*, Schritt-für-Schritt-Kochansicht mit großer Schrift, automatischem **Koch-Timer** und **Screen Wake Lock**.
- **Tagesziel & 7-Tage-Verlauf:** Editierbare Ziele (Standard: 1.600 kcal, 110 g Protein, 35 g Ballaststoffe, 8 Gläser Wasser), Trink-Tracker, 7-Tage-Übersicht sowie 1-Tap-Schnelleingabe für freie Extras.
- **Einkaufsliste:** Gruppiert nach Supermarkt-Kategorien, automatische Summierung gleicher Zutaten, Abhaken, eigene Artikel ergänzen.
- **Offline & Privat:** Vollwertige PWA mit Offline-Cache, einstellbarer Schriftgröße (`A` / `A+`) und lokaler JSON-Datensicherung – alle Daten bleiben ausschließlich im Browser (`localStorage`).

## Lokal starten

```bash
npm install
npm run dev
```

Produktions-Build erstellen:

```bash
npm run build
```
