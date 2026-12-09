---
reviewer: "opus-5.5"
effort: "medium"
reviewedSha: "1800d5f0b4c92d0040c3554cb7b6ce5d6ef45416"
verdict: "approve"
mode: "fast"
---

# Review: fix/deps-12-08

Date: 12-08-26

## Scope
Branch fix/deps-12-08, range 848d0f46ddb7e892067b04fe151f9c41e74de711..1800d5f0b4c92d0040c3554cb7b6ce5d6ef45416. Restores a green `pnpm audit --prod` and takes the open Dependabot minor and patch bumps. Gate file: `pnpm-workspace.yaml` (one new `auditConfig.ignoreGhsas` entry, GHSA-c859-jr93-m5j4). Root Biome held at ~2.5.15.

## Findings summary
Critical 0, important 0, minor 0. No rulings contested; precedent #852 and the "newest stable and secure" direction stand.

## Cross-cutting checks
1. Vulnerable minimatch on a shipped path: lockfile at head has minimatch 10.2.6 (only via @expo/fingerprint 0.22.0) and 5.1.9 (via @redocly/openapi-core, outside the affected range). None on API or web.
2. @expo/fingerprint reach: only dependent is expo 58.1.0 in apps/mobile.
3. In-range fix: newest 10.x is 10.2.6 (affected); first fix is 11.0.8; @expo/fingerprint 0.22.0 (latest) declares minimatch ^10.2.6, so no override inside Expo's range.

## Answers
1. GHSA-c859-jr93-m5j4 ignore is justified and narrow: one ID (pnpm-workspace.yaml:32-36), only Expo tooling path, no patched 10.x, removal tracked in #492.

## Remaining Minors
None.
