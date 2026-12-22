import { getSettings, saveSettings } from "./store.js";
import { ICONS, PRESET_LINKS } from "./icons.js";
import { initWeather } from "./weather.js";
import { initTimer } from "./timer.js";

let state = {};
let clockTimer = null;

function renderWallpaper() {
  const bg = document.getElementById("app-bg");
  bg.style.backgroundImage = `url("${state.wallpaper}")`;

  document.querySelectorAll(".wp-thumb").forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.wp === state.wallpaper);
  });
}

function startClock() {
  if (clockTimer) clearInterval(clockTimer);
  const clockEl = document.getElementById("clock");
  const dateEl = document.getElementById("date-display");

  const update = () => {
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: !state.use24Hour
    });
    dateEl.textContent = now.toLocaleDateString([], {
      weekday: "long",
      month: "long",
      day: "numeric"
    });
  };
  update();
  clockTimer = setInterval(update, 1000);
}

function renderLinks() {
  const container = document.getElementById("quick-links");
  container.innerHTML = "";

  const baseLinks = PRESET_LINKS[state.mode] || PRESET_LINKS.dev;
  const allLinks = [
    ...baseLinks.map((item) => ({ ...item, custom: false })),
    ...(state.customLinks || []).map((item, idx) => ({ ...item, custom: true, idx }))
  ];

  allLinks.forEach((link) => {
    const tile = document.createElement("a");
    tile.className = "link-tile";
    tile.href = link.url;

    const iconSvg = ICONS[link.icon] || ICONS.globe;
    tile.innerHTML = `
      <div class="link-icon-wrap">${iconSvg}</div>
      <span class="link-title">${escapeHtml(link.title)}</span>
    `;

    if (link.custom) {
      const delBtn = document.createElement("button");
      delBtn.className = "remove-link-btn";
      delBtn.textContent = "✕";
      delBtn.title = "Remove shortcut";
      delBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const updated = state.customLinks.filter((_, i) => i !== link.idx);
        state = await saveSettings({ customLinks: updated });
        renderLinks();
      });
      tile.appendChild(delBtn);
    }

    container.appendChild(tile);
  });

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    const active = btn.dataset.mode === state.mode;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function initSearch() {
  const form = document.getElementById("search-form");
  const select = document.getElementById("engine-select");
  const input = document.getElementById("search-input");

  select.value = state.searchEngine;
  select.addEventListener("change", async () => {
    state = await saveSettings({ searchEngine: select.value });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    window.location.href = `${select.value}${encodeURIComponent(q)}`;
  });
}

function initNotes() {
  const dialog = document.getElementById("notes-dialog");
  const editor = document.getElementById("note-editor");
  const status = document.getElementById("note-save-status");
  const notes = Array.isArray(state.quickNotes) ? [...state.quickNotes] : [];
  if (!notes.length && (state.notes || "").trim()) {
    notes.push({ content: state.notes, createdAt: Date.now(), completed: false });
  }
  if (!notes.length) notes.push({ content: "", createdAt: Date.now(), completed: false });
  let activeIndex = Math.max(0, Math.min(Number(state.activeNoteIndex) || 0, notes.length - 1));
  let debounce;
  let saving = Promise.resolve();

  const persist = async () => {
    status.textContent = "Saving…";
    const snapshot = notes.map(note => ({ ...note }));
    saving = saveSettings({ quickNotes: snapshot, activeNoteIndex: activeIndex, notes: notes[0]?.content || "" });
    await saving;
    status.textContent = "Saved";
    renderSummary();
  };

  const renderSummary = () => {
    const count = document.getElementById("notes-count");
    const preview = document.getElementById("notes-preview");
    const label = document.getElementById("notes-preview-label");
    const filled = notes.filter(note => note.content.trim()).length;
    count.textContent = `${notes.length} ${notes.length === 1 ? "note" : "notes"}`;
    const current = notes[activeIndex];
    preview.textContent = current?.content.trim() || "Capture an idea before it slips away.";
    label.textContent = `Note ${activeIndex + 1} · ${filled} saved ${filled === 1 ? "note" : "notes"}`;
  };

  const renderNote = () => {
    const note = notes[activeIndex];
    document.getElementById("note-number").textContent = `Note ${activeIndex + 1}`;
    document.getElementById("note-position").textContent = `${activeIndex + 1} of ${notes.length}`;
    document.getElementById("note-date").textContent = note.createdAt ? new Date(note.createdAt).toLocaleDateString([], { month: "long", day: "numeric", year: "numeric" }) : "A fresh page for your thoughts";
    document.getElementById("note-state").textContent = note.completed ? "Completed" : "In progress";
    editor.value = note.content || "";
    document.getElementById("note-prev").disabled = activeIndex === 0;
    document.getElementById("note-next").disabled = activeIndex >= notes.length - 1;
    document.getElementById("note-finish").textContent = activeIndex === notes.length - 1 ? "Finish & next →" : "Finish note ✓";
    renderSummary();
  };

  const saveEditor = () => {
    notes[activeIndex].content = editor.value;
    notes[activeIndex].completed = false;
    status.textContent = "Unsaved changes";
    clearTimeout(debounce);
    debounce = setTimeout(persist, 300);
    renderSummary();
  };

  const createNext = async (finishCurrent = false) => {
    notes[activeIndex].content = editor.value;
    if (finishCurrent) notes[activeIndex].completed = true;
    if (activeIndex === notes.length - 1) {
      notes.push({ content: "", createdAt: Date.now(), completed: false });
      activeIndex = notes.length - 1;
    } else {
      activeIndex += 1;
      if (finishCurrent && activeIndex === notes.length - 1 && notes[activeIndex].content.trim()) {
        notes.push({ content: "", createdAt: Date.now(), completed: false });
        activeIndex = notes.length - 1;
      }
    }
    clearTimeout(debounce);
    await persist();
    renderNote();
    editor.focus();
  };

  document.getElementById("open-notes").addEventListener("click", () => { renderNote(); dialog.showModal(); });
  document.getElementById("close-notes").addEventListener("click", async () => { clearTimeout(debounce); notes[activeIndex].content = editor.value; await persist(); dialog.close(); });
  document.getElementById("notes-home").addEventListener("click", event => { event.preventDefault(); document.getElementById("close-notes").click(); });
  editor.addEventListener("input", saveEditor);
  document.getElementById("note-new").addEventListener("click", () => createNext(false));
  document.getElementById("note-finish").addEventListener("click", () => createNext(true));
  document.getElementById("note-prev").addEventListener("click", async () => { notes[activeIndex].content = editor.value; activeIndex = Math.max(0, activeIndex - 1); clearTimeout(debounce); await persist(); renderNote(); });
  document.getElementById("note-next").addEventListener("click", async () => { notes[activeIndex].content = editor.value; activeIndex = Math.min(notes.length - 1, activeIndex + 1); clearTimeout(debounce); await persist(); renderNote(); });
  dialog.addEventListener("close", () => { clearTimeout(debounce); });
  renderSummary();
}

function initSettingsUI() {
  const dialog = document.getElementById("settings-dialog");
  const openBtn = document.getElementById("open-settings");
  const toggle24 = document.getElementById("toggle-24h");
  const wpInput = document.getElementById("wallpaper-input");
  const applyWpBtn = document.getElementById("apply-custom-wp");
  const addLinkBtn = document.getElementById("add-link-btn");

  openBtn.addEventListener("click", () => {
    toggle24.checked = state.use24Hour;
    wpInput.value = state.wallpaper.startsWith("http") ? state.wallpaper : "";
    dialog.showModal();
  });

  document.querySelectorAll(".wp-thumb").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state = await saveSettings({ wallpaper: btn.dataset.wp });
      renderWallpaper();
    });
  });

  applyWpBtn.addEventListener("click", async () => {
    const val = wpInput.value.trim();
    if (val) {
      state = await saveSettings({ wallpaper: val });
      renderWallpaper();
    }
  });

  addLinkBtn.addEventListener("click", async () => {
    const titleInput = document.getElementById("link-title");
    const urlInput = document.getElementById("link-url");
    const title = titleInput.value.trim();
    let url = urlInput.value.trim();

    if (!title || !url) return;
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;

    const nextLinks = [...(state.customLinks || []), { title, url, icon: "globe" }];
    state = await saveSettings({ customLinks: nextLinks });
    titleInput.value = "";
    urlInput.value = "";
    renderLinks();
  });

  toggle24.addEventListener("change", async () => {
    state = await saveSettings({ use24Hour: toggle24.checked });
    startClock();
  });

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state = await saveSettings({ mode: btn.dataset.mode });
      renderLinks();
    });
  });
}

async function boot() {
  state = await getSettings();
  renderWallpaper();
  startClock();
  renderLinks();
  initSearch();
  initNotes();
  initWeather();
  initTimer();
  initSettingsUI();
}

boot();
