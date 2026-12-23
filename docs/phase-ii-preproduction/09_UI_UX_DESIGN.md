# Our Little Universe · UI and UX direction

Planning only · companion to [product requirements](02_PRODUCT_REQUIREMENTS.md). Proposed treatments and test targets, **NOT VERIFIED**. No new art, renderer or service is required for this document.

## Two kinds of arrival

**Major World regression test:** [archived phone hall](../../evidence/interior/10/phone-hall.png) faces an uninformative wall. Test D051 entry, return and resume on both physical phones in both orientations. Require a recognizable onward landmark or actionable direction cue, reachable exit and unobscured controls without camera snapping. Capture first frame and uninterrupted turn; review camera/cue proposal before any change. Not evidence of a collision trap.

For an evening together, open Home to a blue-hour view of the village. A warm path leads from two pools of lamplight toward Moonpine Castle. For a quick reply, open Chat directly to the unread line and composer. The second path must work even if every scenic asset fails.

Before authentication show only the title, language and sign-in on a generic winter background. After authentication, Home can say “Miles · Shenzhen” and “Yun · Chongqing” or “Miles · 深圳” and “Yun · 重庆”. These are chosen labels, never a location report. At night, “Leave Yun a note” / “给 Yun 留句话” is more useful than announcing how long someone has been away. Use the partner’s actual display name. Never invent a greeting from them.

## Four ways to make Home cinematic

1. **Art-directed still — recommended baseline.** A responsive, compressed render of the approved world with separate wide and tall crops. Keep warm windows, tree and castle silhouette readable. Fast, predictable and still beautiful with motion disabled. Costs a deliberate composition pass per crop; one center crop would lose the road.
2. **Layered still with restrained motion — optional enhancement.** Separate distant sky, rooftops and foreground flakes. A short drift of snow lends depth without loading a scene. Costs extra transfers and compositing; bad masks create halos. Add only after testing on target phones. No gyro, pointer tracking or endless loop.
3. **Short prerecorded shot.** A slow approach along the bridge gives precise lighting and framing. Higher transfer, decoding and battery cost, plus visible loop seams. Reserve for an explicit “Play a winter scene” action with poster, pause, replay and no autoplay audio. Never a loading screen.
4. **Live 3D arrival.** Best continuity into a shared walk, but shader compilation, GPU use and unsupported devices make it unsuitable for landing. Use only after explicit World entry, with cancel and map fallback. Never prewarm it from Chat or Home.

Choose the still first. Render controls and text independently over a solid dusk fallback; artwork must never move a button when it arrives. Direct Chat requests no hero, video, scene, models, shaders, world audio or WebGL context. No intro timer, loading percentage without measured progress or mandatory “Enter” step. Data saver keeps the smallest still or plain background; reduced motion stops decorative movement and camera sweeps. Sound is off until requested.

## Visual language

- Use midnight blue for surroundings, dark ink for reading, warm ivory for paper and muted amber for action and focus against dark surfaces. Keep rose for small personal accents. Use words and icons for delivery, errors and unread state. Persistent reading surfaces are opaque; never place chat text over snow.
- Reserve a bookish serif for the title, dates on keepsakes and letter headings. Use system sans with Simplified Chinese fallbacks for controls and conversation. Start body text at 16 CSS px with about 1.5 line height; permit text scaling and natural CJK line breaks. Keep long letters near 60 Latin characters or 32 Han characters per line.
- Use a consistent 4 px spacing unit, 16–24 px panel insets and modest corners. Repeat the lantern as a destination marker and the envelope as a letter affordance. Avoid decorative hearts on every control, game currencies and dense dashboard cards.
- Small feedback belongs at the action: a check and “Saved to Memories” / “已保存到回忆” with View. A failed save stays beside the item. Announce success once, not with a full-screen celebration.

## Navigation and responsive composition

Stable order: **Home / 首页 · World / 世界 · Chat / 聊天 · Memories / 回忆 · Us / 我们**. Show selected state, icon and label. Unread count has an accessible name. Back closes the topmost viewer, then details, then returns to the prior destination and scroll position. Preserve unsent text, selection and the current history anchor through rotation and language changes.

- **Wide desktop (starting around 1024 CSS px):** left navigation rail, centered reading column, optional right inspector for search, shared media or details. No empty contact list for a single partner. Home places copy on the darker side of the scene and leaves the castle unobscured. World gets the remaining viewport; Chat can dock beside it.
- **Portrait phone and narrow windows:** one task per screen, safe-area-aware bottom tabs, thumb-reachable Chat, tall hero with text below the skyline. Keep the primary action visible before scrolling. Details open as full pages; action sheets have a visible close button. With the keyboard open, collapse tabs, keep the composer above the keyboard and provide a clear way back.
- **Short landscape:** prioritize height over width. Move tabs to a compact side rail; place Home copy beside the scene. Collapse optional headers and inspectors before shrinking text. With keyboard visible use a dedicated compose view if needed. World keeps movement and camera zones clear of notches, browser gestures and chat; allow swapping hands.
- **Intermediate widths and zoom:** add a second pane only when both tasks fit. Otherwise open details over a single column. Respond to available space, not device names. Never require rotation, hover or fullscreen.

## Screen contracts

**Home.** First action is “Message Yun” / “给 Yun 发消息” for Miles, reversed for Yun. Second is “Enter World” / “进入世界” when available, otherwise a labeled preview. Below, one optional memory or an invitation to create the first. No autoplay carousel. Hide photos and message previews in privacy mode. An offline banner never covers Chat.

**Chat.** Header shows partner, optional fresh presence and search. History opens at first unread or newest; while reading older messages, offer a new-message jump instead of stealing scroll. Group consecutive bubbles by author but keep speaker and time accessible. Show original context on reply, edited marker, selectable text, image descriptions, transfer progress and labeled delivery state. A visible More menu mirrors long-press, swipe and right-click. Search results open in context; Back restores query and result position.

Keep attachment, multiline draft, emoji and Send available. On narrow screens move secondary tools into Add. Desktop Enter sends only after composition ends; Shift+Enter adds a line, with an option to use a send shortcut instead. Mobile Return inserts a newline. Chinese candidate confirmation must never send. Show pending attachments above the composer with size, remove and retry. A failed item remains in place.

**Voice notes.** Microphone is labeled “Record voice note” / “录制语音消息”, never a handset. Ask permission on intentional activation only. Show elapsed time, limit, stop and discard; provide tap controls equivalent to holding. Stop opens playback review with explicit Send. Interruptions stop capture and explain whether audio survived. Playback has labeled seek, duration, speed and pause; offer an author-supplied text alternative. No automatic playback or upload to transcription services.

**World.** Entry sheet offers solo, invite or map. Show destination and partner consent before joining. Use an unobtrusive location label, map, Chat and Leave controls. Opening a panel suspends movement and releases pointer capture. Escape or visible Back returns focus to the invoking control. A shared viewpoint is optional and immediately escapable. Keep a text list equivalent to map pins with room, partner meeting point and accessible frame actions. On graphics loss offer map and full Chat; never restart a heavy load without asking.

**Memories.** Switch timeline/gallery without resetting date. Add from Chat or device, review date, optional location, caption, audience and copy behavior before Save. Show placeholders with text for unavailable media. A frame preview lets the author adjust crop without changing the original. Diary drafts say “Only you” / “仅自己可见”; publishing changes the label to “Both of us” / “我们两人可见”. Letters open as readable pages with an optional envelope transition and immediate Skip.

**Us.** Separate shared profile and dates from personal settings. Explain who sees each change. Place language, motion, text, sound, notifications, trusted devices and sign-out within easy reach. Keep destructive actions separate. Confirm who loses access, which copies remain and what cannot be undone. Gifts and capsules show sender, recipient and release zone before confirmation; sealed content stays hidden until authorized. Quiet hours and skipped prompts create no penalty.

## Connectivity, trust and recovery

- **First load:** show a stable shell and named loading state. Never display an empty history as if messages were deleted. A first offline visit with no cached shell cannot promise an app screen; document browser behavior separately.
- **Offline with cache:** “Offline · showing saved messages” / “当前离线，显示已缓存的消息”. Label stale data, suppress presence and replace unavailable media with Retry. Distinguish “Draft on this device” / “本机草稿” from “Queued · cancel” / “等待发送 · 取消”. If storage fails, warn before navigation and offer copy text.
- **Reconnect:** show “Checking messages…” / “正在同步消息…”. Reconcile before replacing pending bubbles. Keep edits and scroll position. Never mark queued as sent or read. If a conflict remains, offer both versions and a choice.
- **Failure:** “Not sent · retry” / “发送失败 · 重试” beside the message; preserve content. Explain size, quota or missing file separately. Denied microphone offers text; unavailable push offers in-app unread. Offline World offers saved map if available, never simulated partner activity.
- **Expired or revoked access:** obscure content immediately on detection, stop transfers and request sign-in. Do not expose private details in lock-screen alerts, page titles or error reports. After successful same-account reauthentication return to the intended task if still authorized.

## Accessibility, language and evidence

Target WCAG 2.2 AA for the interface and non-spatial alternatives. Use native landmarks, headings, descriptive controls, visible focus, logical keyboard order and focus restoration. Provide at least 44 × 44 CSS px touch targets, 4.5:1 normal text contrast, 3:1 large text and interactive boundaries. Verify against every artwork crop. Respect reduced motion, forced colors and zoom. Provide keyboard and single-tap alternatives to drag, pinch, hold and spatial movement. Announce new messages politely without rereading history; never announce every recording tick.

Offer English and 简体中文 before login and in Us, independently per person. Localize dates, plurals, errors, accessibility labels and permission explanations. Preserve user text, names and emoji exactly; never silently translate private writing. Test mixed Chinese/English search, long unbroken links, punctuation, emoji clusters, midnight date boundaries and explicit UTC+8 capsule deadlines.

Future review: capture both languages on desktop, narrow portrait down to 320 CSS px and short landscape, with keyboard, 200% text and 400% desktop zoom/reflow. Exercise screen readers, keyboard-only navigation, real Chinese IME, reduced motion, slow network, denied permissions, offline retry, revoked sessions and disabled WebGL. Compare direct Chat network traces against the zero-world requirement. Inspect real phone captures and both partners’ complete journeys; emulation alone cannot close device checks. Record independent visual and technical findings, fixes and retests. All evidence remains **NOT VERIFIED**.
