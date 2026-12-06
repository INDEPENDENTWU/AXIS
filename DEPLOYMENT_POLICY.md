# Deployment Policy

This repository must use one canonical production topology:

`INDEPENDENTWU/AXIS` → one Git-connected Vercel Project → `main` → Production.

## Release/version decision gate

Before a version-sensitive iteration is merged, `governance/version-decision.json` must record exactly one explicit decision for that iteration:

- `bump`: the canonical built public release advances above the base release and all release-governance surfaces agree with it.
- `confirm`: the canonical built public release remains exactly equal to the base release; this is only valid for non-product-behavior work such as governance, source-owner convergence, compatibility, infrastructure, documentation or tests.

The record is audit evidence, not a runtime release source. Its `sequence` must advance exactly once for every version-sensitive iteration. `AXIS Version Authority` verifies the exact canonical build plus the Git diff; an absent, stale or contradictory decision is a release blocker.

## Hard rules

- Never create a separate Vercel Project for preview, smoke, schema, release-check, payload, or visual testing.
- Preview deployments must stay inside the canonical AXIS project.
- Direct file/API deployments are diagnostic-only and may not replace production or receive the permanent public alias.
- A release is valid only when the canonical project is linked to this GitHub repo, deployment `source=git`, `target=production`, the intended `main` commit/ref is present, `readyState=READY`, `aliasError=null`, and the public production URL opens anonymously without Vercel Authentication or `404 NOT_FOUND`.
- Any deployment read-back 404 or missing project is a release blocker, not a harmless connector quirk.
- Do not call a release deployed/online until the checks above pass.

The current AXIS Vercel topology already follows this model. Preserve it.

## Opt-in automated publication

Ordinary work and merges do not publish. Git native automatic deployments and legacy mirror deployment jobs remain disabled to prevent duplicate builds. Choose a release in either of two ways: run the existing official workflow on main with the exact main SHA (default automated mode), or merge a change to `governance/release-request.json` containing `{"schema":"axis.release-request.v1","version":"8.35","requestId":"unique-release-request-id"}` (use the actual governed version and a new requestId on each requested release). The request file is retained as audit evidence; an unchanged request never triggers publication. The initial 8.35 request is explicitly included in PR #189. A request triggers one serialized, exact-main dual-provider workflow, which stops on a stale source, failed/missing CI, failed prepublication Chromium/WebKit, missing credentials or provider identity mismatch. Existing provider secrets are reused; normal releases need no per-version approval secret. An independently certified release can still be explicitly requested through the manual workflow using the external acceptance secret. Automated publication never constitutes physical-device P01–P20 certification or a Governance Seal. Keep earlier certificates and production rollback evidence intact. Version-sensitive request commits require a valid version decision.

### Explicit provider scope (sequence 36)
`target: "edgeone"` in the release request, or `release_target: edgeone` on manual dispatch, publishes only to the existing EdgeOne project `makers-bxiu1vmyd0ba` and verifies `axis.juele.fun` against the source-stamped artifact and both browser engines. The Vercel project remains untouched; no parity with its older release is claimed. `dual` remains the default and requires both credentials. Scope is explicitly selected, never silently downgraded after a failure. Ordinary merges still do not publish. All required exact-main gates, including the path-filtered Universal Practice Object Gate, run on release requests. Physical certification is separate.

### Release gate ownership (sequence 37)
Exactly 33 source-specific product, artifact and deployment-policy workflow results must be successful on the exact main SHA. Branch hygiene is branch retirement maintenance, triggered by both main push and PR close with shared cancellation; its status is not release evidence and cannot block publication. Required product cancellations, failures, skipped or missing checks still block publication. Universal Practice Object, Deployment Policy and Cross-Platform Foundation now run on every main push so manual dispatch can verify the exact SHA even without a release-request file change. A deployment-policy regression contract audits all 33 required workflow definitions for unconditional main-push coverage. No ordinary merge publishes Production.

### Official-domain-first verification (sequence 38)
After structured proof of the existing EdgeOne project and a deployment ID, require exact source-stamped official-domain manifest, HTTPS same-origin runtime, API and dual-browser acceptance. Provider preview HTTP 401 can be classified as access restricted only when its manifest also returns 401 or matches exact source; never claim preview parity in this case. Any other preview error or public-domain mismatch blocks verification. `AXIS EdgeOne existing production readback` is a separate, read-only workflow for checking an already deployed exact main commit, without publishing or provider credentials. Do not re-upload merely because a preview URL is restricted.

### EdgeOne default and optional administration readback
Explicit publication defaults to EdgeOne, with dual-provider publication remaining an explicit selection. Optional owner administration can intentionally return the exact locked JSON contract `503 / owner_lock_not_configured / AXIS_OWNER_TOKEN`; this is reported as unavailable administration, not healthy owner access. All other server errors still block verification. Anonymous owner access is rejected. The separate readback checks out the selected historical source and the current verifier independently, without credentials or provider mutation.
