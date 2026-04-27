const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  pickActiveSegmentIndex,
  sortSegmentsForRotation,
  normalizeElapsedMs,
} = require('../src/services/scheduling.service');

test('normalizeElapsedMs wraps cycle', () => {
  const cycle = 15 * 60 * 1000;
  const anchor = 1_000_000;
  assert.equal(normalizeElapsedMs(anchor, anchor, cycle), 0);
  assert.equal(normalizeElapsedMs(anchor + cycle, anchor, cycle), 0);
  assert.equal(normalizeElapsedMs(anchor + cycle + 1, anchor, cycle), 1);
});

test('pickActiveSegmentIndex single segment full cycle', () => {
  const anchor = Date.UTC(2025, 0, 1, 0, 0, 0);
  const segments = [{ rotationOrder: 0, contentId: 'a', durationMinutes: 5 }];
  const t = anchor + 2 * 60 * 1000;
  assert.equal(pickActiveSegmentIndex(segments, t, anchor), 0);
});

test('pickActiveSegmentIndex rotates A 5m B 5m C 5m', () => {
  const anchor = Date.UTC(2025, 0, 1, 12, 0, 0);
  const segments = sortSegmentsForRotation([
    { rotationOrder: 2, contentId: 'c', durationMinutes: 5 },
    { rotationOrder: 0, contentId: 'a', durationMinutes: 5 },
    { rotationOrder: 1, contentId: 'b', durationMinutes: 5 },
  ]);
  assert.equal(pickActiveSegmentIndex(segments, anchor + 1 * 60 * 1000, anchor), 0);
  assert.equal(pickActiveSegmentIndex(segments, anchor + 6 * 60 * 1000, anchor), 1);
  assert.equal(pickActiveSegmentIndex(segments, anchor + 11 * 60 * 1000, anchor), 2);
  assert.equal(pickActiveSegmentIndex(segments, anchor + 16 * 60 * 1000, anchor), 0);
});

test('pickActiveSegmentIndex returns null for empty', () => {
  assert.equal(pickActiveSegmentIndex([], Date.now(), 0), null);
});
