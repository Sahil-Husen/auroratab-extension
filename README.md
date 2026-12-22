# AuroraTab

A calm, minimal new-tab dashboard for everyday browsing, study, and development. AuroraTab brings search, useful shortcuts, local weather, a focus timer, and distraction-free quick notes into one personal start page.

![AuroraTab](assets/wallpapers/wallpaper.png)

## Features

- **Three workspaces:** Everyday, Study, and Dev shortcut collections.
- **Quick Notes:** A full-screen writing space with numbered notes, previous/next navigation, completion status, and automatic saving.
- **Local weather:** Current conditions from [Open-Meteo](https://open-meteo.com/), using your browser's location permission. No API key is required.
- **Focus timer:** A simple 25-minute focus sprint with start, pause, and reset.
- **Search choices:** Search with Google, DuckDuckGo, GitHub, Stack Overflow, or YouTube.
- **Personalisation:** Built-in wallpapers, custom wallpaper URL, add/edit/remove personal Quick Access shortcuts, and 12/24-hour clock.
- **Shortcut management:** Add a website by name and URL, edit or remove your personal shortcuts, and keep them saved locally between browser sessions.
- **Local-first storage:** Preferences and notes are stored in the browser using `chrome.storage.local`. No account or AuroraTab server is required.
- **No build step:** Plain HTML, CSS, and JavaScript. No package installation is needed.

## How to Install (Takes Less Than 1 Minute)

You don't need any coding knowledge to use AuroraTab. Just follow these 5 simple steps on **Google Chrome, Microsoft Edge, Brave, or Opera**:

### Step 1: Download the Extension
1. Click the green **`<> Code`** button near the top of this page.
2. Click **Download ZIP**.
3. Go to your **Downloads** folder, right-click the downloaded ZIP file, and click **Extract All** (or **Unzip**).
   > **Tip:** Move the extracted folder somewhere safe like your **Documents** folder so you don't accidentally delete it later.

### Step 2: Open Your Browser's Extensions Page
1. Open a new tab in your browser.
2. Type **`chrome://extensions`** in the address bar at the top and press **Enter**.
   - *(Using Microsoft Edge? Type **`edge://extensions`** instead.)*
   - *(Using Brave? Type **`brave://extensions`** instead.)*

### Step 3: Turn On Developer Mode
1. Look at the **top-right corner** of the Extensions page.
2. Click the switch next to **Developer mode** so it turns **ON** (blue).

### Step 4: Add AuroraTab to Your Browser
1. Click the **Load unpacked** button in the **top-left corner**.
2. Find and open the folder you unzipped in Step 1.
   - *Note:* If there is another folder inside it, open it until you see files like `manifest.json` and `newtab.html`, then click **Select Folder**.

### Step 5: Open a New Tab & Hide the Bottom Bar
1. Press **`Ctrl + T`** (Windows) or **`Cmd + T`** (Mac) to open a new tab.
2. If your browser asks *"Change back to Google?"*, click **Keep it**.
3. **Remove the white bar at the bottom of the screen:**
   - Click **Customize Chrome** in the bottom-right corner.
   - Scroll down and turn **OFF** the switch for **Show footer on New Tab page**.

---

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
