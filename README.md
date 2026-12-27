# Chess.com Semi-Blind Checkers

![Chess.com Semi-Blind Checkers Preview](docs/preview.png)

A lightweight, **100% cosmetic** browser extension and mobile userscript that replaces all chess pieces on **Chess.com** with **checkers discs** for semi-blindfold visualization training — working across **desktop** and **phone**.

---

## Why Semi-Blind Checkers?

In full blindfold chess, all pieces are invisible. **Semi-blindfold (checkers) mode** is a proven stepping stone for board visualization:
- You still see **where** pieces are located and **which color** they belong to (cream discs for White, dark charcoal discs for Black).
- You must mentally track **what** each piece is (King, Queen, Rook, Bishop, Knight, or Pawn) as the game progresses.

---

## Features

- **Works Everywhere on Chess.com:** Supports the Bots page (`/play/computer`), Live & Daily games, Puzzles, and Analysis boards.
- **Shadow DOM + Light DOM Support:** Automatically injects scoped styles into both `document.head` and `<wc-chess-board>` / `<chess-board>` `shadowRoot` instances, surviving SPA navigation.
- **Scoped Safely:** Replaces **board pieces only** — promotion dialogs (`.promotion-window`) and move lists remain completely untouched.
- **Simple On/Off Toggle:** Instant, zero-reload toggle via the extension popup (or a floating `Checkers: ON/OFF` pill in the mobile userscript).
- **Desktop & Phone Ready:** Manifest V3 extension for desktop & extension-capable Android browsers, plus a standalone Userscript for iOS Safari & Android.
- **Fair Play & Privacy Safe:** Zero chess engines, zero move hints, zero board scraping, zero telemetry, and zero external network requests (all checker SVGs are embedded inline).

---

## Installation

### 1. Desktop (Chrome, Edge, Brave, Arc)
1. Clone or download this repository:
   ```bash
   git clone git@github.com:tawfiqkhalilieh/semi-blind-chess.git
   ```
2. Open `chrome://extensions` (or `edge://extensions`) in your browser.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the `semi-blind-chess/` directory.
5. Open [Chess.com Bots](https://www.chess.com/play/computer) or any Chess.com board and click the extension icon to toggle **Checkers Mode** On/Off.

### 2. Phone — Android
Standard Chrome on Android does not support Chrome Web Store extensions, so choose either option below:
- **Option A — Extension-Capable Browser (Recommended):**
  Install **Kiwi Browser**, **Microsoft Edge (Android)**, or **Firefox for Android**, then load the unpacked extension folder (or a `.zip` of this repo) from the browser's Extensions menu.
- **Option B — Userscript (Any Android Browser):**
  Install **Tampermonkey** or **Violentmonkey** and import [`userscript/chess-semi-blind.user.js`](userscript/chess-semi-blind.user.js). A tappable `Checkers: ON/OFF` pill will appear in the bottom-right corner on Chess.com.

### 3. Phone — iPhone / iPad (iOS Safari)
1. Install the free **Userscripts** (or **Tampermonkey**) Safari extension from the App Store and enable it in **Settings → Safari → Extensions**.
2. Add [`userscript/chess-semi-blind.user.js`](userscript/chess-semi-blind.user.js) to your Userscripts folder and grant permission for `chess.com`.
3. Visit `chess.com` in Safari and tap the `Checkers: ON/OFF` pill in the bottom-right corner.

---

## How It Works

Modern Chess.com boards render inside a custom `<wc-chess-board>` web component that often encapsulates `.piece` elements inside a **Shadow DOM** (`shadowRoot`). Static extension CSS files cannot pierce Shadow DOM boundaries.

1. `src/content.js` injects a `<style id="chess-semi-blind-styles">` tag into both `document.head` and every `<wc-chess-board>` / `<chess-board>` `shadowRoot`.
2. A `MutationObserver` and `popstate`/`hashchange` listeners detect newly mounted boards when navigating between Chess.com pages.
3. CSS selectors target `.piece.wk`–`.piece.wp` (White checker disc) and `.piece.bk`–`.piece.bp` (Black checker disc) while explicitly excluding `:not(.promotion-piece):not(.promotion-window .piece)`.
4. Toggling Off in `src/popup.html` updates `chrome.storage.local` and notifies active Chess.com tabs to remove the injected `<style>` tags immediately.

---

## Project Structure

```text
.
├── manifest.json                   # Manifest V3 config (Chrome, Edge, Brave, Firefox Android)
├── src/
│   ├── content.js                  # Light DOM + Shadow DOM style injector & observer
│   ├── popup.html                  # Responsive extension popup UI
│   ├── popup.css                   # Dark-mode, touch-friendly popup styles
│   └── popup.js                    # Storage sync & live tab messaging
├── userscript/
│   └── chess-semi-blind.user.js    # Standalone mobile/desktop userscript with floating toggle
├── assets/
│   └── icons/                      # Extension icons (16x16, 48x48, 128x128)
├── docs/
│   ├── preview.html                # Interactive local board + popup preview harness
│   ├── preview.png                 # Rendered visual preview for documentation & support
│   └── SUPPORT_EMAIL.md            # Pre-drafted Chess.com support & CWS permission request
├── tests/
│   └── test_dom.html               # Automated Shadow DOM / Light DOM verification suite
├── LICENSE                         # MIT License
└── README.md
```

---

## Verification & Testing

You can run the headless Chrome verification suite against `tests/test_dom.html` to verify Light DOM, Shadow DOM, promotion-dialog exclusion, and On/Off toggling:

```bash
node --check src/content.js && node --check src/popup.js && node --check userscript/chess-semi-blind.user.js
google-chrome --headless=new --disable-gpu --no-sandbox --dump-dom "file://$(pwd)/tests/test_dom.html"
```

---

## Chrome Web Store & Chess.com Permission

Before publishing to the Chrome Web Store, submit the pre-drafted request in [`docs/SUPPORT_EMAIL.md`](docs/SUPPORT_EMAIL.md) via [https://www.chess.com/support](https://www.chess.com/support) with [`docs/preview.png`](docs/preview.png) attached.

To package the extension for upload:
```bash
zip -r chess-semi-blind-plugin.zip manifest.json src/ assets/
```

---

## Disclaimer & License

This is an independent, unofficial community visualization tool and is not affiliated with, endorsed by, or sponsored by Chess.com, LLC.

Released under the [MIT License](LICENSE).
