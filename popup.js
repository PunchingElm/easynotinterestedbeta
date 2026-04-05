(function () {
  const buttons = document.querySelectorAll('.icon-option');
  const STORAGE_KEY = 'eni_icon';
  const DEFAULT = 'angry';

  function select(icon) {
    buttons.forEach(b => b.classList.toggle('selected', b.dataset.icon === icon));
    chrome.storage.sync.set({ [STORAGE_KEY]: icon });

    // Notify any open X/Twitter tabs to swap icons live
    chrome.tabs.query({ url: ['*://x.com/*', '*://twitter.com/*'] }, tabs => {
      for (const tab of tabs) {
        chrome.tabs.sendMessage(tab.id, { type: 'eni-icon-changed', icon }).catch(() => {});
      }
    });
  }

  // Load saved choice
  chrome.storage.sync.get(STORAGE_KEY, result => {
    const current = result[STORAGE_KEY] || DEFAULT;
    buttons.forEach(b => b.classList.toggle('selected', b.dataset.icon === current));
  });

  buttons.forEach(b => b.addEventListener('click', () => select(b.dataset.icon)));
})();
