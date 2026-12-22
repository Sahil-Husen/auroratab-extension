const DEFAULTS = {
  mode: "dev",
  wallpaper: "assets/wallpapers/midnight-nord.jpg",
  searchEngine: "https://www.google.com/search?q=",
  use24Hour: false,
  notes: "",
  customLinks: []
};

export async function getSettings() {
  if (typeof chrome !== "undefined" && chrome.storage) {
    return new Promise((resolve) => {
      chrome.storage.local.get(["auroraSettings"], (res) => {
        resolve({ ...DEFAULTS, ...(res.auroraSettings || {}) });
      });
    });
  }
  const raw = localStorage.getItem("auroraSettings");
  return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
}

export async function saveSettings(partial) {
  const current = await getSettings();
  const next = { ...current, ...partial };
  if (typeof chrome !== "undefined" && chrome.storage) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ auroraSettings: next }, () => resolve(next));
    });
  }
  localStorage.setItem("auroraSettings", JSON.stringify(next));
  return next;
}
