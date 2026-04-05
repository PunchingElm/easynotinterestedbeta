(function () {
  'use strict';

  const PROCESSED_ATTR = 'data-eni-processed';
  const STORAGE_KEY = 'eni_icon';
  const DEFAULT_ICON = 'angry';
  const SVG_CLASSES = 'r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1xvli5t r-1hdv0qi';

  let currentIcon = DEFAULT_ICON;

  // Load saved preference
  chrome.storage.sync.get(STORAGE_KEY, result => {
    currentIcon = result[STORAGE_KEY] || DEFAULT_ICON;
  });

  // Listen for live icon changes from popup
  chrome.runtime.onMessage.addListener(msg => {
    if (msg.type === 'eni-icon-changed' && msg.icon) {
      currentIcon = msg.icon;
      // Swap all existing icons on the page
      document.querySelectorAll('[data-testid="eni-not-interested"] svg').forEach(svg => {
        const fresh = makeIcon(currentIcon);
        svg.replaceWith(fresh);
      });
    }
  });

  // ─── Icon rendering ────────────────────────────────────────────────────────

  // SVG path data for each icon style
  const ICONS = {
    angry: g => {
      path(g, 'M12 22.25C6.348 22.25 1.75 17.652 1.75 12S6.348 1.75 12 1.75 22.25 6.348 22.25 12 17.652 22.25 12 22.25zm0-18.5c-4.549 0-8.25 3.701-8.25 8.25s3.701 8.25 8.25 8.25 8.25-3.701 8.25-8.25S16.549 3.75 12 3.75z');
      path(g, 'M7.5 10c0-0.8 1.2-1.5 2-1.5s2 .7 2 1.5-1.2 1.5-2 1.5-2-.7-2-1.5z');
      path(g, 'M12.5 10c0-0.8 1.2-1.5 2-1.5s2 .7 2 1.5-1.2 1.5-2 1.5-2-.7-2-1.5z');
      stroke(g, 'M7 7.5 L10.5 6.5', 1.5);
      stroke(g, 'M13.5 6.5 L17 7.5', 1.5);
      stroke(g, 'M8 17 Q12 14.5 16 17', 1.8);
    },
    sad: g => {
      path(g, 'M9.5 7c.828 0 1.5 1.119 1.5 2.5S10.328 12 9.5 12 8 10.881 8 9.5 8.672 7 9.5 7zm5 0c.828 0 1.5 1.119 1.5 2.5s-.672 2.5-1.5 2.5S13 10.881 13 9.5 13.672 7 14.5 7zM12 22.25C6.348 22.25 1.75 17.652 1.75 12S6.348 1.75 12 1.75 22.25 6.348 22.25 12 17.652 22.25 12 22.25zm0-18.5c-4.549 0-8.25 3.701-8.25 8.25s3.701 8.25 8.25 8.25 8.25-3.701 8.25-8.25S16.549 3.75 12 3.75zM8.947 17.322l-1.896-.638C7.101 16.534 8.322 13 12 13s4.898 3.533 4.949 3.684l-1.897.633c-.031-.09-.828-2.316-3.051-2.316s-3.021 2.227-3.053 2.322z');
    },
    frown: g => {
      path(g, 'M12,24C5.4,24,0,18.6,0,12S5.4,0,12,0s12,5.4,12,12S18.6,24,12,24z M12,2C6.5,2,2,6.5,2,12s4.5,10,10,10s10-4.5,10-10S17.5,2,12,2z');
      path(g, 'M7,13c-1.7,0-3-1.3-3-3s1.3-3,3-3s3,1.3,3,3S8.7,13,7,13z M7,9c-0.6,0-1,0.4-1,1s0.4,1,1,1s1-0.4,1-1S7.6,9,7,9z');
      path(g, 'M17,13c-1.7,0-3-1.3-3-3s1.3-3,3-3s3,1.3,3,3S18.7,13,17,13z M17,9c-0.6,0-1,0.4-1,1s0.4,1,1,1s1-0.4,1-1S17.6,9,17,9z');
      path(g, 'M16.4,19c-0.2,0-0.4-0.1-0.6-0.2c-1.1-0.9-2.4-1.3-3.8-1.3s-2.7,0.5-3.8,1.3c-0.4,0.3-1.1,0.3-1.4-0.1c-0.3-0.4-0.3-1.1,0.1-1.4c1.4-1.2,3.2-1.8,5-1.8s3.6,0.6,5,1.8c0.4,0.3,0.5,1,0.1,1.4C17,18.9,16.7,19,16.4,19z');
    },
    'x-circle': g => {
      path(g, 'M12 22.25C6.348 22.25 1.75 17.652 1.75 12S6.348 1.75 12 1.75 22.25 6.348 22.25 12 17.652 22.25 12 22.25zm0-18.5c-4.549 0-8.25 3.701-8.25 8.25s3.701 8.25 8.25 8.25 8.25-3.701 8.25-8.25S16.549 3.75 12 3.75z');
      stroke(g, 'M8.5 8.5l7 7M15.5 8.5l-7 7', 1.8, 'round');
    },
  };

  function path(g, d) {
    const ns = 'http://www.w3.org/2000/svg';
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    g.appendChild(p);
  }

  function stroke(g, d, width, linecap) {
    const ns = 'http://www.w3.org/2000/svg';
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', String(width));
    p.setAttribute('fill', 'none');
    if (linecap) p.setAttribute('stroke-linecap', linecap);
    g.appendChild(p);
  }

  function makeIcon(style) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', SVG_CLASSES);
    const g = document.createElementNS(ns, 'g');
    (ICONS[style] || ICONS[DEFAULT_ICON])(g);
    svg.appendChild(g);
    return svg;
  }

  // ─── Button injection ──────────────────────────────────────────────────────

  function addButton(article) {
    if (article.hasAttribute(PROCESSED_ATTR)) return;

    const bookmarkBtn = article.querySelector(
      '[data-testid="bookmark"], [data-testid="removeBookmark"]'
    );
    if (!bookmarkBtn) return;

    const group = article.querySelector('[role="group"]');
    if (!group) return;

    // Walk up to find the direct child of role="group" that contains the bookmark
    let bookmarkContainer = bookmarkBtn;
    while (bookmarkContainer.parentElement && bookmarkContainer.parentElement !== group) {
      bookmarkContainer = bookmarkContainer.parentElement;
    }
    if (bookmarkContainer.parentElement !== group) return;

    article.setAttribute(PROCESSED_ATTR, 'true');

    // Replicate the exact DOM structure Twitter uses for each action button:
    //   <div class="css-175oi2r r-18u37iz r-1h0z5md r-1wron08">
    //     <button ...>
    //       <div dir="ltr" class="css-146c3p1 ..." style="color: rgb(113,118,123);">
    //         <div class="css-175oi2r r-xoduu5">
    //           <div class="... hover-circle"></div>
    //           <svg .../>
    //         </div>
    //       </div>
    //     </button>
    //   </div>

    const wrapper = document.createElement('div');
    wrapper.className = 'css-175oi2r r-18u37iz r-1h0z5md r-1wron08';

    const btn = document.createElement('button');
    btn.className = 'css-175oi2r r-1777fci r-bt1l66 r-bztko3 r-lrvibr r-1loqt21 r-1ny4l3l';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Not interested');
    btn.setAttribute('data-testid', 'eni-not-interested');

    const innerDiv = document.createElement('div');
    innerDiv.setAttribute('dir', 'ltr');
    innerDiv.className = 'css-146c3p1 r-bcqeeo r-1ttztb7 r-qvutc0 r-37j5jr r-a023e6 r-rjixqe r-16dba41 r-1awozwy r-6koalj r-1h0z5md r-o7ynqc r-clp7b1 r-3s2u2q';
    innerDiv.style.color = 'rgb(113, 118, 123)';

    const iconWrap = document.createElement('div');
    iconWrap.className = 'css-175oi2r r-xoduu5';

    // The hover-highlight circle (Twitter renders this behind each icon)
    const hoverCircle = document.createElement('div');
    hoverCircle.className = 'css-175oi2r r-xoduu5 r-1p0dtai r-1d2f490 r-u8s1d r-zchlnj r-ipm5af r-1niwhzg r-sdzlij r-xf4iuw r-o7ynqc r-6416eg r-1ny4l3l';
    iconWrap.appendChild(hoverCircle);

    iconWrap.appendChild(makeIcon(currentIcon));
    innerDiv.appendChild(iconWrap);
    btn.appendChild(innerDiv);
    btn.addEventListener('click', onClickNotInterested);
    wrapper.appendChild(btn);

    bookmarkContainer.insertAdjacentElement('afterend', wrapper);
  }

  // ─── Click handler ─────────────────────────────────────────────────────────

  async function onClickNotInterested(e) {
    e.preventDefault();
    e.stopPropagation();

    const btn = e.currentTarget;
    const article = btn.closest('article[data-testid="tweet"]');
    if (!article) return;

    const caret = article.querySelector('[data-testid="caret"]');
    if (!caret) return;

    btn.disabled = true;

    // Open the three-dot menu
    caret.click();

    const menuItem = await waitForMenuItem('not interested');
    if (menuItem) {
      menuItem.click();
      // Tweet will be dismissed by Twitter — no need to re-enable the button
    } else {
      // "Not interested" wasn't in the menu (own tweet, promoted, etc.) — close it
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      btn.disabled = false;
    }
  }

  /**
   * Waits for a [data-testid="Dropdown"] to appear and contain a menu item
   * whose text includes `fragment` (case-insensitive).
   */
  function waitForMenuItem(fragment, timeout = 3000) {
    return new Promise(resolve => {
      let done = false;

      const obs = new MutationObserver(() => {
        if (done) return;
        const dd = document.querySelector('[data-testid="Dropdown"]');
        if (!dd) return;

        for (const item of dd.querySelectorAll('[role="menuitem"]')) {
          if (item.textContent.trim().toLowerCase().includes(fragment)) {
            done = true;
            obs.disconnect();
            resolve(item);
            return;
          }
        }
      });

      obs.observe(document.body, { childList: true, subtree: true });

      setTimeout(() => {
        if (!done) {
          done = true;
          obs.disconnect();
          resolve(null);
        }
      }, timeout);
    });
  }

  // ─── DOM watching ──────────────────────────────────────────────────────────

  const tweetObserver = new MutationObserver(mutations => {
    const pending = new Set();

    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;

        if (node.matches('article[data-testid="tweet"]')) {
          pending.add(node);
        } else {
          node.querySelectorAll('article[data-testid="tweet"]').forEach(a => pending.add(a));
          // A child inside an existing article may have just finished rendering
          const ancestor = node.closest?.('article[data-testid="tweet"]');
          if (ancestor && !ancestor.hasAttribute(PROCESSED_ATTR)) pending.add(ancestor);
        }
      }
    }

    pending.forEach(addButton);
  });

  tweetObserver.observe(document.body, { childList: true, subtree: true });

  // Process tweets already in the DOM when the extension loads
  document.querySelectorAll('article[data-testid="tweet"]').forEach(addButton);
})();
