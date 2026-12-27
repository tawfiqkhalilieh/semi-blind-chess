// ==UserScript==
// @name         Chess.com Semi-Blind Checkers
// @namespace    https://github.com/chess-semi-blind-plugin
// @version      1.0.0
// @description  Replaces all chess pieces on Chess.com with checkers discs for semi-blindfold visualization training (desktop & mobile).
// @match        *://*.chess.com/*
// @match        *://chess.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(() => {
  'use strict';

  const STORAGE_KEY = 'chessSemiBlindEnabled';
  const STYLE_ID = 'chess-semi-blind-styles';
  const TOGGLE_ID = 'chess-semi-blind-mobile-pill';
  const BOARD_SELECTORS = 'wc-chess-board, chess-board';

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
    return `
${buildSelectors(WHITE_PIECES, inShadow)} {
  background-image: ${WHITE_URI} !important;
  background-size: 86% 86% !important;
  background-position: center center !important;
  background-repeat: no-repeat !important;
}

${buildSelectors(BLACK_PIECES, inShadow)} {
  background-image: ${BLACK_URI} !important;
  background-size: 86% 86% !important;
  background-position: center center !important;
  background-repeat: no-repeat !important;
}
`;
  }

  let isEnabled = localStorage.getItem(STORAGE_KEY) !== 'false';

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
    syncStyleInRoot(document.head || document.documentElement, false);
    document.querySelectorAll(BOARD_SELECTORS).forEach((board) => {
      if (board.shadowRoot) {
        syncStyleInRoot(board.shadowRoot, true);
      }
    });
  }

  function updatePill(pill) {
    pill.textContent = isEnabled ? 'Checkers: ON' : 'Checkers: OFF';
    pill.style.background = isEnabled ? '#81b64c' : '#302e2b';
    pill.style.color = isEnabled ? '#141311' : '#f3f1ed';
    pill.style.borderColor = isEnabled ? '#98cc64' : '#4b4844';
  }

  function mountTogglePill() {
    if (!document.body || document.getElementById(TOGGLE_ID)) return;
    const pill = document.createElement('button');
    pill.id = TOGGLE_ID;
    pill.type = 'button';
    Object.assign(pill.style, {
      position: 'fixed',
      right: '12px',
      bottom: '12px',
      zIndex: '2147483647',
      padding: '8px 12px',
      borderRadius: '999px',
      border: '1px solid #4b4844',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      fontSize: '12px',
      fontWeight: '700',
      cursor: 'pointer',
      boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
      touchAction: 'manipulation'
    });
    updatePill(pill);

    pill.addEventListener('click', () => {
      isEnabled = !isEnabled;
      localStorage.setItem(STORAGE_KEY, String(isEnabled));
      updatePill(pill);
      applyToAllBoards();
    });

    document.body.appendChild(pill);
  }

  applyToAllBoards();
  mountTogglePill();

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.addedNodes && m.addedNodes.length > 0) {
        applyToAllBoards();
        mountTogglePill();
        break;
      }
    }
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  window.addEventListener('popstate', applyToAllBoards);
  window.addEventListener('hashchange', applyToAllBoards);
})();
