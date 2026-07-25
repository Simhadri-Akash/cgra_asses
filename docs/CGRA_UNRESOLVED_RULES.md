# CGRA Unresolved Clinical Rules

These items require BeFine clinical-governance approval. The implementation does not invent missing clinical policy.

1. **Service-level response times.** The SOP lists provisional targets, while the Master specification requires location/service-specific versioned configuration. The prototype stores descriptive configured-target labels and does not claim a universal clinical SLA.
2. **Confidence threshold wording.** CGRA v2.0 defines High at 90–100%, Moderate at 75–89%, and Low below 75%. The lower-priority Unified specification suggests High at 95% and Medium at 90–94.99%. The implementation follows CGRA v2.0 and the repair brief: High ≥90%, Medium/Provisional 75–89.99%, Low below 75%.
3. **Moderate-completeness finalization.** CGRA v2.0 says 75–89% may be finalized only under policy with a warning; the Unified specification calls it provisional with approval required. The prototype exposes a provisional non-authoritative score and does not finalize it without a future approved exception workflow.
4. **Condition-specific acute thresholds.** Blood pressure, pulse, temperature and glucose thresholds are explicitly clinician-configurable. They remain non-scored measurements without invented alert thresholds. SpO₂ below 92% is implemented because CGRA v2.0 specifies it.
5. **Compound option triggers.** Some response options combine emergency and non-emergency findings (for example, severe breathlessness versus new chest pain). The highest documented safety path is raised, and authorized cancellation is available with a reason and audit event. A future dictionary revision should separate compound findings.
6. **Recent admission urgency.** CGRA v2.0 requires at least high-priority review for admission in the previous 30 days, but the scored item only captures a 12-month count. A dated admission record is needed before that rule can be evaluated deterministically.
7. **Unsafe medication self-administration.** The urgent rule depends on both assistance need and current self-administration. The dictionary has no separate stable scored ID for current self-administration, so the rule is not inferred from assistance score alone.
8. **Living-alone compound rules.** Emergency-contact and alert-access urgency sometimes depends on living arrangement plus the scored response. These should be published as explicit versioned compound rule IDs before being used as clinical automation.
9. **Evidence policy by item.** The documents require evidence and verification where applicable but do not publish a complete question-by-question evidence matrix. Critical items use a conservative verification requirement; governance should approve the full matrix.
10. **Missing source documents.** The Unified Assessment Architecture and Governance document and original CGRA fallback document referenced in the repair brief were not supplied in `data/`. No rules were inferred from their titles.

No paid membership package is assigned from the score.
