# AuroraTab

A calm, minimal new-tab dashboard for everyday browsing, study, and development. AuroraTab brings search, useful shortcuts, local weather, a focus timer, and distraction-free quick notes into one personal start page.

![AuroraTab](assets/wallpapers/AuroraTab Dark Glass Dashboard.png)

## Features

- **Three workspaces:** Everyday, Study, and Dev shortcut collections.
- **Quick Notes:** A full-screen writing space with numbered notes, previous/next navigation, completion status, and automatic saving.
- **Local weather:** Current conditions from [Open-Meteo](https://open-meteo.com/), using your browser's location permission. No API key is required.
- **Focus timer:** A simple 25-minute focus sprint with start, pause, and reset.
- **Search choices:** Search with Google, DuckDuckGo, GitHub, Stack Overflow, or YouTube.
- **Personalisation:** Built-in wallpapers, custom wallpaper URL, custom shortcuts, and 12/24-hour clock.
- **Local-first storage:** Preferences and notes are stored in the browser using `chrome.storage.local`. No account or AuroraTab server is required.
- **No build step:** Plain HTML, CSS, and JavaScript. No package installation is needed.

## Install AuroraTab

### Option 1: Install from source (Chrome and Chromium-based browsers)

1. Download this repository: click **Code → Download ZIP**, then extract it. Or clone it with Git:
   ```bash
   git clone https://github.com/YOUR-USERNAME/auroratab.git
   ```
2. Open the browser's extensions page:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Brave: `brave://extensions`
3. Turn on **Developer mode**.
4. Select **Load unpacked**.
5. Choose the extracted `aurora-tab` folder—the folder that contains `manifest.json` directly.
6. Open a new tab. If your browser asks whether to keep the extension's new-tab page, confirm.

Keep the extracted folder in place after installation. If you move or delete it, the unpacked extension may stop working.

> **Note:** This is a developer-mode installation. Anyone can use the source, but installing from source requires enabling Developer mode. For a one-click install, publish an approved release through the Chrome Web Store or another supported extension store.

### Option 2: Update after downloading a newer version

1. Replace the old extracted project folder with the new version, or extract the new version to a new folder.
2. Open the extensions page and click **Reload** on AuroraTab. If you used a new folder, remove the old unpacked entry and load the new folder.
3. Reopen a new tab.

## Weather and location

AuroraTab requests browser location access so it can ask Open-Meteo for local weather. The weather service does not require an API key. If you deny location access, the weather card cannot show local conditions. Allow location access for the extension/site in your browser settings, then reload AuroraTab or activate the weather card to retry.

Weather requests use the Open-Meteo Forecast API. Weather data is provided by a third party; see [Open-Meteo's website](https://open-meteo.com/) for its terms and attribution requirements.

## Privacy

- AuroraTab does not require an account.
- Notes and preferences are saved locally in the browser's extension storage.
- Weather uses browser geolocation and sends coordinates to Open-Meteo to retrieve local conditions.
- Custom wallpaper URLs are loaded from the URL you provide.
- The project does not include analytics or telemetry code.

## Project structure

```text
aurora-tab/
├── assets/
│   ├── icons/             # Extension icons
│   └── wallpapers/        # Built-in background themes
├── js/
│   ├── app.js             # Dashboard, notes, settings, and shortcuts
│   ├── background.js      # Extension service worker and initial defaults
│   ├── icons.js           # Icons and workspace shortcut presets
│   ├── store.js           # Local settings storage
│   ├── timer.js           # Focus timer
│   └── weather.js         # Open-Meteo weather integration
├── .github/               # GitHub issue templates
├── LICENSE
├── manifest.json          # Manifest V3 configuration
├── newtab.html            # New-tab page markup
└── styles.css             # Interface styles
```

## Development

No dependencies or build tools are required.

1. Clone or download the repository.
2. Load the project folder as an unpacked extension using the steps above.
3. Edit the HTML, CSS, or JavaScript files.
4. Return to the extensions page and click **Reload** on AuroraTab.
5. Open a fresh tab to test your changes.

Before submitting changes, check the JavaScript files for syntax errors:

```bash
node --check js/app.js
node --check js/weather.js
node --check js/store.js
node --check js/background.js
```

## Contributing

Bug reports, accessibility improvements, ideas, and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. When reporting a bug, include your browser and version, steps to reproduce it, and any relevant console errors. Do not include private information or location coordinates.

## Roadmap ideas

- Browser-store release for easier installation.
- More workspace presets and import/export for personal settings.
- Optional note export and backup.
- More accessibility and responsive-layout testing.

## License

AuroraTab is Free and open-source released under the MIT License. Made by Sahil Husen. See [LICENSE](LICENSE).
