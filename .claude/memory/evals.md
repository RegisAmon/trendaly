# Évaluations et comparatifs

> Stocker les comparatifs de solutions testées et le verdict. Évite de re-tester la même chose à chaque session.

## Tableau récap

| ID | Date | Besoin | Verdict |
|----|------|--------|---------|
| EVAL-001 | 2025-05-02 | Détection vêtements sur photo | MiniMax Vision (LLM) |
| EVAL-002 | 2025-05-02 | Source articles style similaires | Vinted search URL |

---

## EVAL-001 — 2025-05-02

**Besoin :** Extraire les vêtements/style d'une photo de personne

**Options comparées :**
- Dedicated CV model (YOLOv8, Detectron2) → nécessite dataset, flop sur photos street/non-standardisées
- LLM Vision (GPT-4o, MiniMax Vision) → décrit tout, pas de training requis, coût faible

**Verdict :** LLM Vision

**Rationale :** Plus robuste sur photos variées. MiniMax déjà dans l'environnement. JSON structuré en sortie.
