const STORAGE_KEYS = {
  tabs: 'neonglass_browser_tabs',
  activeTab: 'neonglass_browser_active_tab',
  history: 'neonglass_browser_history',
  bookmarks: 'neonglass_browser_bookmarks',
  settings: 'neonglass_browser_settings',
};

const defaultState = {
  tabs: [
    { id: crypto.randomUUID(), title: 'New Tab', url: '', createdAt: Date.now() },
  ],
  activeTab: null,
  history: [],
  bookmarks: [],
  settings: { adBlock: true },
};

const state = {
  tabs: [],
  activeTab: null,
  history: [],
  bookmarks: [],
  settings: { adBlock: true },
};

const tabsBar = document.getElementById('tabsBar');
const addressInput = document.getElementById('addressInput');
const goBtn = document.getElementById('goBtn');
const adBlockStatus = document.getElementById('adBlockStatus');
const toggleAdBlockBtn = document.getElementById('toggleAdBlockBtn');
const bookmarkPageBtn = document.getElementById('bookmarkPageBtn');
const bookmarksList = document.getElementById('bookmarksList');
const historyList = document.getElementById('historyList');
const clearDataBtn = document.getElementById('clearDataBtn');
const pageTitle = document.getElementById('pageTitle');
const pageUrl = document.getElementById('pageUrl');
const pageDisplay = document.getElementById('pageDisplay');
const adBanner = document.getElementById('adBanner');
const newTabBtn = document.getElementById('newTabBtn');

function loadState() {
  try {
    const storedTabs = localStorage.getItem(STORAGE_KEYS.tabs);
    const storedActive = localStorage.getItem(STORAGE_KEYS.activeTab);
    const storedHistory = localStorage.getItem(STORAGE_KEYS.history);
    const storedBookmarks = localStorage.getItem(STORAGE_KEYS.bookmarks);
    const storedSettings = localStorage.getItem(STORAGE_KEYS.settings);

    state.tabs = storedTabs ? JSON.parse(storedTabs) : defaultState.tabs;
    state.activeTab = storedActive || (state.tabs[0] && state.tabs[0].id);
    state.history = storedHistory ? JSON.parse(storedHistory) : [];
    state.bookmarks = storedBookmarks ? JSON.parse(storedBookmarks) : [];
    state.settings = storedSettings ? JSON.parse(storedSettings) : defaultState.settings;

    if (!state.activeTab && state.tabs.length > 0) {
      state.activeTab = state.tabs[0].id;
    }
  } catch (error) {
    console.error('Error loading state:', error);
    Object.assign(state, defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEYS.tabs, JSON.stringify(state.tabs));
  localStorage.setItem(STORAGE_KEYS.activeTab, state.activeTab);
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history));
  localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(state.bookmarks));
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings));
}

function makeTabButton(tab) {
  const btn = document.createElement('button');
  btn.className = 'tab-pill' + (tab.id === state.activeTab ? ' active' : '');
  btn.innerHTML = `${tab.title || 'New Tab'} <span class="tab-close" data-close="${tab.id}">×</span>`;
  btn.addEventListener('click', (event) => {
    if (event.target.dataset.close === tab.id) {
      closeTab(tab.id);
      event.stopPropagation();
      return;
    }
    setActiveTab(tab.id);
  });
  return btn;
}

function renderTabs() {
  tabsBar.innerHTML = '';
  state.tabs.forEach((tab) => {
    tabsBar.appendChild(makeTabButton(tab));
  });
}

function renderBookmarks() {
  bookmarksList.innerHTML = '';
  if (state.bookmarks.length === 0) {
    bookmarksList.innerHTML = '<li>No bookmarks yet.</li>';
    return;
  }

  state.bookmarks.slice().reverse().forEach((bookmark) => {
    const item = document.createElement('li');
    const btn = document.createElement('button');
    btn.textContent = bookmark.title || bookmark.url;
    btn.addEventListener('click', () => navigateTo(bookmark.url));
    item.appendChild(btn);
    bookmarksList.appendChild(item);
  });
}

function renderHistory() {
  historyList.innerHTML = '';
  if (state.history.length === 0) {
    historyList.innerHTML = '<li>No history yet.</li>';
    return;
  }

  state.history.slice().reverse().slice(0, 12).forEach((entry) => {
    const item = document.createElement('li');
    const btn = document.createElement('button');
    btn.textContent = `${entry.title || entry.url} · ${new Date(entry.when).toLocaleTimeString()}`;
    btn.addEventListener('click', () => navigateTo(entry.url));
    item.appendChild(btn);
    historyList.appendChild(item);
  });
}

function renderPage() {
  const activeTab = state.tabs.find((tab) => tab.id === state.activeTab) || state.tabs[0];
  if (!activeTab) return;

  const displayUrl = activeTab.url || 'neon://home';
  pageTitle.textContent = activeTab.title || 'New Tab';
  pageUrl.textContent = displayUrl;
  addressInput.value = activeTab.url || '';
  pageDisplay.innerHTML = '';

  if (!activeTab.url) {
    pageDisplay.innerHTML = `
      <div class="page-message">
        <h2>Liquid Glass Cyber Browser</h2>
        <p>Type a URL or search query above and press GO.</p>
        <p>All settings, history, and bookmarks are saved locally in your browser.</p>
      </div>
    `;
    return;
  }

  const iframe = document.createElement('iframe');
  iframe.src = activeTab.url;
  iframe.className = 'browser-frame';
  iframe.sandbox = 'allow-scripts allow-forms allow-same-origin';
  iframe.loading = 'lazy';
  iframe.allow = 'geolocation; microphone; camera; clipboard-read; clipboard-write';
  iframe.style.width = '100%';
  iframe.style.height = '100%';
  iframe.style.border = 'none';
  iframe.style.borderRadius = '22px';
  iframe.style.minHeight = '430px';
  pageDisplay.appendChild(iframe);
}

function renderAdBlock() {
  const statusText = state.settings.adBlock ? 'ON' : 'OFF';
  adBlockStatus.innerHTML = `AdBlock: <span>${statusText}</span>`;
  adBanner.style.display = state.settings.adBlock ? 'none' : 'block';
}

function navigateTo(rawValue) {
  const activeTab = state.tabs.find((tab) => tab.id === state.activeTab);
  if (!activeTab) return;

  const url = normalizeUrl(rawValue);
  activeTab.url = url;
  activeTab.title = rawValue;
  state.history.push({ url, title: rawValue, when: Date.now() });
  saveState();
  renderAll();
}

function normalizeUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return '';
  const hasProtocol = /^https?:\/\//i.test(trimmed);
  const isSearch = !trimmed.includes('.') || trimmed.split(' ').length > 1;
  if (isSearch) {
    return `https://duckduckgo.com/?q=${encodeURIComponent(trimmed)}`;
  }
  return hasProtocol ? trimmed : `https://${trimmed}`;
}

function setActiveTab(tabId) {
  state.activeTab = tabId;
  saveState();
  renderAll();
}

function createTab() {
  const newTab = { id: crypto.randomUUID(), title: 'New Tab', url: '', createdAt: Date.now() };
  state.tabs.push(newTab);
  state.activeTab = newTab.id;
  saveState();
  renderAll();
}

function closeTab(tabId) {
  if (state.tabs.length === 1) {
    state.tabs[0] = { id: crypto.randomUUID(), title: 'New Tab', url: '', createdAt: Date.now() };
    state.activeTab = state.tabs[0].id;
    saveState();
    renderAll();
    return;
  }
  const index = state.tabs.findIndex((tab) => tab.id === tabId);
  if (index === -1) return;
  state.tabs.splice(index, 1);
  if (state.activeTab === tabId) {
    state.activeTab = state.tabs[Math.max(0, index - 1)].id;
  }
  saveState();
  renderAll();
}

function toggleAdBlock() {
  state.settings.adBlock = !state.settings.adBlock;
  saveState();
  renderAdBlock();
}

function bookmarkCurrentPage() {
  const activeTab = state.tabs.find((tab) => tab.id === state.activeTab);
  if (!activeTab || !activeTab.url) return;
  if (state.bookmarks.some((bookmark) => bookmark.url === activeTab.url)) return;
  state.bookmarks.push({ url: activeTab.url, title: activeTab.title || activeTab.url, when: Date.now() });
  saveState();
  renderBookmarks();
}

function clearStorage() {
  localStorage.removeItem(STORAGE_KEYS.tabs);
  localStorage.removeItem(STORAGE_KEYS.activeTab);
  localStorage.removeItem(STORAGE_KEYS.history);
  localStorage.removeItem(STORAGE_KEYS.bookmarks);
  localStorage.removeItem(STORAGE_KEYS.settings);
  loadState();
  renderAll();
}

function renderAll() {
  renderTabs();
  renderBookmarks();
  renderHistory();
  renderAdBlock();
  renderPage();
}

function setupListeners() {
  goBtn.addEventListener('click', () => navigateTo(addressInput.value));
  addressInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') navigateTo(addressInput.value);
  });
  toggleAdBlockBtn.addEventListener('click', toggleAdBlock);
  bookmarkPageBtn.addEventListener('click', bookmarkCurrentPage);
  clearDataBtn.addEventListener('click', clearStorage);
  newTabBtn.addEventListener('click', createTab);

  document.querySelectorAll('.quick-link').forEach((link) => {
    link.addEventListener('click', () => navigateTo(link.dataset.url));
  });
}

loadState();
setupListeners();
renderAll();
