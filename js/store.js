 

const DEFAULTS = {
  mode: "dev",
  wallpaper: "assets/wallpapers/midnight-nord.jpg",
  searchEngine: "https://www.google.com/search?q=",
  use24Hour: false,
  notes: "",
  quickNotes: [],
  activeNoteIndex: 0,
  customLinks: [],
  linksByMode: null
};

let writeQueue = Promise.resolve();

function normalizeLinkList(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((item) =>
    item &&
    typeof item.title === "string" &&
    typeof item.url === "string" &&
    /^https?:\/\//i.test(item.url)
  ).map((item) => ({
    title: item.title.trim().slice(0, 40),
    url: item.url,
    icon: typeof item.icon === "string" ? item.icon : "globe"
  })).filter((item) => item.title && item.url);
}

function normalizeSettings(value) {
  const settings = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const normalized = {
    ...DEFAULTS,
    ...settings,
    customLinks: normalizeLinkList(settings.customLinks),
    quickNotes: Array.isArray(settings.quickNotes)
      ? settings.quickNotes.filter((note) => note && typeof note.content === "string")
      : []
  };

  if (settings.linksByMode && typeof settings.linksByMode === "object" && !Array.isArray(settings.linksByMode)) {
    normalized.linksByMode = {
      general: normalizeLinkList(settings.linksByMode.general),
      student: normalizeLinkList(settings.linksByMode.student),
      dev: normalizeLinkList(settings.linksByMode.dev)
    };
  } else {
    normalized.linksByMode = null;
  }
  return normalized;
}

export async function getSettings() {
  if (globalThis.chrome?.storage?.local) {
    return new Promise((resolve, reject) => {
      chrome.storage.local.get(["auroraSettings"], (res) => {
        const error = chrome.runtime?.lastError;
        if (error) return reject(new Error(error.message));
        resolve(normalizeSettings(res?.auroraSettings));
      });
    });
  }

  try {
    return normalizeSettings(JSON.parse(localStorage.getItem("auroraSettings") || "{}"));
  } catch {
    return normalizeSettings({});
  }
}

export function saveSettings(partial) {
  const operation = writeQueue.then(async () => {
    const current = await getSettings();
    const next = normalizeSettings({ ...current, ...partial });
    if (globalThis.chrome?.storage?.local) {
      await new Promise((resolve, reject) => {
        chrome.storage.local.set({ auroraSettings: next }, () => {
          const error = chrome.runtime?.lastError;
          if (error) reject(new Error(error.message));
          else resolve();
        });
      });
    } else {
      localStorage.setItem("auroraSettings", JSON.stringify(next));
    }
    return next;
  });
  writeQueue = operation.catch(() => {});
  return operation;
}


 
