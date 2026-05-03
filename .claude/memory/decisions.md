# Décisions structurantes

> Conserver le POURQUOI des décisions techniques importantes. Une décision mérite une entrée si elle aura encore du poids dans 1 mois.

## Tableau récap

| ID | Date | Titre | Statut |
|----|------|-------|--------|
| BDR-001 | 2025-05-02 | Stack: Next.js + Vercel + MiniMax Vision | Ouvert |

---

## BDR-001 — 2025-05-02

**Titre :** Stack technique Trendaly

**Décision :** Next.js 15 (App Router) + TypeScript + Tailwind + Vercel. MiniMax comme provider vision (analyse tenue) et search. Pas de backend propre —tout en serverless via Next.js API routes.

**Pourquoi :** Delivery rapide, preview Vercel一键, MiniMax déjà configuré dans l'environnement Hermes. LLM Vision pour extraire les tags style d'une photo.

**Alternatives considérées :**
- FastAPI + React separate → overkill pour un MVP
- GCP Vision API → plus cher, moins flexible pour le style
- Dedicated scraper Vinted → fragile, risque ban IP

**Statut :** Ouvert
