# Recovery record
Original /workspace/moonpine-christmas was an unborn local repository. Preserve it unchanged. The approved source and independent /workspace/recovery/Moonpine-Gate-F-Approved.zip both match SHA-256 81e11a29cd21620757db015acc9bcc2eef9194d175fc5cbb3d6bbf9615eb05d4. Both passed CRC and unique safe path checks. All 334 restored files matched the live originals byte for byte.

Baseline 0ab427a on main is tagged gate-f-exterior-approved. Development branch interior/development contains separate audit input commit 60e3997. Original art provenance is in the asset register. Manifest ISC, Three.js MIT. Preserve third-party license notices in the lockfile and tooling. No private key, common token pattern or .env file found by baseline scan. Dependencies, builds, caches and environment files excluded. No remote configured.

Restore into a new empty directory. Check the ZIP digest and member paths, extract its moonpine-christmas subtree, compare every relative path and byte with the baseline tree, install locked tools, build and test. For later milestones restore a new clone from a verified local bundle and check out the desired tag there. Preserve the source archive and original checkout. No destructive cleanup, reset, force push or unapproved remote.

## Stage 09 work in progress

The last passed checkpoint is `interior-stage-08-pass` (5f12d18). The local `/workspace/recovery/Moonpine-stage-09-work.tar.gz` contains the changed source, tests, tools, records and evidence relative to that checkpoint. Its sibling SHA-256 file verifies the archive. Restore into a fresh clone of the Stage 08 bundle checked out at the passed tag. Verify the archive digest, inspect the file list, then extract the overlay in that clone. No file deletions are required. Build and run the tests there. Keep the original repository and the Stage 08 bundle untouched. This recovery snapshot confers no stage approval.

## 08b · Furnishing overlay

Preserve the Stage 08 bundle and the Stage 09 working archive above. For the furnished build, restore those two layers first in a fresh directory. Verify `/workspace/recovery/Moonpine-stage-08b-over-09.tar.gz` against its sibling SHA-256 file. Inspect its paths and extract this final overlay there. Some integration files intentionally replace the Stage 09 copies. No deletions are needed. Install locked dependencies and run the production build and tests. Omit the final overlay to recover exactly the earlier Stage 09 working version. The stage tag remains at 08 until the Stage 09 hardware review passes.

## 09b · Working overlay

Base commit `a5599ce182cc64d0ecb53b7271404afd7f317cb4` contains the previous Stage 09 work and Stage 08b furnishings. It is the verified GitHub checkpoint. Use a new checkout of that commit, without either of the earlier overlays. Verify the sibling SHA-256 file for `/workspace/recovery/Moonpine-stage-09b-work.tar.gz`, inspect its relative paths and extract in the new checkout. No tracked files need removal. Install locked dependencies, run `npm run build` and `npm test`. The overlay is a local working snapshot pending hardware review.

## Stage 10 · Presentation review

Start with a fresh clone containing a5599ce. Verify and fetch HEAD from the incremental local bundle `/workspace/recovery/Moonpine-09b-owner.bundle`, then check out 4065ff7 in that fresh clone. This retains the owner's Stage 09b approval separately from hardware verification. Verify the sibling SHA-256 file and inspect the relative paths of `/workspace/recovery/Moonpine-stage-10-work.tar.gz` before applying that overlay. No deletions are needed. Install locked dependencies, build and run the tests. Stage 10 is awaiting owner review.
