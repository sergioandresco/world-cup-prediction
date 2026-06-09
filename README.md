# 🏆 World Cup 2026 Prediction

![World-Cup-2026-Prediction-Banner](public/banner.png)

> **Interactive prediction bracket for the 2026 FIFA World Cup**, featuring all 12 official groups, the complete knockout stage, and PDF export.

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)](https://vite.dev/)

---

## 🌐 Website

👉 [https://world-cup-prediction.vercel.app/](https://world-cup-prediction.vercel.app/)

---

## 🎯 What can you do here?

**World Cup 2026 Prediction** is a web app where you can build your **complete prediction bracket** for the 2026 World Cup, following the official FIFA structure.

- 📋 Select the **1st, 2nd, and 3rd** place team for each of the 12 groups
- 🥉 Choose the **8 best third-place teams** that advance to the knockout stage
- ⚔️ Complete the **elimination bracket** round by round: Round of 32, Round of 16, Quarterfinals, Semifinals, and Final
- 🏆 Crown your **World Cup Champion**
- 📄 **Export your full prediction as a PDF**

---

## ❓ What problem does it solve?

- ❌ No structured place to lay out your predictions
- ❌ Informal brackets on paper or screenshot threads
- ✅ Interactive digital bracket following the official FIFA 2026 format
- ✅ Exportable PDF to share with friends

---

## 📝 Description

The app follows the official **FIFA World Cup 2026** bracket structure (48 teams, 12 groups, knockout phase starting from the Round of 32). It includes the real match pairings (`M73`–`M104`), all 8 best-third slots with their official labels (`3ABCDF`, `3CDFGH`, etc.), and a PDF export with clean tables for every round.

---

## 🗺️ App Flow

```
Groups (A–L)  →  Best Thirds  →  Round of 32  →  R16  →  QF  →  SF  →  Final  →  Champion  →  PDF
```

Each step has a **Continue** button that activates automatically once you complete the current selection — no need to navigate tabs manually.

---

## 🧩 Tech Stack

**Frontend:**
- React 19
- TypeScript
- Vite 8
- CSS (custom properties, glassmorphism)
- Space Grotesk (typography)

**Libraries:**
- `jsPDF` — PDF generation
- `html2canvas` — additional export support

---

## 🚀 Run the project locally

```bash
# Clone the repository
git clone https://github.com/sergioandresco/world-cup-prediction.git
cd world-cup-prediction

# Install dependencies
pnpm install

# Start the development server
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📁 Project Structure

```
src/
├── components/
│   ├── GroupCard.tsx           # Group card with 1st / 2nd / 3rd selector
│   ├── GroupStage.tsx          # All 12 groups view
│   ├── BestThirdsSelector.tsx  # Best 8 third-place teams selector
│   ├── MatchCard.tsx           # Individual match card
│   ├── KnockoutStage.tsx       # Full elimination bracket
│   └── Footer.tsx              # Footer with GitHub link
├── data/
│   └── groups.ts               # 48 official teams across 12 groups
├── utils/
│   ├── bracket.ts              # Official FIFA 2026 bracket logic
│   └── exportPdf.ts            # PDF generation with per-round tables
├── types.ts
└── App.tsx
```

---

## 👤 Author 🇨🇴

- [**Sergio**](https://github.com/sergioandresco) – Frontend Developer

---

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for more information.
