# Moonpine Castle · Stage 11 handover

[Presentation](../../evidence/interior/10/Moonpine-10.jpg) · [Furnished rooms](../../evidence/interior/08b/Moonpine-Stage-8b.html) · [Performance](PERFORMANCE_PLAN.md)

## Launch and restore

Use a fresh directory with Node 24 and WebGL 2.

```sh
git clone https://github.com/Mileslovesyun/Miles-and-Yuns-Universe.git
cd Miles-and-Yuns-Universe
npm ci
npm run build
npm test
npm run dev
```

Open the printed address with `/?interior&castle&walk=garden`. Turn toward the porch and approach the doors. Tap the action or press E. Use the same control for lighting and keepsakes. Return through the doors to the grounds. Use `/?interior` for a village start. Memory frames remain blank for owner content.

Serve the contents of dist at the root of a static HTTP or HTTPS site. Preserve the assets directory and filenames. Use the residence query above for direct entry. Opening index.html as a local file will not load the world correctly.

## Verification and release status

The application snapshot is 6e96731. The delivery commit adds documentation and verification records. Restore that exact application with `git switch --detach 6e96731` in a fresh clone before installation. The rehearsal used GitHub and a sparse working tree excluding historical evidence to fit temporary storage. The full history remains in Git.

[Build](../../evidence/interior/11/build.log) · [Regression tests](../../evidence/interior/11/tests.log) · [Protected views](../../evidence/interior/09b/difference.log) · [Touch emulation](../../evidence/interior/10/mobile.log)

The existing large JavaScript chunk advisory remains. Physical desktop and phone performance, real touch and thermal checks remain unverified. Use the profile route and Save walk report described in the performance plan. Final owner acceptance and hardware certification are pending. No public hosting was enabled.
