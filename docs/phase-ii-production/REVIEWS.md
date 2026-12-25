# Independent inspections — local Release 1

Both reviewers were inspection-only. Neither implemented fixes or independently ran the test suite. A verdict applies only to reviewed scope; a build never substitutes for an image or a real device.

## 25 December 2026 — Hobby function-limit deploy fix

Visual reviewer **PASS** for this routing-only change: UI, CSS, characters and world files were unchanged, and Character V2 stayed out of the world. Live visual recheck of the unpublished fix is **NOT VERIFIED**. The previous live deploy still shows broken Chat and Memories pictures.

Technical reviewer first found that nested live `/api` paths already 404 on Vercel, so deleting the extra function files alone would not restore media, profile or push. After the rewrite and path-recovery corrections, the technical recheck found **no remaining code major**. Independent `npm test` 8/8 and `npm run build` passed. Hobby redeploy and live nested-route restoration remain **NOT VERIFIED** until publish.

## G — technical

Initial verdict **REVISION REQUIRED**: `phase-ii/server/app.mjs` permitted queries to overlap transactions; media row preceded its file; `web/App.tsx` recreated client IDs after uncertain sends; Socket.IO events were not reauthorized after session expiry. After lead corrections, G found a stale attachment/retry race, then an in-flight draft/discard race. Lead serialized every query and transaction on PGlite's single connection; reversed file/metadata publication, added an idempotent owner/upload key and a foreign key; rechecked socket membership before typing/outbound; guarded sends with stable IDs and a synchronous in-flight lock and fenced retry controls. G's last **scoped PASS on code inspection** found no remaining critical/major in these investigated paths. G did not run tests; `tests/local.test.mjs` contains independent lead-run rollback, FK, upload retry and expired socket checks.

Limits: no full PostgreSQL role/RLS test, external authentication or complete threat assessment. Server-readable synthetic-only model; do not use real relationship data.

Later G audit of ZIP export and the account-switch path returned **REVISION REQUIRED**: logout or self-revoke left unsent draft/file/retry/memory-form data visible to the next identity. Lead added a full private-state reset and revision fences for outstanding refresh, older-history, send, read, typing, microphone permission, memory upload and ZIP export; in-flight upload/export requests abort on switch. G found and challenged several asynchronous continuations in sequence, each was corrected and rechecked. Final **scoped PASS on code inspection** found no remaining major cross-account exposure in those paths. Lead browser test switched Miles→Yun in the same isolated profile with an unsent synthetic draft and asserted the new composer was empty; pending-permission, slow export and large-media account-switch races were not independently exercised on devices. Treat them as NOT VERIFIED, not as a release-wide security pass.

## H — visual and interaction

Initial verdict **FAIL for local UX**: 844×390 Chat composer obscured by mobile navigation; Enter could send during Chinese IME composition; symbol-only controls/keyboard-hidden attachment; 320px Memories form overflow. First correction fixed landscape, IME and ARIA but left populated 320px Chat with composer offscreen. Second correction fixed viewport scrolling and Memories layout but left textarea only ~67px wide. Final correction gives textarea a full row at narrow portrait, controls a second row and attachment a focusable 44×44 target.

H's final **scoped PASS**: 320×640 Chat has readable composition and history-only scroll, 844×390 landscape composer clears tabs, Memories no longer overflows horizontally. H then compared the final on-demand World capture against `evidence/E/gardens/start.png`: **scoped PASS**, no visible major regression. The castle itself is obscured in the historical garden-start camera; other viewpoints, continuous traversal, real mobile keyboard and Chinese IME remain NOT VERIFIED. This is not approval of character direction or the final cinematic Home.

## Lead disposition

These scoped inspections and local tests support presenting a **Gate II-C candidate**. They do not close Gate II-C: live notifications, physical devices, China eligibility/network access, cryptographic trust, safe large media/video, independent encrypted backup and production privacy are unverified or incomplete. Critical and major failures in the implemented local paths were corrected and independently reinspected. Retain deferred product requirements in `GATE_C_REVIEW.md`; do not claim a production pass.
