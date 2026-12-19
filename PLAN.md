# Quest View · Quest Stop

Updated December 18, 2026 UTC. A new buildathon companion to the existing Quest View mobile pilot.

## What the wearer does first

Start a Riverside walk without setting up a device. A Bluetooth prompt or a missing reading could otherwise stop the first session. Today opens with a labelled practice session and a visible Start walk control. My Gear offers an optional connection. The walk timer works with no heart signal.

**The demo story**

Walk → pause and resume → finish → rate effort → earn a reward → collect a drink at a simulated station. For a short presentation, finish after ten seconds. The suggested 15 minutes is optional. The experience rewards participation equally at every pace.

## Current demo and next mobile milestones

| Area | Demonstrable today | Native acceptance criteria |
| --- | --- | --- |
| Today | Warm charcoal, persimmon, sage and Atkinson. One illustrated walk, a labelled heart source, steps and a seven-day record. | Bring these patterns into Flutter's Today and My Week. Retain the native iPhone takeaway, Dynamic Type and VoiceOver. Use the existing asset palette, a two-column tablet layout, and translated EN/KO/JA labels. |
| Multiple wearables | qLoop, Everyday Polo and Quest Stride fixtures. A Web Bluetooth adapter can connect multiple standard heart monitors in compatible browsers. The user chooses the primary source. | Map each sample to source, timestamp, contact and quality. Keep qPad as the hub for supported garments and shoes. Test with two physical monitors, sensor swaps and a disconnected primary. Never add two step totals for the same interval. |
| Workouts | Persistent active time and pause state, visible Pause or Resume, effort entry from 0 to 10, a one-week history and a private family-note preview. Missing, stale and stopped readings clear the number. | Preserve every pause interval across a locked screen and process restart. Exclude paused time from both coverage and elapsed time. Require one saved recap after reconnect. Retain the independent pilot gates for heart rate and predicted effort. |
| Engagement | 40 demo points and a three-day practice streak at first open. A saved walk adds 20 XP, 20 points and at most one streak day. A redeemed drink costs 60 points. | Use a unique completion key per workout and an atomic ledger in a new SQLite migration. Keep XP distinct from redeemable value. Test a missed day, timezone change, interrupted save, and zero rating. Reward the action regardless of heart rate, intensity or duration. |
| Quest Stop | QR and six-digit code, two-minute expiry, cancellation, wrong-code retry, simulated scan and one local receipt with zero charge. | Keep the demo simulated. Real dispensing requires a separate agreed machine protocol, authenticated machine identity, server reservation, idempotent acknowledgement and rollback on failed dispense. Only an opaque one-time token crosses to the kiosk. |
| Accessibility | Text labels and static art remain readable without animation. Keyboard and reduced-motion paths run in browser tests. | Check TalkBack, VoiceOver, large text and switch control on hardware. For later motion, bind the existing editable Rive source directly to running, paused and idle, with the static equivalent. Verify the packaged runtime asset separately. |

## Design review from Mobbin

These are iOS references. Each link goes to the inspected screen. The artwork, navigation, controls, tokens and copy in the demo belong to Quest View.

| Flow | Borrowed pattern | Rejected pattern |
| --- | --- | --- |
| Daily view | [WHOOP](https://mobbin.com/screens/f5784d3a-d546-44c7-b0c6-5b7c34667a60?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) uses compact metrics on charcoal. [Bevel](https://mobbin.com/screens/746c3b08-afd9-4790-945c-ac254f31f41c?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) places a written takeaway beside measured values. Quest Stop leads with one achievable walk. | Three equal score rings and promotional cards would push Start walk below the first screen. |
| Source choice | [WHOOP integrations](https://mobbin.com/screens/5d76dd8a-b24b-4693-a318-ec4795330d0d?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) labels connection groups. [Superpower](https://mobbin.com/screens/4a9ddf72-cb16-49c9-98be-6b05401e038d?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) gives adding a device one clear action. | An empty device setup screen before the first walk. |
| During exercise | [Oura](https://mobbin.com/screens/943701a9-5313-45c4-8385-bf5f54734694?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) preserves a missing reading. [Withings](https://mobbin.com/screens/a53944b9-3240-4cbd-a1b3-1591a85fddad?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) keeps two bottom actions. [Fitbit](https://mobbin.com/screens/1839e953-ee7e-4259-8047-807e253dd3cb?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) gives the main figure room. | Icon-only controls and a map that would require location access. |
| Motivation | [Duolingo completion](https://mobbin.com/screens/a5edfc91-474c-4ff6-b1b2-e418bfe5a383?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) celebrates the completed action. [Duolingo quests](https://mobbin.com/screens/f35dbc35-4569-483e-9d66-cc3a7832b8f2?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) shows progress toward a reward. | Speed grades, multiple competing challenges and rewards tied to exertion. |
| Collection | [sweetgreen](https://mobbin.com/screens/7b45b148-b448-4371-8b72-cc43c362a54a?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) puts the QR code near the balance. [UNIQLO](https://mobbin.com/screens/8cb9ffe8-eb75-49f3-834d-932a888d10ba?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) makes redemption instructions prominent. [7-Eleven mobile checkout](https://mobbin.com/screens/f89d3f27-6a77-4764-9a8b-d7b350209697?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) gives a completed transaction its own receipt. | Payment, tipping and staff-only controls. The 7-Eleven example is checkout. A matching Lawson printer flow did not surface. |

## Verification and buildathon record

- Browser scenarios passed at 320 × 620, 390 × 844, 768 × 1024 and 1280 × 800 in isolated desktop Brave. Those runs covered keyboard activation, focus after pause, reduced motion, restart with the chosen demo source, sensor loss during a walk, a family-note preview, wrong PIN, expiry, cancellation, receipt persistence, denied pairing and two mock Bluetooth sources. Seven logic tests cover timekeeping, parsing, signal validity, rewards and replay protection.
- Real device pairing and iOS/Android screen-reader testing remain open. The sample values are fixtures. Heart-rate accuracy and effort estimation require the separate participant pilot. A QR code carries just a demo prefix, machine number and pickup code. The local machine simulates a scan.
- The standalone project began December 18 UTC. Earlier Flutter and SwiftUI work, design tokens, and the existing brand are prior work. Fireworks Nexus Auto through Claude Code generated the initial reward and pickup state transitions. Codex integrated the module, hardened invalid inputs, implemented the interface and browser adapter, and ran the tests. ImageGen produced the original river landscape. No app data goes to Nexus at runtime.
