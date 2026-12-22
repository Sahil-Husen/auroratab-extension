# Contributing to AuroraTab

Thanks for helping improve AuroraTab. Contributions of all sizes are welcome, including bug reports, documentation, accessibility fixes, and features.

## Before you start

- Search existing issues to avoid duplicates.
- For a significant feature or design change, open an issue first to discuss the approach.
- Keep the experience simple and welcoming to everyday users, students, and developers.
- Avoid adding dependencies or build steps unless there is a clear benefit.

## Local development

1. Fork and clone the repository.
2. Open the project folder in your editor.
3. Load the folder containing `manifest.json` as an unpacked extension from your browser's extensions page.
4. Make your changes and click **Reload** on the extension card to test them.
5. Open a new tab and test the relevant interactions, including keyboard use and smaller screens where applicable.

## Quick checks

Run these commands before opening a pull request:

```bash
node --check js/app.js
node --check js/weather.js
node --check js/store.js
node --check js/background.js
```

Also test the changed feature in a Chromium-based browser. If your change affects notes or settings, verify that existing saved data remains available after reloading the extension.

## Pull requests

- Use a clear title and explain what changed and why.
- Link the issue, if there is one.
- Include screenshots or a short screen recording for visual changes.
- Mention the browser(s) you tested.
- Keep pull requests focused; avoid unrelated formatting changes.

## Reporting security issues

Please do not publish secrets, personal data, or exploitable security details in a public issue. Contact the repository owner privately using the contact method listed on their GitHub profile.
