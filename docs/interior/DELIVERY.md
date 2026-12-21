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

## Download and device review

[Stage 11 release candidate](https://github.com/Mileslovesyun/Miles-and-Yuns-Universe/releases/tag/moonpine-11-rc1) includes the static build and its [SHA-256 checksum](../../evidence/interior/11/Moonpine-11.zip.sha256). Download both files into one folder and run `sha256sum -c Moonpine-11.zip.sha256`. All 54 packaged files matched the [build manifest](../../evidence/interior/11/dist.sha256) and a repeat production build. The repeat suite passed 127 tests and four GLB validations.

For local review, unzip into an empty directory and run `python3 -m http.server 8080 --bind 127.0.0.1` there. Open [the local garden walk](http://127.0.0.1:8080/?interior&castle&walk=garden&profile) on that computer.

For phone testing use the same path on a trusted server accessible from the phone. Test desktop Chromium and Firefox, Android Chrome and iPhone Safari with animation on. Walk through the doors, visit both towers and the conservatory, change the time, then return outside. Repeat after sustained use. In Display settings choose **Save walk report**. Keep reports private as they contain browser and GPU identifiers. Record any heat, input lag or visual defects along with the device model. See [device targets](PERFORMANCE_PLAN.md). The release candidate leaves physical validation and final owner sign-off open.
