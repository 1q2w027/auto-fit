// Decides whether to shrink an element. No DOM access, so it can be tested in Node.
(function (root) {
  const TOLERANCE = 1; // sub-pixel rounding
  const MIN_AVAILABLE = 100; // narrower slots are treated as menu or icon areas

  function decide({ kind, width, available, hidden, inScroller, carousel, positioned, sharesRow }) {
    if (hidden || carousel || positioned) return 'skip';
    if (available < MIN_AVAILABLE || width <= available + TOLERANCE) return 'skip';
    // A scroll wrapper around a table is intentional on the site's part.
    if (kind === 'table' && inScroller) return 'skip';
    // Shrinking side-by-side images one by one skews their sizes; shrink the table instead.
    if (sharesRow) return 'skip';
    return 'fit';
  }

  // Images and videos stop at the cap even if the column is wider. 0 means no cap.
  function targetWidth(kind, available, cap) {
    return cap && (kind === 'img' || kind === 'video') ? Math.min(available, cap) : available;
  }

  // <area coords> is "x,y,x,y,..."; for circles the third value is the radius.
  function scaleCoords(coords, shape, sx, sy) {
    return coords
      .split(',')
      .map((value, i) => {
        const factor = shape === 'circle' && i === 2 ? sx : i % 2 ? sy : sx;
        return Math.round(parseFloat(value) * factor);
      })
      .join(',');
  }

  root.AutoFit = { decide, targetWidth, scaleCoords, DEFAULT_CAP: 900 };
  if (typeof module !== 'undefined') module.exports = root.AutoFit;
})(globalThis);
