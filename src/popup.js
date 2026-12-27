(() => {
  'use strict';

  const STORAGE_KEY = 'semiBlindEnabled';
  const toggleSwitch = document.getElementById('toggleSwitch');
  const statusBadge = document.getElementById('statusBadge');

  function renderState(enabled) {
    toggleSwitch.checked = enabled;
    statusBadge.textContent = enabled ? 'Active' : 'Off';
    statusBadge.classList.toggle('badge-on', enabled);
    statusBadge.classList.toggle('badge-off', !enabled);
  }

  function notifyActiveTabs(enabled) {
    if (!chrome.tabs || !chrome.tabs.query) return;
    chrome.tabs.query({ url: ['*://*.chess.com/*', '*://chess.com/*'] }, (tabs) => {
      for (const tab of tabs) {
        if (tab.id != null) {
          chrome.tabs.sendMessage(tab.id, { type: 'SEMI_BLIND_SET', enabled }, () => {
            // Ignore tabs where content script is not yet attached
            void chrome.runtime.lastError;
          });
        }
      }
    });
  }

  chrome.storage.local.get({ [STORAGE_KEY]: true }, (res) => {
    renderState(Boolean(res[STORAGE_KEY]));
  });

  toggleSwitch.addEventListener('change', () => {
    const enabled = toggleSwitch.checked;
    renderState(enabled);
    chrome.storage.local.set({ [STORAGE_KEY]: enabled }, () => {
      notifyActiveTabs(enabled);
    });
  });
})();
