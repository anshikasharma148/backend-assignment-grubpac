/**
 * Rotation anchor: slot `createdAt` (see architecture-notes.txt).
 * Cycle = sum of segment durations (ms). Active segment from `elapsed = (now - anchor) % cycle`.
 */

function normalizeElapsedMs(nowMs, anchorMs, cycleMs) {
  if (cycleMs <= 0) return null;
  const raw = nowMs - anchorMs;
  const elapsed = ((raw % cycleMs) + cycleMs) % cycleMs;
  return elapsed;
}

/**
 * @param {Array<{ rotationOrder: number, contentId: string, durationMinutes: number }>} segments - sorted by caller preferred order
 * @param {number} nowMs
 * @param {number} anchorMs
 * @returns {number|null} index of active segment or null
 */
function pickActiveSegmentIndex(segments, nowMs, anchorMs) {
  if (!segments.length) return null;

  const cycleMs = segments.reduce((sum, s) => sum + s.durationMinutes * 60 * 1000, 0);
  if (cycleMs <= 0) return null;

  const elapsed = normalizeElapsedMs(nowMs, anchorMs, cycleMs);
  if (elapsed === null) return null;

  let cursor = 0;
  for (let i = 0; i < segments.length; i += 1) {
    const len = segments[i].durationMinutes * 60 * 1000;
    if (len <= 0) continue;
    const end = cursor + len;
    if (elapsed >= cursor && elapsed < end) {
      return i;
    }
    cursor = end;
  }
  return null;
}

function sortSegmentsForRotation(segments) {
  return [...segments].sort((a, b) => {
    if (a.rotationOrder !== b.rotationOrder) return a.rotationOrder - b.rotationOrder;
    return String(a.contentId).localeCompare(String(b.contentId));
  });
}

module.exports = {
  pickActiveSegmentIndex,
  sortSegmentsForRotation,
  normalizeElapsedMs,
};
