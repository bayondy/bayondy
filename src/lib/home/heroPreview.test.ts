import test from "node:test";
import assert from "node:assert/strict";
import {
  clampSeekSeconds,
  computeChecklistCompletionPct,
  computeCourseOverallPct,
  computeLessonProgressPct,
  cycleStudioStepIndex,
  formatSecondsToTime,
  getPlaybackSpeedMultiplier,
  parseTimeToSeconds,
  toggleChecklistItem,
} from "./heroPreview";

test("parseTimeToSeconds and formatSecondsToTime round-trip cleanly", () => {
  assert.equal(parseTimeToSeconds("03:12"), 192);
  assert.equal(parseTimeToSeconds("12:45"), 765);
  assert.equal(parseTimeToSeconds("invalid"), 0);

  assert.equal(formatSecondsToTime(192), "03:12");
  assert.equal(formatSecondsToTime(765), "12:45");
  assert.equal(formatSecondsToTime(-10), "00:00");
});

test("computeLessonProgressPct clamps between 0 and 100", () => {
  assert.equal(computeLessonProgressPct(192, 765), 25);
  assert.equal(computeLessonProgressPct(0, 765), 0);
  assert.equal(computeLessonProgressPct(900, 765), 100);
  assert.equal(computeLessonProgressPct(10, 0), 0);
});

test("computeCourseOverallPct reflects completed lessons plus active progress", () => {
  assert.equal(computeCourseOverallPct(0, 0, 765, 3), 0);
  assert.equal(computeCourseOverallPct(0, 765, 765, 3), 33);
  assert.equal(computeCourseOverallPct(1, 550, 1100, 3), 50);
  assert.equal(computeCourseOverallPct(2, 1450, 1450, 3), 100);
});

test("clampSeekSeconds and getPlaybackSpeedMultiplier handle edge values", () => {
  assert.equal(clampSeekSeconds(0.5, 765), 383);
  assert.equal(clampSeekSeconds(-0.4, 765), 0);
  assert.equal(clampSeekSeconds(1.5, 765), 765);

  assert.equal(getPlaybackSpeedMultiplier("1x"), 1);
  assert.equal(getPlaybackSpeedMultiplier("1.25x"), 1.25);
  assert.equal(getPlaybackSpeedMultiplier("1.5x"), 1.5);
  assert.equal(getPlaybackSpeedMultiplier("bad"), 1);
});

test("cycleStudioStepIndex wraps cleanly in both directions", () => {
  assert.equal(cycleStudioStepIndex(0, 1, 3), 1);
  assert.equal(cycleStudioStepIndex(2, 1, 3), 0);
  assert.equal(cycleStudioStepIndex(0, -1, 3), 2);
  assert.equal(cycleStudioStepIndex(1, -1, 3), 0);
  assert.equal(cycleStudioStepIndex(0, 1, 0), 0);
});

test("checklist helpers toggle immutably and compute completion percentage", () => {
  const initial = [true, false, false];
  assert.equal(computeChecklistCompletionPct(initial), 33);

  const updated = toggleChecklistItem(initial, 1);
  assert.deepEqual(updated, [true, true, false]);
  assert.deepEqual(initial, [true, false, false]);
  assert.equal(computeChecklistCompletionPct(updated), 67);

  const outOfBounds = toggleChecklistItem(updated, 9);
  assert.deepEqual(outOfBounds, [true, true, false]);
  assert.equal(computeChecklistCompletionPct([]), 0);
});
