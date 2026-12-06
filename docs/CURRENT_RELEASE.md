# Current Release — AXIS 8.35.1

AXIS 8.35.1 — video capture continuity hotfix, candidate PR #193. Governed target branch: `main`. Prior 8.35 product is merged; last independently certified runtime remains AXIS 8.31, dddce5401e80087a7ccceb43ec466f1ad7abb505. No 8.35.1 exact product/runtime SHA is claimed as public or certified. Immutable current Production authority remains the earlier seal. The hotfix keeps original video evidence, removes replay/transcoding from the canonical save boundary, and verifies actual Active handoff. Exact browser and main checks required; no automatic publication request.

## Previous 8.35 candidate

AXIS 8.35 — Training Program candidate (PR #188). Governed target branch: `main`. Last independently certified runtime: AXIS 8.31, dddce5401e80087a7ccceb43ec466f1ad7abb505. Live 8.32 remains unsealed. 8.35 was merged in PR #188; publication and independent certification must be verified separately. Exact-head tests, main admission and provider parity required.

Immutable current Production authority: runtime seal baseline, not a self-referential requirement. No 8.35 exact product/runtime SHA, production certification or Governance Seal is claimed. Product admission decision sequence 34 (8.31 → 8.35); subsequent infrastructure confirmation retains the 8.35 build version and does not certify Production.

## Historical 8.32 candidate record

# Current Release — AXIS 8.32

**Status: Product candidate, NOT Production-certified.** Current public Production-sealed runtime is AXIS **8.31**. This candidate title reflects the version being built for CI (decision **sequence 33, 8.31 → 8.32 bump**), not a Production claim.

## Immutable current Production authority

AXIS 8.31 certified product/runtime SHA:

```text
dddce5401e80087a7ccceb43ec466f1ad7abb505
```

Product PR #170, independent governance PR #171. All certified 8.31 Production-provider facts remain recorded in [immutable 8.31 certificate](../governance/production-certifications/8.31.json). The preceding [8.30 certificate](../governance/production-certifications/8.30.json) remains unchanged.

## 8.32 unsealed candidate

Candidate product PR **#174** is a Draft and has not merged; production remains independently certified at 8.31.

8.32 introduces a source-grounded local PLAY THIS entry within the existing Object selector and Flow Home. It is a new user-facing product behavior; command intent is still not a confirmed Encounter. No share, AIR, TAKE, FORK, second Recorder, fact writer or network dependency is introduced. See [8.32 product contract](AXIS_832_PLAY_THIS_EXPERIENCE.md), [visual quality standard](EXPERIENCE_QUALITY_STANDARD.md) and [active work](CURRENT_WORK.md).

**No 8.32 exact product/runtime SHA, Production deployment, provider parity or Governance Seal may be claimed before independent evidence exists.** Only 8.31 remains sealed until exact PR-head and merged-main tests are complete.

## Admission and release gate

8.32 product candidate → full exact-head CI / physical Chromium+WebKit interaction & visual proof → SHA-protected main merge → exact main Vercel Git Production, EdgeOne and official domain → separate Governance Seal. The sealed production runtime identity must not be replaced with a design-only or governance-only commit.
