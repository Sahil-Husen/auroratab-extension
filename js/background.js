chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["auroraSettings"], (res) => {
    if (!res.auroraSettings) {
      chrome.storage.local.set({
        auroraSettings: {
          mode: "dev",
          wallpaper: "assets/wallpapers/midnight-nord.jpg",
          searchEngine: "https://www.google.com/search?q=",
          use24Hour: false,
          notes: "",
          customLinks: []
        }
      });
    }
  });
});
