// Fits overflowing images, videos and tables to their container width.
(function () {
  const MEDIA = 'img, video, iframe, embed';
  const CAROUSEL = /swiper|slick|carousel|slider|owl-/i;
  const changed = new Map(); // element -> [[property, value, priority]]
  const areas = new Map(); // <area> -> original coords
  let enabled = false;
  let timer = null;
  let cap = AutoFit.DEFAULT_CAP;

  function set(el, property, value) {
    if (!changed.has(el)) changed.set(el, []);
    changed.get(el).push([property, el.style.getPropertyValue(property), el.style.getPropertyPriority(property)]);
    el.style.setProperty(property, value, 'important');
  }

  function restoreAll() {
    for (const [el, props] of changed) {
      for (const [property, value, priority] of props.reverse()) {
        if (value) el.style.setProperty(property, value, priority);
        else el.style.removeProperty(property);
      }
    }
    changed.clear();
    for (const [area, coords] of areas) area.setAttribute('coords', coords);
    areas.clear();
  }

  // Finds the narrowest width the ancestors allow, and what kind of ancestors they are.
  function surroundings(el) {
    let left = -window.scrollX;
    let right = left + document.documentElement.clientWidth;
    let inScroller = false;
    let carousel = false;

    for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      const style = getComputedStyle(p);
      if (p !== document.body) {
        if (/auto|scroll/.test(style.overflowX)) inScroller = true;
        if (style.transform !== 'none' || CAROUSEL.test(p.getAttribute('class') || '')) carousel = true;
      }
      if (!p.clientWidth) continue; // inline element
      const start = p.getBoundingClientRect().left + p.clientLeft;
      left = Math.max(left, start + parseFloat(style.paddingLeft));
      right = Math.min(right, start + p.clientWidth - parseFloat(style.paddingRight));
    }
    return { available: Math.floor(right - left), inScroller, carousel };
  }

  // Is there another large media element elsewhere in the same table row?
  function sharesRow(el) {
    for (let cell = el.closest('td, th'); cell; cell = cell.parentElement.closest('td, th')) {
      const others = [...cell.parentElement.children].filter((c) => c !== cell);
      if (others.some((c) => [...c.querySelectorAll(MEDIA)].some((m) => m.getBoundingClientRect().width >= 100))) return true;
    }
    return false;
  }

  // Shrink the clickable areas along with the image.
  function scaleMap(img, before) {
    const name = img.getAttribute('usemap')?.replace('#', '');
    if (!name) return;
    const after = img.getBoundingClientRect();
    for (const area of document.querySelectorAll(`map[name="${CSS.escape(name)}"] area[coords]`)) {
      const coords = area.getAttribute('coords');
      areas.set(area, coords);
      area.setAttribute('coords', AutoFit.scaleCoords(coords, area.shape, after.width / before.width, after.height / before.height));
    }
  }

  function fit(el) {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const tag = el.tagName.toLowerCase();
    const style = getComputedStyle(el);
    const around = surroundings(el);
    const verdict = AutoFit.decide({
      kind: tag,
      width: rect.width,
      hidden: style.visibility === 'hidden',
      positioned: style.position === 'absolute' || style.position === 'fixed',
      sharesRow: tag !== 'table' && sharesRow(el),
      ...around,
    });
    if (verdict !== 'fit') return;

    const width = `${AutoFit.targetWidth(tag, around.available, cap)}px`;
    // Include border and padding in the fitted width.
    if (tag !== 'table') set(el, 'box-sizing', 'border-box');
    if (tag === 'table') {
      set(el, 'width', width);
      set(el, 'min-width', '0');
      set(el, 'max-width', width);
      // If the content keeps the table from narrowing, scale the whole table.
      const actual = el.getBoundingClientRect().width;
      if (actual > around.available + 1) set(el, 'zoom', String(around.available / actual));
    } else if (tag === 'iframe' || tag === 'embed') {
      set(el, 'width', width);
      set(el, 'min-width', '0');
      set(el, 'height', `${Math.round((rect.height * around.available) / rect.width)}px`);
    } else {
      set(el, 'min-width', '0');
      set(el, 'max-width', width);
      set(el, 'height', 'auto');
      if (tag === 'img') scaleMap(el, rect);
    }
  }

  function run() {
    timer = null;
    restoreAll();
    if (!enabled) return;
    // Shrink media first so table widths are accurate.
    document.querySelectorAll(MEDIA).forEach(fit);
    document.querySelectorAll('table').forEach(fit);
  }

  function schedule() {
    if (timer === null) timer = setTimeout(run, 100);
  }

  function watch() {
    window.addEventListener('resize', schedule);
    document.addEventListener('load', schedule, true); // late-loading images
    // Don't observe style attributes, so our own changes don't retrigger a run.
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  }

  // Inside iframes, on/off still follows the site in the address bar.
  function topHost() {
    const origins = location.ancestorOrigins;
    if (!origins || !origins.length) return location.hostname;
    try {
      return new URL(origins[origins.length - 1]).hostname;
    } catch {
      return location.hostname;
    }
  }

  function apply({ disabledHosts, maxImageWidth }) {
    cap = maxImageWidth;
    enabled = !disabledHosts.includes(topHost());
    schedule();
  }

  watch();
  const defaults = { disabledHosts: [], maxImageWidth: AutoFit.DEFAULT_CAP };
  const storage = globalThis.chrome?.storage;
  if (!storage) return apply(defaults); // when testing outside the extension
  const load = () => storage.sync.get(defaults, apply);
  load();
  storage.onChanged.addListener(load);
})();
