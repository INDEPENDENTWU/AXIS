# AXIS

**Current release: 8.36** · Candidate review only.

AXIS 8.36 — Practice Rail. Review branch `feature/axis-836-practice-rail`, based on merged 8.35 revision `cc85e3afff026c58e5459a9d73a53ba564a8ba07`; governed target branch: `main`.
The last independently certified runtime remains AXIS 8.31, dddce5401e80087a7ccceb43ec466f1ad7abb505 (#170). Candidate PR #194 only. No new production SHA, publication or certification is claimed.

## Historical record: 8.35

AXIS 8.35 — Training Program candidate (PR #188). Governed target branch: `main`. Last independently certified runtime: AXIS 8.31, dddce5401e80087a7ccceb43ec466f1ad7abb505. Live 8.32 remains unsealed. 8.35 was merged in PR #188; publication and independent certification must be verified separately. Exact-head tests, main admission and provider parity required.


Local-first practice software built around what actually happened.

**Prior candidate: 8.35** · **merged product candidate** (PR #188); **8.31 remains Production-sealed** · [Open AXIS](https://axis.juele.fun) · [Engineering handoff](docs/HANDOFF.md).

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
