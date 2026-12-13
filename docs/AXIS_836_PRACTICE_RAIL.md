# AXIS 8.36 · Practice Rail

Candidate [PR #194](https://github.com/INDEPENDENTWU/AXIS/pull/194) on `feature/axis-836-practice-rail`, based on the 8.35 product tree at `cc85e3afff026c58e5459a9d73a53ba564a8ba07`. The 8.31 seal is unchanged. Sequence 38 is a product bump, not an infrastructure confirmation. No physical-device certification is claimed.

- **Today**: first-time and returning users can search by movement or muscle, filter by strength/cardio, and enter through the same object owner. A repeat of up to two movements no longer has a duplicate short mode. Returning to a paused exercise reads the same draft, never starts another clock.
- **Intent**: jump from a session's stage rail to its movements and adjust the selected target in place. It is one editor; future previews have no edit controls. Open, close, search, filter and preview do not write a workout.
- **Evidence**: open the movement sequence from the existing live sheet. Confirmed results, skips, incomplete guided work and missing evidence remain distinct. The summary displays a verified movement count, not a filled bar that counts skipped movements as completed.
- **Limits**: no new timer, recorder, network, storage, encounter writer or reinterpretation of old sessions. PR #193 is not incorporated.

## Reproduction

Run `node --test tests/*.test.mjs` then `node build-release.mjs` from a clean working copy. Use the existing Training Program acceptance workflow on Chromium and WebKit. Its preview test now walks 320/360/390/430 widths, keyboard stage navigation, row editing and focus return, and the continuity test covers search after prior practice and viewing the rail without advancing the active step. Check light/dark and actual devices separately. Exact-head checks, the opt-in EdgeOne workflow and matching public runtime are separate requirements; a merge alone is not publication.
