const DEFAULT_SETTINGS = {
  hideShorts: true,
  hideRecommendations: false,
  minimalMode: false,
  hideComments: false,
  hideTopicChips: false,
  hideLiveChat: false
};

const STYLE_ID = "ytm-style";
const SHORTS_MARK_ATTR = "data-ytm-shorts-item";

const SHORTS_PARENT_SELECTORS = [
  "ytd-video-renderer",
  "ytd-grid-video-renderer",
  "ytd-compact-video-renderer",
  "ytd-rich-item-renderer",
  "ytd-guide-entry-renderer",
  "tp-yt-paper-tab"
];

let currentSettings = { ...DEFAULT_SETTINGS };
let scanScheduled = false;

function getStyleContent() {
  return `
    html[data-ytm-hide-shorts="1"] ytd-rich-section-renderer[is-shorts],
    html[data-ytm-hide-shorts="1"] ytd-reel-shelf-renderer,
    html[data-ytm-hide-shorts="1"] [${SHORTS_MARK_ATTR}="1"] {
      display: none !important;
    }

    html[data-ytm-hide-recommendations="1"] ytd-watch-flexy #secondary,
    html[data-ytm-hide-recommendations="1"] ytd-watch-next-secondary-results-renderer {
      display: none !important;
    }

    /* YouTube still keeps a two-column width calculation after #secondary is hidden. */
    html[data-ytm-hide-recommendations="1"] ytd-watch-flexy #columns,
    html[data-ytm-minimal="1"] ytd-watch-flexy #columns {
      display: block !important;
      max-width: 100% !important;
    }

    html[data-ytm-hide-recommendations="1"] ytd-watch-flexy #primary,
    html[data-ytm-minimal="1"] ytd-watch-flexy #primary {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      margin: 0 auto !important;
      padding-right: 0 !important;
      box-sizing: border-box !important;
    }

    /* Keep title/actions aligned with the centered video column. */
    html[data-ytm-hide-recommendations="1"] ytd-watch-flexy #primary-inner,
    html[data-ytm-minimal="1"] ytd-watch-flexy #primary-inner {
      width: 100% !important;
      max-width: min(1800px, 100vw) !important;
      margin: 0 auto !important;
      padding-left: 8px !important;
      padding-right: 8px !important;
      box-sizing: border-box !important;
    }

    html[data-ytm-hide-recommendations="1"] ytd-watch-flexy #player,
    html[data-ytm-minimal="1"] ytd-watch-flexy #player,
    html[data-ytm-hide-recommendations="1"] ytd-watch-flexy #player-full-bleed-container,
    html[data-ytm-minimal="1"] ytd-watch-flexy #player-full-bleed-container {
      max-width: 100% !important;
    }

    html[data-ytm-hide-recommendations="1"],
    html[data-ytm-hide-recommendations="1"] body,
    html[data-ytm-hide-recommendations="1"] ytd-app,
    html[data-ytm-minimal="1"],
    html[data-ytm-minimal="1"] body,
    html[data-ytm-minimal="1"] ytd-app {
      overflow-x: hidden !important;
    }

    html[data-ytm-hide-comments="1"] ytd-comments,
    html[data-ytm-minimal="1"] ytd-comments {
      display: none !important;
    }

    html[data-ytm-hide-chips="1"] ytd-feed-filter-chip-bar-renderer,
    html[data-ytm-hide-chips="1"] #chips-wrapper,
    html[data-ytm-minimal="1"] ytd-feed-filter-chip-bar-renderer,
    html[data-ytm-minimal="1"] #chips-wrapper {
      display: none !important;
    }

    html[data-ytm-hide-live-chat="1"] ytd-live-chat-frame,
    html[data-ytm-minimal="1"] ytd-live-chat-frame {
      display: none !important;
    }

    html[data-ytm-minimal="1"] ytd-merch-shelf-renderer,
    html[data-ytm-minimal="1"] ytd-banner-promo-renderer,
    html[data-ytm-minimal="1"] ytd-video-masthead-ad-advertiser-info-renderer,
    html[data-ytm-minimal="1"] ytd-display-ad-renderer,
    html[data-ytm-minimal="1"] ytd-ad-slot-renderer,
    html[data-ytm-minimal="1"] ytd-promoted-video-renderer {
      display: none !important;
    }

    html[data-ytm-minimal="1"] ytd-watch-flexy #primary {
      margin: 0 auto !important;
    }

    @media (max-width: 768px) {
      html[data-ytm-hide-recommendations="1"] ytd-watch-flexy #primary-inner,
      html[data-ytm-minimal="1"] ytd-watch-flexy #primary-inner {
        padding-left: 6px !important;
        padding-right: 6px !important;
      }
    }
  `;
}

function ensureStyleElement() {
  let styleEl = document.getElementById(STYLE_ID);
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = STYLE_ID;
    styleEl.textContent = getStyleContent();
    document.documentElement.appendChild(styleEl);
  }
}

function markShortsItems(root = document) {
  const scope = root instanceof Element ? root : document;
  const links = scope.querySelectorAll('a[href*="/shorts"], a[href*="/shorts/"]');

  for (const link of links) {
    const parent = link.closest(SHORTS_PARENT_SELECTORS.join(","));
    if (parent) {
      parent.setAttribute(SHORTS_MARK_ATTR, "1");
    }
  }
}

function scheduleShortsScan() {
  if (scanScheduled) {
    return;
  }

  scanScheduled = true;
  requestAnimationFrame(() => {
    scanScheduled = false;
    if (currentSettings.hideShorts) {
      markShortsItems();
    }
  });
}

function setFlag(name, enabled) {
  const root = document.documentElement;
  if (enabled) {
    root.setAttribute(name, "1");
  } else {
    root.removeAttribute(name);
  }
}

function applySettings(rawSettings) {
  const settings = { ...DEFAULT_SETTINGS, ...currentSettings, ...rawSettings };
  currentSettings = settings;

  ensureStyleElement();
  setFlag("data-ytm-hide-shorts", settings.hideShorts);
  setFlag("data-ytm-hide-recommendations", settings.hideRecommendations);
  setFlag("data-ytm-minimal", settings.minimalMode);
  setFlag("data-ytm-hide-comments", settings.hideComments);
  setFlag("data-ytm-hide-chips", settings.hideTopicChips);
  setFlag("data-ytm-hide-live-chat", settings.hideLiveChat);

  if (settings.hideShorts) {
    scheduleShortsScan();
  }
}

function loadAndApply() {
  chrome.storage.sync.get(DEFAULT_SETTINGS, applySettings);
}

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "sync") {
    return;
  }

  const updated = {};
  for (const [key, value] of Object.entries(changes)) {
    updated[key] = value.newValue;
  }

  applySettings(updated);
});

chrome.runtime.onMessage.addListener((message) => {
  if (!message || message.type !== "ytm-update") {
    return;
  }

  applySettings(message.settings || {});
});

const observer = new MutationObserver(() => {
  if (currentSettings.hideShorts) {
    scheduleShortsScan();
  }
});

observer.observe(document.documentElement, {
  childList: true,
  subtree: true
});

loadAndApply();
