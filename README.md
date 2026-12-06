# AXIS

AXIS 8.35.1 — video capture continuity hotfix, candidate PR #193. Governed target branch: `main`. Prior 8.35 product is merged; last independently certified runtime remains AXIS 8.31, dddce5401e80087a7ccceb43ec466f1ad7abb505. No 8.35.1 exact product/runtime SHA is claimed as public or certified. Immutable current Production authority remains the earlier seal. The hotfix keeps original video evidence, removes replay/transcoding from the canonical save boundary, and verifies actual Active handoff. Exact browser and main checks required; no automatic publication request.

AXIS 8.35 — Training Program candidate (PR #188). Governed target branch: `main`. Last independently certified runtime: AXIS 8.31, dddce5401e80087a7ccceb43ec466f1ad7abb505. Live 8.32 remains unsealed. 8.35 was merged in PR #188; publication and independent certification must be verified separately. Exact-head tests, main admission and provider parity required.


Local-first practice software built around what actually happened.

**Current release: 8.35.1** · **hotfix candidate** (PR #193); **8.31 remains Production-sealed** · [Open AXIS](https://axis.juele.fun) · [Engineering handoff](docs/HANDOFF.md).

## AXIS 8.32 — Local PLAY THIS (candidate only)

[PR #174](https://github.com/INDEPENDENTWU/AXIS/pull/174) is an unmerged product candidate. Object and Flow entry must pass real browser, exact-Head, merged-main and independent Production certification before being described as shipped. The live public version remains 8.31.

## AXIS 8.31 — Playable Runtime Foundation

`axis.playable.v1` compiles portable canonical Object/Flow intent; deterministic projection and explicit command dispatch use existing app-owned Flow, Active and Encounter truth. Real confirmed Encounter + reload and replay safety were validated on Chromium and iPhone-like WebKit. No parallel history, storage, Active owner, fact writer, AI authority or network dependency.

Certified exact merged-main **product/runtime SHA**: `dddce5401e80087a7ccceb43ec466f1ad7abb505` · product [PR #170](https://github.com/INDEPENDENTWU/AXIS/pull/170). Later governance-only commits and redeployments never replace this identity.

[8.31 immutable Production certificate](governance/production-certifications/8.31.json) · [Current Release](docs/CURRENT_RELEASE.md) · [Playable design](docs/AXIS_831_PLAYABLE_RUNTIME.md) · [Issue #169](https://github.com/INDEPENDENTWU/AXIS/issues/169).

Previously Production-sealed AXIS 8.29: `4a9c73b2ea5330b9cffad3f9e322eb6970dfe171` (historic certificate). Previously Production-sealed AXIS 8.30: `eb38bb5cf3c47b6bdee44c5d0f2588f610aced6f` ([immutable certificate](governance/production-certifications/8.30.json)).

## Architecture

Object → Flow → Active → Encounter → Evidence → Evolution. Reusable intent is not history. Existing app.js and v61/v82/v87 own confirmed facts. Generic historical Encounters are never silently rewritten.

## Release discipline

Exact-head CI → protected product merge → merged-main Vercel/EdgeOne/`axis.juele.fun` real browser acceptance → independent governance seal. 8.32 local PLAY THIS is an unmerged candidate requiring full exact-head and real-browser validation; sharing, AIR, TAKE and FORK remain excluded future stages.
