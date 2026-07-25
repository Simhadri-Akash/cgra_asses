# CGRA Rule Traceability

## Source hierarchy used

1. BeFine Master Assessment Technical Implementation Specification v1.0
2. BeFine CGRA Professional Baseline Assessment Form and Question Dictionary v2.0
3. BeFine Unified Assessment Scoring, Red-Flag and Outcome Comparison Specification v1.0
4. BeFine Assessor SOP, Consent and Escalation Manual v1.0
5. BeFine Care-plan Recommendation and Referral Matrix v1.0

The supplied extracted text was checked against the accompanying DOCX files. The Unified Assessment Architecture and Governance document and original CGRA fallback document named in the repair brief were not present in `data/`.

## Implementation map

| Rule area | Source reference | Implementation | Automated coverage |
|---|---|---|---|
| Definition and versions | Master sections 4, 7–9; CGRA sections 6, 9, 13 | `types.ts`, `definition.ts`, `questions.ts` | Registry, unique ID and option tests |
| Domain A–K registry | CGRA section 6 and 9 | `definition.ts` | Exact weights and total 100 |
| Stable scored IDs and exact options | CGRA section 9.1–9.11 | `questions.ts` | 81 unique IDs; 0–3 point validation |
| Rich response contract | Master sections 5.2, 7; CGRA sections 12–13 | `types.ts`, `question-control.tsx` | Migration and result tests |
| Per-response source/evidence | CGRA sections 8, 12; SOP sections 8, 13 | `types.ts`, `question-control.tsx`, `completeness.ts` | Submission-gate and payload tests |
| Applicability and N/A denominator | CGRA sections 6.1, 9, 12; Unified section 5 | `completeness.ts`, `scoring.ts` | Approved N/A denominator test |
| Unknown/Declined behavior | CGRA sections 6.1, 12; Unified section 5.3 | `completeness.ts`, `scoring.ts` | Unknown and Declined tests |
| Normalized weighted scoring | CGRA section 6.1; Unified sections 4.2–4.4 | `scoring.ts` | No equal averaging test |
| Half-up display rounding | Unified section 4.3 | `scoring.ts` | Boundary tests |
| Risk bands | CGRA section 6.2 | `scoring.ts` | 25/26, 50/51, 75/76 tests |
| Completeness and result state | CGRA section 6.3; Unified sections 5.2–5.4 | `completeness.ts`, `scoring.ts` | Minimum and critical-item tests |
| Red-flag schema and independence | CGRA sections 7, 9, 10.1; SOP sections 14–18 | `types.ts`, `red-flags.ts`, `questions.ts`, `sections.ts` | Falls, SpO₂, self-harm, safeguarding and precedence tests |
| Emergency closed-loop record | SOP section 16 | `types.ts`, `workflow.ts`, `store.tsx`, `emergency-overlay.tsx` | Dismissal-prevention test |
| Review permissions and transitions | Master section 9 and 20; CGRA section 5; SOP section 20 | `permissions.ts`, `workflow.ts`, `store.tsx` | Authorization and self-approval tests |
| Corrections and override audit | SOP section 21; CGRA sections 6.1, 13 | `types.ts`, `workflow.ts` | Override metadata test |
| Submission/finalization gates | Master section 9.1; CGRA sections 6.3, 14; SOP section 20 | `workflow.ts`, `review-state.tsx`, `signoff-state.tsx` | Submission gate test |
| Deterministic recommendations | Master section 18; CGRA section 11; referral matrix sections 6–10 | `recommendations.ts` | Recommendation mapping test |
| Result contract | CGRA sections 11, 13 | `types.ts`, `results.ts`, `result-state.tsx` | Result payload test |
| Versioned local draft migration | Master sections 7, 9; CGRA sections 13–14 | `migrations.ts`, `store.tsx` | Migration/corrupt fallback test |

## Domain registry

| Code | Domain | Weight | Dictionary raw maximum |
|---|---|---:|---:|
| A | Medical complexity | 20 | 27 |
| B | Medication safety | 8 | 18 |
| C | Functional dependency: ADL and IADL | 12 | 36 |
| D | Mobility and falls | 15 | 27 |
| E | Cognition and emotional health | 10 | 27 |
| F | Nutrition and vitality | 10 | 24 |
| G | Vision, hearing and communication | 5 | 12 |
| H | Bone health | 5 | 15 |
| I | Home safety | 7 | 24 |
| J | Emergency readiness | 3 | 15 |
| K | Healthcare utilization and coordination | 5 | 18 |

Total configured weight: 100.

## Rule versions

- Assessment definition: `CGRA-2.0`
- Scoring rules: `CGRA-SCORE-1.0`
- Local draft schema: `3`
