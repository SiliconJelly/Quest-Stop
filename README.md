# Quest Stop · Quest View

Quest Stop helps older adults enjoy everyday walks. Choose a wearable, log how a walk felt and exchange points for a simulated drink pickup.

**[Open Quest Stop on GitHub Pages](https://siliconjelly.github.io/Quest-Stop/)** · [Design notes](PLAN.md) · [Tests](test.cjs)

![Quest Stop showing a Riverside walk, a weekly streak and a reward](assets/preview.png)

## Try the demo

Use the live demo above or open `index.html` from a downloaded copy in a modern browser. The included assets work offline. You can also run `python3 -m http.server 8788 --bind 127.0.0.1` in this folder and visit [localhost](http://127.0.0.1:8788/).

1. Select **Start walk**. No permissions or sign-in are required. Optionally use **My Gear** first to switch between qLoop and Everyday Polo. Quest Stride supplies example steps.
2. Try **Pause**, **Resume** and **Finish**. The 15-minute suggestion is optional. Choose your own effort rating, including zero, and save it.
3. Choose **Redeem at Quest Stop**. Get a pickup code. Open the demo machine and enter the six digits within two minutes, or choose **Simulate scan**.
4. Find the receipt under **Rewards**. Check the walk and preview a private family note under **My Week**. Use **My Gear → Reset demo** to clear local walks, receipts and points.

The demo starts with 40 points and three practice days. A walk earns 20 XP and 20 points. The pickup costs 60 points. No money, goods or machine commands change hands. The QR contains a demo marker, station number and code. Browser-local checks illustrate the flow. A production machine would need authenticated, server-side redemption and dispense confirmation.

## Signals and privacy

- Use the Demo signal selector under My Gear to try waiting, stale and disconnected states. Demo values are fixtures. Selecting **Use without sensors** clears the demo readings.
- In browsers supporting Web Bluetooth, use a secure context such as HTTPS or localhost for **Pair heart monitor**. The adapter reads the standard Heart Rate Service. Pair a second monitor and choose a primary with **Use**. A missing packet for five seconds clears the displayed value. Re-pair after disconnection or reload.
- Device names and heart readings stay in memory. The timer, self-ratings, local reward balance and demo receipts persist in browser storage when available. Reset before handing over a shared device. Walks and sensor data stay in your browser. The hosted demo loads its static files from GitHub Pages.
- Physical garments, qPad, real vending and clinical accuracy remain unverified. The demo shows a personal rating only. See [the mobile plan and Mobbin review](PLAN.md) for Android and iOS work and test coverage.

## Reproduce the build

Run these commands from this folder. The browser app has no installation step.

```sh
python3 build.py ../Quest-Stop.html
node --test test.cjs
```

The optional browser test uses Node.js, Playwright Core and a Chromium-based browser. Set BROWSER_PATH to your browser executable. Set QFILE to check a different HTML file or QUEST_URL to test a deployment in a fresh browser profile. Set SHOT_DIR to save screen captures to a local folder.

```sh
npm install --no-save --no-package-lock playwright-core@1.66.1
BROWSER_PATH="/path/to/chromium" node test-browser.cjs
```

## Development record

This standalone companion was created on December 18, 2026 UTC. Quest View's earlier Flutter and SwiftUI work, Persimmon Quest branding and the existing palette informed the design. The browser implementation, reward flow and simulator were built for this project. This is a browser prototype.

- Fireworks Nexus Auto routed a Claude Code request to glm-5p3 for the initial JavaScript reward and pickup logic in [pass.js](pass.js). Its core contribution was the transition from an outstanding pass to a single debit and receipt. We refined time checks, balance and streak handling. The tests exercise invalid and repeated events.
- Codex implemented the interface, sensor logic, tests and packaging. ImageGen generated the original riverside illustration. Mobbin supplied design references only. No Nexus credential is needed at runtime.
- The source includes [Atkinson Hyperlegible Next](assets/OFL.txt), [Lucide icons](vendor/LUCIDE-LICENSE) and [QR Code Generator](vendor/QR-LICENSE). Their licence notices are included in the single-file build.
