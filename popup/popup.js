const box = document.getElementById('on');
const label = document.getElementById('host');

const cap = document.getElementById('cap');
chrome.storage.sync.get({ maxImageWidth: AutoFit.DEFAULT_CAP }, ({ maxImageWidth }) => {
  cap.value = String(maxImageWidth);
});
cap.addEventListener('change', () => chrome.storage.sync.set({ maxImageWidth: Number(cap.value) }));

chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  const url = tab?.url ? new URL(tab.url) : null;
  if (!url || !/^(https?|file):$/.test(url.protocol)) {
    label.textContent = 'Not available on this page.';
    return;
  }
  const host = url.hostname;
  label.textContent = host || 'Local file';

  chrome.storage.sync.get({ disabledHosts: [] }, ({ disabledHosts }) => {
    box.checked = !disabledHosts.includes(host);
    box.disabled = false;
  });

  box.addEventListener('change', () => {
    chrome.storage.sync.get({ disabledHosts: [] }, ({ disabledHosts }) => {
      const others = disabledHosts.filter((h) => h !== host);
      chrome.storage.sync.set({ disabledHosts: box.checked ? others : [...others, host] });
    });
  });
});
