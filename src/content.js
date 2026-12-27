(() => {
  'use strict';

  const STORAGE_KEY = 'semiBlindEnabled';
  const STYLE_ID = 'chess-semi-blind-styles';
  const BOARD_SELECTORS = 'wc-chess-board, chess-board';

  // Crisp inline SVG checker discs (zero external requests, CSP-safe, HiDPI-ready)
  const WHITE_CHECKER_SVG = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">',
    '<defs>',
    '<radialGradient id="wg" cx="38%" cy="32%" r="68%">',
    '<stop offset="0%" stop-color="#ffffff"/>',
    '<stop offset="65%" stop-color="#ece7da"/>',
    '<stop offset="100%" stop-color="#cfc7b4"/>',
    '</radialGradient>',
    '<filter id="ws" x="-15%" y="-15%" width="130%" height="135%">',
    '<feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#000000" flood-opacity="0.38"/>',
    '</filter>',
    '</defs>',
    '<circle cx="50" cy="50" r="41" fill="url(#wg)" stroke="#8f8673" stroke-width="3.5" filter="url(#ws)"/>',
    '<circle cx="50" cy="50" r="31" fill="none" stroke="#c8bfab" stroke-width="2.2"/>',
    '<circle cx="50" cy="50" r="20" fill="none" stroke="#d9d1c0" stroke-width="1.8"/>',
    '</svg>'
  ].join('');

  const BLACK_CHECKER_SVG = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">',
    '<defs>',
    '<radialGradient id="bg" cx="38%" cy="32%" r="68%">',
    '<stop offset="0%" stop-color="#525257"/>',
    '<stop offset="55%" stop-color="#27272a"/>',
    '<stop offset="100%" stop-color="#111113"/>',
    '</radialGradient>',
    '<filter id="bs" x="-15%" y="-15%" width="130%" height="135%">',
    '<feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#000000" flood-opacity="0.45"/>',
    '</filter>',
    '</defs>',
    '<circle cx="50" cy="50" r="41" fill="url(#bg)" stroke="#09090b" stroke-width="3.5" filter="url(#bs)"/>',
    '<circle cx="50" cy="50" r="31" fill="none" stroke="#3f3f46" stroke-width="2.2"/>',
    '<circle cx="50" cy="50" r="20" fill="none" stroke="#333338" stroke-width="1.8"/>',
    '</svg>'
  ].join('');

  const WHITE_URI = `url("data:image/svg+xml;utf8,${encodeURIComponent(WHITE_CHECKER_SVG)}")`;
  const BLACK_URI = `url("data:image/svg+xml;utf8,${encodeURIComponent(BLACK_CHECKER_SVG)}")`;

  const WHITE_PIECES = ['wk', 'wq', 'wr', 'wb', 'wn', 'wp'];
  const BLACK_PIECES = ['bk', 'bq', 'br', 'bb', 'bn', 'bp'];

  function buildSelectors(pieces, inShadow) {
    const prefix = inShadow ? '' : 'wc-chess-board , chess-board ';
    return pieces
      .map((code) => {
        if (inShadow) {
          return `.piece.${code}:not(.promotion-piece):not(.promotion-window .piece)`;
        }
        return [
          `wc-chess-board .piece.${code}:not(.promotion-piece):not(.promotion-window .piece)`,
          `chess-board .piece.${code}:not(.promotion-piece):not(.promotion-window .piece)`
        ].join(', ');
      })
      .join(',\n');
  }

  function buildCSS(inShadow) {
    const whiteSel = buildSelectors(WHITE_PIECES, inShadow);
    const blackSel = buildSelectors(BLACK_PIECES, inShadow);
    return `
${whiteSel} {
  background-image: ${WHITE_URI} !important;
  background-size: 86% 86% !important;
  background-position: center center !important;
  background-repeat: no-repeat !important;
}

${blackSel} {
  background-image: ${BLACK_URI} !important;
  background-size: 86% 86% !important;
  background-position: center center !important;
  background-repeat: no-repeat !important;
}
`;
  }

  let isEnabled = true;

  function syncStyleInRoot(root, inShadow) {
    if (!root) return;
    const existing = root.querySelector(`#${STYLE_ID}`);
    if (isEnabled) {
      if (!existing) {
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = buildCSS(inShadow);
        root.appendChild(style);
      }
    } else if (existing) {
      existing.remove();
    }
  }

  function applyToAllBoards() {
    const headOrDoc = document.head || document.documentElement;
    syncStyleInRoot(headOrDoc, false);

    const boards = document.querySelectorAll(BOARD_SELECTORS);
    boards.forEach((board) => {
      if (board.shadowRoot) {
        syncStyleInRoot(board.shadowRoot, true);
      }
    });
  }

  function setEnabled(nextState) {
    isEnabled = Boolean(nextState);
    applyToAllBoards();
  }

  // Initial load from extension storage (defaults to true)
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get({ [STORAGE_KEY]: true }, (res) => {
      setEnabled(res[STORAGE_KEY]);
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes[STORAGE_KEY]) {
        setEnabled(changes[STORAGE_KEY].newValue);
      }
    });
  } else {
    applyToAllBoards();
  }

  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
      if (msg && msg.type === 'SEMI_BLIND_SET') {
        setEnabled(msg.enabled);
        sendResponse({ ok: true, enabled: isEnabled });
      } else if (msg && msg.type === 'SEMI_BLIND_GET') {
        sendResponse({ enabled: isEnabled });
      }
    });
  }

  // Observe SPA navigation & dynamic board mounting
  const observer = new MutationObserver((mutations) => {
    let shouldSync = false;
    for (const m of mutations) {
      if (m.addedNodes && m.addedNodes.length > 0) {
        shouldSync = true;
        break;
      }
    }
    if (shouldSync) {
      applyToAllBoards();
    }
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  window.addEventListener('popstate', applyToAllBoards);
  window.addEventListener('hashchange', applyToAllBoards);

  // Expose hook for automated testing
  window.__chessSemiBlind = {
    setEnabled,
    applyToAllBoards,
    getEnabled: () => isEnabled
  };
})();
