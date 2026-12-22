# Our Little Universe · local Release 1 build

This is a **synthetic-data-only development build**. The Stage 11 world remains byte-for-byte unchanged. The React shell, local Fastify service and private embedded database live in `phase-ii/`. It is not an approved production messenger, private diary, externally reachable service or notification provider.

## Start on Windows

Use Node 24+ (tested with 26), from this directory. Project-local dependencies and lockfile are authorized:

```powershell
npm ci
$env:MILES_SYNTHETIC_PASSPHRASE='use-a-private-long-example-for-miles'
$env:YUN_SYNTHETIC_PASSPHRASE='use-a-different-long-example-for-yun'
node scripts/provision.mjs
Remove-Item Env:MILES_SYNTHETIC_PASSPHRASE
Remove-Item Env:YUN_SYNTHETIC_PASSPHRASE
npm run dev
```

Provision **once** using distinct local-only test values. The example values above are not real credentials and must not be used for sensitive data. If synthetic identities were already provisioned, skip the provisioning step. Do not enter real passwords or upload personal photographs. The database and media reside in ignored `.local-data/`; never commit or upload them. Open `http://127.0.0.1:5174` in two separate browser profiles to test Miles and Yun. Only the loopback interface is supported. The API is at 4174 and the verified untouched Stage 11 world at 4320. Browsers on other devices cannot access this isolated environment. No push subscriptions or email sends exist.

`npm test` runs the synthetic service, restart, isolation and cold-restore suite in a temporary directory. `npm run build` creates a separate frontend bundle. Original Moonpine build scripts and production assets are not part of this build.

For a cold local copy, **stop the app**, set `OLU_LOCAL_SERVER_STOPPED=yes`, run `npm run backup`, then clear the variable. This only creates an unencrypted local copy in `.local-data-backups/`; it is not an independent production backup. The test suite performs a temporary restored-copy rehearsal and checks media hashes. Do not use either for real data.

## Explicit limitations

- Auth is local scrypt passphrases and session cookies, not the planned passkey/trusted-device/recovery ceremony. No public endpoint, account registration or real users.
- This is PGlite, not a full PostgreSQL role/RLS or multi-process concurrency test. Security and durable migration guarantees require further work.
- Browser file upload is capped at 8 MiB. JPEG, PNG and WebP get metadata-stripped WebP previews; MP4 and WebM voice containers only receive header checks, not malware scanning or transcoding. Large videos, resumable uploads, HEIC, MOV and stable full-original preservation after deletion are not complete.
- Alert outbox is a local record, not a push provider. Real Xiaomi/iPhone locked-device notifications remain NOT VERIFIED and block communication release.
- World opens the approved static scene only on demand in a separate frame. No avatar presence, location restore or 3D integration in this batch. Physical phone and mainland China evidence remains outstanding.
- The synthetic ZIP export includes referenced original bytes and a checksum manifest, limited to 32 MiB. It is not encrypted, cannot replace independent backups or full production account recovery, and does not include diaries. No E2EE or administrator-private diary. Do not store intimate or private information until the trust model, backup and recovery are approved.

These limits are reviewed in `docs/phase-ii-production/STATUS.md` and the Gate II-C evidence. Do not mistake local proof for release acceptance.
