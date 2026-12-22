 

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

function getCurrentLinks() {
  const linksByMode = state.linksByMode && typeof state.linksByMode === "object"
    ? state.linksByMode
    : {};
  const links = linksByMode[state.mode];
  return Array.isArray(links) ? links : [];
}

function renderLinks() {
  const container = document.getElementById("quick-links");
  container.replaceChildren();

  getCurrentLinks().forEach((link, index) => {
    const tile = document.createElement("div");
    tile.className = "link-tile";

    const anchor = document.createElement("a");
    anchor.className = "link-open";
    anchor.href = link.url;
    anchor.target = "_self";
    anchor.rel = "noopener noreferrer";
    anchor.setAttribute("aria-label", `Open ${link.title}`);
    anchor.innerHTML = `<div class="link-icon-wrap">${ICONS[link.icon] || ICONS.globe}</div><span class="link-title">${escapeHtml(link.title)}</span>`;
    tile.appendChild(anchor);

    const actions = document.createElement("div");
    actions.className = "link-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "manage-link-btn";
    editBtn.textContent = "Edit";
    editBtn.title = `Edit ${link.title}`;
    editBtn.addEventListener("click", () => openLinkEditor(index));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "manage-link-btn remove-link-btn";
    delBtn.textContent = "×";
    delBtn.title = `Remove ${link.title}`;
    delBtn.setAttribute("aria-label", `Remove ${link.title}`);
    delBtn.addEventListener("click", () => removeQuickLink(index));

    actions.append(editBtn, delBtn);
    tile.appendChild(actions);
    container.appendChild(tile);
  });

  const settingsTile = document.createElement("button");
  settingsTile.type = "button";
  settingsTile.className = "link-tile quick-action-tile";
  settingsTile.setAttribute("aria-label", "Quick Access settings");
  settingsTile.innerHTML = `<span class="link-icon-wrap" aria-hidden="true">${ICONS.settings || "⚙"}</span><span class="link-title">Settings</span>`;
  settingsTile.addEventListener("click", () => document.getElementById("open-settings").click());
  container.appendChild(settingsTile);

  const addTile = document.createElement("button");
  addTile.type = "button";
  addTile.className = "link-tile quick-action-tile quick-add-tile";
  addTile.setAttribute("aria-label", "Add a Quick Access link");
  addTile.innerHTML = `<span class="link-icon-wrap" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span><span class="link-title">Add link</span>`;
  addTile.addEventListener("click", () => {
    const dialog = document.getElementById("settings-dialog");
    if (!dialog.open) dialog.showModal();
    resetLinkForm();
    document.getElementById("link-title").focus();
  });
  container.appendChild(addTile);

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

let editingLinkIndex = null;

function normalizeHttpUrl(value) {
  let candidate = String(value || "").trim();
  if (!candidate) throw new Error("Enter a website address.");
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(candidate)) candidate = `https://${candidate}`;
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error("Enter a valid website URL.");
  }
  if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname) {
    throw new Error("Only valid HTTP or HTTPS website links are supported.");
  }
  return parsed.href;
}

function setCurrentLinks(links) {
  const linksByMode = {
    ...(state.linksByMode || {}),
    [state.mode]: links
  };
  return saveSettings({ linksByMode });
}

async function removeQuickLink(index) {
  const links = getCurrentLinks();
  const link = links[index];
  if (!link) return;
  if (!confirm(`Remove “${link.title}” from ${state.mode === "general" ? "Everyday" : state.mode === "student" ? "Study" : "Build"} Quick Access?`)) return;

  const status = document.getElementById("link-form-status");
  try {
    const updated = links.filter((_, i) => i !== index);
    if (editingLinkIndex === index) resetLinkForm();
    else if (editingLinkIndex !== null && editingLinkIndex > index) editingLinkIndex -= 1;

    state = await setCurrentLinks(updated);
    renderLinks();
    renderCustomLinkList();
    if (status) status.textContent = "Shortcut removed.";
  } catch (error) {
    if (status) status.textContent = `Could not remove shortcut: ${error.message}`;
  }
}

function renderCustomLinkList() {
  const list = document.getElementById("custom-link-list");
  if (!list) return;
  list.replaceChildren();

  const links = getCurrentLinks();
  if (!links.length) {
    const empty = document.createElement("p");
    empty.className = "custom-links-empty";
    empty.textContent = "No shortcuts in this workspace. Add a website to get started.";
    list.appendChild(empty);
    return;
  }

  links.forEach((link, index) => {
    const row = document.createElement("div");
    row.className = "custom-link-row";
    const details = document.createElement("div");
    details.className = "custom-link-details";
    const name = document.createElement("strong");
    name.textContent = link.title;
    const url = document.createElement("span");
    url.textContent = link.url;
    details.append(name, url);

    const actions = document.createElement("div");
    actions.className = "custom-link-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "btn-ghost";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => openLinkEditor(index));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn-ghost";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => removeQuickLink(index));

    actions.append(edit, remove);
    row.append(details, actions);
    list.appendChild(row);
  });
}

function resetLinkForm() {
  editingLinkIndex = null;
  document.getElementById("link-title").value = "";
  document.getElementById("link-url").value = "";
  document.getElementById("add-link-btn").textContent = "Add link";
  document.getElementById("cancel-link-edit").hidden = true;
  document.getElementById("link-form-status").textContent = "";
}

function openLinkEditor(index) {
  const link = getCurrentLinks()[index];
  if (!link) return;
  editingLinkIndex = index;
  document.getElementById("link-title").value = link.title;
  document.getElementById("link-url").value = link.url;
  document.getElementById("add-link-btn").textContent = "Save changes";
  document.getElementById("cancel-link-edit").hidden = false;
  document.getElementById("link-form-status").textContent = `Editing “${link.title}”`;
  document.getElementById("link-title").focus();
  document.getElementById("settings-dialog").scrollTo({
    top: document.getElementById("link-title").offsetTop,
    behavior: "smooth"
  });
}

function initSettingsUI() {
  const dialog = document.getElementById("settings-dialog");
  const toggle24 = document.getElementById("toggle-24h");
  const wpInput = document.getElementById("wallpaper-input");
  const titleInput = document.getElementById("link-title");
  const urlInput = document.getElementById("link-url");
  const status = document.getElementById("link-form-status");

  document.getElementById("open-settings").addEventListener("click", () => {
    toggle24.checked = state.use24Hour;
    wpInput.value = state.wallpaper.startsWith("http") ? state.wallpaper : "";
    renderCustomLinkList();
    dialog.showModal();
  });

  document.querySelectorAll(".wp-thumb").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state = await saveSettings({ wallpaper: btn.dataset.wp });
      renderWallpaper();
    });
  });

  document.getElementById("apply-custom-wp").addEventListener("click", async () => {
    const val = wpInput.value.trim();
    if (!val) return;
    try {
      const parsed = new URL(val);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
      state = await saveSettings({ wallpaper: parsed.href });
      renderWallpaper();
    } catch {
      alert("Enter a valid image URL beginning with https:// or http://.");
    }
  });

  document.getElementById("add-link-btn").addEventListener("click", async () => {
    const title = titleInput.value.trim();
    if (!title) { status.textContent = "Enter a website name."; titleInput.focus(); return; }
    if (title.length > 40) { status.textContent = "Use a shorter name (40 characters max)."; titleInput.focus(); return; }
    let url;
    try { url = normalizeHttpUrl(urlInput.value); }
    catch (error) { status.textContent = error.message; urlInput.focus(); return; }

    const links = [...getCurrentLinks()];
    const duplicateIndex = links.findIndex((item, i) => item.url === url && i !== editingLinkIndex);
    if (duplicateIndex !== -1) { status.textContent = "That website is already in this Quick Access workspace."; return; }
    const item = {
      title,
      url,
      icon: editingLinkIndex === null ? "globe" : (links[editingLinkIndex]?.icon || "globe")
    };
    if (editingLinkIndex === null) links.push(item);
    else if (links[editingLinkIndex]) links[editingLinkIndex] = item;
    else { status.textContent = "That shortcut no longer exists. Please try again."; resetLinkForm(); return; }

    try {
      state = await setCurrentLinks(links);
      resetLinkForm();
      renderLinks();
      renderCustomLinkList();
      status.textContent = "Shortcut saved.";
    } catch (error) {
      status.textContent = `Could not save shortcut: ${error.message}`;
    }
  });

  document.getElementById("cancel-link-edit").addEventListener("click", resetLinkForm);
  toggle24.addEventListener("change", async () => {
    state = await saveSettings({ use24Hour: toggle24.checked });
    startClock();
  });

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (editingLinkIndex !== null) resetLinkForm();
      state = await saveSettings({ mode: btn.dataset.mode });
      renderLinks();
      renderCustomLinkList();
    });
  });
}

async function boot() {
  state = await getSettings();
  if (!state.linksByMode) {
    const linksByMode = {
      general: PRESET_LINKS.general.map((item) => ({ ...item })),
      student: PRESET_LINKS.student.map((item) => ({ ...item })),
      dev: PRESET_LINKS.dev.map((item) => ({ ...item }))
    };
    if (state.customLinks.length) {
      linksByMode[state.mode] = [...linksByMode[state.mode], ...state.customLinks];
    }
    state = await saveSettings({ linksByMode, customLinks: [] });
  }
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

 
