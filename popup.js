const DEFAULT_SETTINGS = {
  hideShorts: true,
  hideRecommendations: false,
  minimalMode: false,
  hideComments: false,
  hideTopicChips: false,
  hideLiveChat: false
};

const CONTROL_IDS = Object.keys(DEFAULT_SETTINGS);
const statusEl = document.getElementById("status");

function showStatus(message) {
  statusEl.textContent = message;
}

function getCurrentSettings() {
  const settings = {};
  for (const id of CONTROL_IDS) {
    const element = document.getElementById(id);
    settings[id] = Boolean(element?.checked);
  }
  return settings;
}

function syncControls(settings) {
  for (const id of CONTROL_IDS) {
    const element = document.getElementById(id);
    if (element) {
      element.checked = Boolean(settings[id]);
    }
  }
}

async function notifyActiveTab(settings) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url || !tab.url.includes("youtube.com")) {
    showStatus("Settings saved. Open a YouTube tab to apply.");
    return;
  }

  try {
    await chrome.tabs.sendMessage(tab.id, { type: "ytm-update", settings });
    showStatus("Applied to active YouTube tab.");
  } catch {
    showStatus("Saved. Reload YouTube tab once.");
  }
}

async function saveSettings() {
  const settings = getCurrentSettings();
  await chrome.storage.sync.set(settings);
  await notifyActiveTab(settings);
}

async function init() {
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  const settings = { ...DEFAULT_SETTINGS, ...stored };

  syncControls(settings);
  showStatus("Ready");

  for (const id of CONTROL_IDS) {
    const element = document.getElementById(id);
    element?.addEventListener("change", saveSettings, { passive: true });
  }
}

init().catch(() => {
  showStatus("Could not load settings.");
});
