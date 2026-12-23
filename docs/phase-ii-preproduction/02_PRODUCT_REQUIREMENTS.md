# Our Little Universe · Product requirements

Phase II proposal, planning only. Release numbers describe scope, not approvals. All future behavior and feasibility below: **NOT VERIFIED**. The [original brief](../BRIEF.md), [approval ledger](../APPROVALS.md) and [remaining checks](../PROGRESS.md) stand. Shared services would extend the original no-backend plan and require an explicit decision before implementation.

## Product promise

Miles in Shenzhen and Yun in Chongqing can reach each other in seconds, keep a moment for years, or take a walk together. A short message on a weak connection matters as much as a beautiful evening in Moonpine. Either person can enjoy the space alone. Nothing measures affection, rewards constant availability or pressures a reply.

Exactly two individual identities, one private space, equal everyday rights. No public signup, discovery, follower graph, third participant, group chat, advertising, location tracking, voice/video calls or marketplace. The city names are editable labels, never live positions. No invented relationship dates, photos, messages or activity.

## Five destinations

- **Home:** a quiet welcome, connection state, unread count and direct actions to write, revisit a memory or enter the world. No private excerpts by default. Never a mandatory interstitial.
- **World:** an explicit invitation to enter Moonpine. Before R2, offer a lightweight preview with honest availability, not a fake multiplayer button. Preserve access to the existing standalone experience separately.
- **Chat:** one persistent conversation; no inbox selection. Direct launch, deep link and notification entry bypass Home, World and all 3D dependencies.
- **Memories:** shared chronological collection, independent of the scene. Later becomes the source for frames, diaries and letters.
- **Us:** the two profiles, chosen cities, shared dates, personal language, accessibility, notification and privacy controls, sessions, recovery, export and sign-out. Later houses rituals and gifts.

See [UI and interaction decisions](09_UI_UX_DESIGN.md). Each release retains earlier requirements. A later feature must not become a dependency for an earlier journey.

## R0 · Establish feasibility before promising service

Future checks use synthetic content only. Record devices, browser versions, network conditions, region, date, failure cases, cost assumptions and reproducible evidence. Obtain a decision on:

1. Two-person provisioning, recovery without sharing passwords, revocation, private media access, threat model, operator visibility, encryption and backup/restore tradeoffs. Decide deletion windows, local persistence and ownership on separation before real content.
2. Reachability from Shenzhen and Chongqing on actual Wi-Fi and cellular networks: sign-in, reconnect, message round trip, large transfer, audio playback and notifications. Compare recurring storage, traffic, backup and operating cost; confirm applicable hosting and data-location requirements. Do not infer local availability from a remote desktop test.
3. Browser support on their phones and computers: Chinese input, recording/playback compatibility both ways, interrupted uploads, storage eviction, background suspension and installed versus browser notification restrictions. Agree size, duration, format and quota limits with clear fallback copy.
4. Cold Chat with WebGL unavailable and World assets blocked; agree measurable startup and send targets from real traces. Separately assess two clients in the existing village, castle transition, interior loading, scene memory release and map-only fallback. A world limitation can defer R2 without blocking chat.

Exit: name a viable private delivery path, document unsupported combinations and costs, agree on recovery and privacy behavior, or stop the affected release. No procurement, deployment or implementation authorization is implied.

## R1 · Daily communication and basic memories

**First visit and return.** Each person activates only their assigned identity, checks who will see content, chooses language and device trust, then opens Chat. Declining notifications or microphone access never blocks text. Returning users resume their intended destination after authentication; a stale link gives a safe route back. Lock expired sessions before revealing history; reject unknown users even with a copied attachment link.

**Messenger contract.** Lightweight refers to startup cost, not a stripped-down thread.

- Compose multiline plain text, links, emoji and stickers; support paste, file picker and desktop drag/drop. Preview photos, short videos, files and captions, remove individual selections, report limits before transfer, show per-item progress, cancel, retry, open fullscreen and explicitly download. No automatic third-party link previews.
- Record asynchronous voice notes by tap to start/stop or accessible hold/lock; show duration and cancel, preview, re-record or send. Provide seek, speed, pause and replay. Never transmit before Send. Denial or interruption returns to text with a clear recording outcome. No live audio session.
- Reply with jump to original, react/unreact, copy, edit own text with edited marker, forward within this pair, pin/unpin shared references, privately bookmark, select multiple items and save to Memories. Distinguish hide for me from withdrawing my own message for both. Confirm scope; leave an unavailable reference, not a leaked quote. Explain that downloaded copies cannot be recalled.
- Page older history without jumping; show dates, unread divider, jump to latest, search Chinese/English text and captions, filter by date, sender and type, browse shared media/files, return from results to prior position. Sync history, edits, withdrawals, unread position and bookmarks across authenticated devices.
- Pending, sending, accepted, delivered, read and failed are distinct. Accepted means durably stored; delivered requires recipient-device acknowledgement; read requires visible conversation and consent. Typing and availability are optional, expire when stale and never imply attention. Personal mute, quiet hours, preview controls and opt-in notifications; in-app unread works when push cannot.

**Keep a moment.** Yun selects a photo and caption from Chat or adds them directly, chooses the event date, optional place, title and description, reviews the shared audience and saves. Miles sees one dated item after confirmation, can open it from Home or Memories, favorite it privately and reply in Chat with a reference. Support text-only memories, timeline and gallery, search, date filters, author edits and confirmed removal. Preserve original media quality for retrieval; remove location metadata from shared previews. A saved memory is an explicitly disclosed separate copy. Offer review of linked copies on withdrawal; deleting a memory does not silently erase Chat.

**Exit journey:** with World blocked, Miles sends Chinese and English text, media and a voice note; Yun replies, finds an old message and saves a memory. Interrupt connectivity after acceptance but before acknowledgement, retry, reopen on another device and verify one ordered copy, correct unread state and playable media. Confirm a revoked session cannot retrieve new content.

## R2 · Walk together

Miles opens World, chooses solo or invites Yun via Chat to a named meeting point. Yun can decline quietly, join later or meet there using a 2D map. Joining requires explicit consent; no forced camera movement. Show both avatars, names, facing, walking, idle and wave, with independent controls. Support a shared sit/viewpoint and optional follow with instant exit. Multiple tabs must not create extra people.

Provide an overview map and castle floor maps with accessible destination lists, current room, partner marker only in a shared session, safe spawn, routes, meet, return and unstuck. Traverse village square → lantern road → bridge → castle exterior → interior and back. Keep Chat reachable as the same conversation; leaving for full Chat releases expensive rendering. Map-only users can choose meeting points, exchange messages and access linked memories without claiming live 3D.

**Exit journey:** two physical devices meet, cross scene boundaries both ways, separate, reunite and reconnect after sleep. Stale avatars fade; no duplicate invitations or permanent ghost. A graphics failure returns to map or Chat without losing drafts. No collision traps, forced teleport or loss of earlier journeys.

## R3 · Give memories a place

Choose a memory, preview crop and caption in a named frame, confirm placement, then open the same item from castle, map or collection. Replace or detach without deleting the source. Deleted sources clear thumbnails and leave a neutral empty frame. Resolve simultaneous edits with a visible choice, never silent overwrite.

Write dated diary entries with attachments and autosaved private drafts; explicitly publish to the pair. Compose a letter, preview recipient, seal and send, then open from a mailbox or Memories without a walk. Distinguish private draft, shared entry and sent letter. No public readership or forced read receipt.

**Exit journey:** verify draft isolation, interrupted editing, bilingual long-form reading, paired frame updates and source deletion from both accounts, including after reconnect.

## R4 · Optional rituals

Set mutual anniversaries, opt-in reminders, shared wishes and gentle question prompts. Send a small digital gift with a note; recipient can open later and revisit it. No payment, streak or reciprocal obligation. Create a time capsule with selected content, audience, date, time and explicit zone (default China Standard Time, UTC+8); preview, confirm, cancel before release under the agreed policy, then open together or separately. No early preview through notifications, search, exports or frame thumbnails for the recipient.

**Exit journey:** test changed device clocks, offline deadline, duplicate notifications and canceled release. Authoritative time controls release; reconnect reveals one eligible capsule, never an early or repeated gift. Muting rituals leaves Chat intact.

## R5 · Refine and preserve

Rehearse phone replacement, account recovery, export of bilingual text and original media, restore with links intact, storage exhaustion and retention/deletion requests. Recheck startup, battery, accessibility, world fidelity and long histories on actual devices. Improve friction identified by Miles and Yun; do not add engagement mechanics. Exit only after the pair can independently recover, communicate and revisit their archive and outstanding risks are documented.

## Failure and release rules

- Offline on a trusted device: show only authorized cached items with freshness, allow drafts and explicitly queued sends when storage permits. Otherwise explain session-only drafts or unavailable history before leaving. Never auto-send a draft. On reconnect revalidate identity, reconcile by stable operation identity, preserve order and surface conflicts. Missing local attachment requires reselection, not an empty send.
- Distinguish network failure, quota, permission, expired session and removed content. Preserve recoverable work, provide retry/cancel, and do not repeat destructive actions on ambiguous results. Clear private local state on sign-out; warn about unsent work first. No sensitive content in diagnostic logs or public URLs.
- At every release, repeat prior journeys in both languages and orientations, record visual and technical evidence separately, request independent inspection of each and resolve critical/major findings before progression. Report missing evidence as **NOT VERIFIED**. Historical visual approval is not proof of mobile performance, privacy or service readiness.
