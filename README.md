# YouTube Minimal Focus

A lightweight Chromium extension that makes YouTube cleaner and more focused.

## Highlights

- Hide Shorts from feed/navigation areas.
- Hide right-side recommendations on watch pages.
- Enable a minimal mode for distraction-free watching.
- Fine-tune the interface with extra toggles:
	- Hide comments
	- Hide topic chips
	- Hide live chat
- Clean, modern popup UI (English).
- Low resource usage: no framework, no background service worker.

## Installation (Developer Mode)

1. Open `chrome://extensions/` in Chrome/Chromium.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the project folder (this repository root).

## Usage

1. Open YouTube.
2. Click the extension icon.
3. Toggle features from the popup.
4. Changes are applied instantly to active YouTube tabs.

If a setting does not apply on an already-open page, refresh that tab once.

## Project Structure

```text
.
|-- content.js      # Applies UI changes on YouTube pages
|-- popup.html      # Popup markup
|-- popup.css       # Popup styles
|-- popup.js        # Popup logic + settings sync
|-- manifest.json   # Extension manifest (MV3)
|-- icons/          # Extension icons (16/32/48/128)
|-- LICENSE
`-- README.md
```

## Permissions

- `storage`: Save user preferences with `chrome.storage.sync`.
- `tabs`: Apply updates to the active YouTube tab from popup.
- `host_permissions` for `https://www.youtube.com/*`: Run content script on YouTube only.

## Privacy

- No analytics
- No remote code
- No external API requests
- No user data collection

## Development

After code changes:

1. Go to `chrome://extensions/`.
2. Click **Reload** on the extension card.
3. Refresh YouTube tab to verify behavior.

## GitHub Release Checklist

1. Update `manifest.json` version.
2. Confirm icons exist in `icons/` (`16`, `32`, `48`, `128`).
3. Reload and test on `https://www.youtube.com/`.
4. Commit with a clear tag (example: `v1.0.1`).
5. Create a GitHub release and attach a zip of the project files.

## License

MIT. See `LICENSE`.
