import test from "node:test";
import assert from "node:assert/strict";
import {
  buildModuleBatchPayloads,
  buildNextModuleDefaultTitle,
  computeCourseReadiness,
  computeNextLessonOrder,
  computeOrderUpdatesForLessonInModule,
  computeOrderUpdatesForModuleMove,
  computeOrderUpdatesForMove,
  computeTotalLessonsDuration,
  groupDraftLessonsByModule,
  groupLessonsByModule,
  normalizeDraftInitialLessons,
  parseBulkModuleLines,
  slugifyCourseText,
} from "./courseHelpers";

test("slugifyCourseText normalizes accents, spaces, and punctuation cleanly", () => {
  assert.equal(slugifyCourseText("Modil 1 : Entwodiksyon ak Baz yo"), "modil-1-entwodiksyon-ak-baz-yo");
  assert.equal(slugifyCourseText("  Kreyòl & React 101! "), "kreyol-react-101");
  assert.equal(slugifyCourseText("---"), "");
});

test("computeNextLessonOrder picks sequential next order", () => {
  assert.equal(computeNextLessonOrder([]), 1);
  assert.equal(computeNextLessonOrder([{ order: 0 }, { order: 0 }]), 3);
  assert.equal(computeNextLessonOrder([{ order: 1 }, { order: 4 }]), 5);
});

test("computeOrderUpdatesForMove handles both distinct and duplicate lesson orders", () => {
  const distinct = [
    { id: "l1", order: 1 },
    { id: "l2", order: 2 },
  ];
  assert.deepEqual(computeOrderUpdatesForMove(distinct, "l2", "up"), [
    { id: "l2", order: 1 },
    { id: "l1", order: 2 },
  ]);

  const duplicateZero = [
    { id: "l1", order: 0 },
    { id: "l2", order: 0 },
  ];
  assert.deepEqual(computeOrderUpdatesForMove(duplicateZero, "l2", "up"), [
    { id: "l2", order: 1 },
    { id: "l1", order: 2 },
  ]);
});

test("groupLessonsByModule groups lessons cleanly and computes module duration", () => {
  const lessons = [
    { id: "l2", moduleId: "m1", moduleTitle: "Modil 1", order: 2, durationMinutes: 15 },
    { id: "l1", moduleId: "m1", moduleTitle: "Modil 1", order: 1, durationMinutes: 10 },
    { id: "l3", moduleId: "m2", moduleTitle: "Modil 2", order: 3, durationMinutes: 20 },
  ];

  const groups = groupLessonsByModule(lessons);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].moduleTitle, "Modil 1");
  assert.equal(groups[0].totalDurationMinutes, 25);
  assert.deepEqual(groups[0].lessons.map((l) => l.id), ["l1", "l2"]);
  assert.equal(groups[1].moduleTitle, "Modil 2");
  assert.equal(groups[1].totalDurationMinutes, 20);
  assert.equal(computeTotalLessonsDuration(lessons), 45);
});

test("computeOrderUpdatesForLessonInModule swaps lessons inside their module", () => {
  const lessons = [
    { id: "l1", moduleId: "m1", moduleTitle: "Modil 1", order: 1, durationMinutes: 5 },
    { id: "l2", moduleId: "m1", moduleTitle: "Modil 1", order: 2, durationMinutes: 5 },
    { id: "l3", moduleId: "m2", moduleTitle: "Modil 2", order: 3, durationMinutes: 5 },
  ];

  assert.deepEqual(computeOrderUpdatesForLessonInModule(lessons, "l2", "up"), [
    { id: "l2", order: 1 },
    { id: "l1", order: 2 },
  ]);
  assert.deepEqual(computeOrderUpdatesForLessonInModule(lessons, "l2", "down"), []);
});

test("computeOrderUpdatesForModuleMove reorders full modules sequentially", () => {
  const lessons = [
    { id: "l1", moduleId: "m1", moduleTitle: "Modil 1", order: 1 },
    { id: "l2", moduleId: "m1", moduleTitle: "Modil 1", order: 2 },
    { id: "l3", moduleId: "m2", moduleTitle: "Modil 2", order: 3 },
  ];

  assert.deepEqual(computeOrderUpdatesForModuleMove(lessons, "m2", "up"), [
    { id: "l3", order: 1 },
    { id: "l1", order: 2 },
    { id: "l2", order: 3 },
  ]);
});

test("computeCourseReadiness validates required publish fields and optional polish", () => {
  const incomplete = computeCourseReadiness({
    title: "React",
    description: "",
    coverUrl: "",
    priceHTG: "",
    priceUSD: "",
    lessonsCount: 0,
  });
  assert.equal(incomplete.readyToPublish, false);
  assert.equal(incomplete.completedRequired, 1);
  assert.equal(incomplete.totalRequired, 3);
  assert.equal(incomplete.hasCover, false);
  assert.equal(incomplete.hasPrice, false);

  const ready = computeCourseReadiness({
    title: "React",
    description: "Apprendre React",
    coverUrl: "https://example.com/cover.jpg",
    priceHTG: "2500",
    priceUSD: "",
    lessonsCount: 2,
  });
  assert.equal(ready.readyToPublish, true);
  assert.equal(ready.completedRequired, 3);
  assert.equal(ready.hasCover, true);
  assert.equal(ready.hasPrice, true);
});

test("normalizeDraftInitialLessons derives moduleIds and sequential orders", () => {
  const normalized = normalizeDraftInitialLessons([
    {
      id: "d1",
      moduleTitle: "Modil 1 : Baz yo",
      title: "  Entwodiksyon  ",
      videoSource: " https://youtu.be/dQw4w9WgXcQ ",
      durationMinutes: 12,
      isFreePreview: true,
    },
    {
      id: "d2",
      moduleTitle: "",
      title: "Dezyèm leson",
      videoSource: "dQw4w9WgXcQ",
      durationMinutes: -5,
    },
  ]);

  assert.equal(normalized.length, 2);
  assert.equal(normalized[0].moduleId, "modil-1-baz-yo");
  assert.equal(normalized[0].title, "Entwodiksyon");
  assert.equal(normalized[0].order, 1);
  assert.equal(normalized[0].isFreePreview, true);
  assert.equal(normalized[1].moduleTitle, "Module 1");
  assert.equal(normalized[1].order, 2);
  assert.equal(normalized[1].durationMinutes, 0);
  assert.equal(normalized[1].isFreePreview, false);
});

test("buildNextModuleDefaultTitle, parseBulkModuleLines, and buildModuleBatchPayloads work cleanly", () => {
  assert.equal(buildNextModuleDefaultTitle(0), "Module 1");
  assert.equal(buildNextModuleDefaultTitle(2, "Modil"), "Modil 3");

  const parsed = parseBulkModuleLines(
    "Introduction | https://youtu.be/dQw4w9WgXcQ | 12 min\nhttps://www.tiktok.com/@bayondy/video/1234567890123456789\nAtelier pratique ; https://youtu.be/abc123def45"
  );
  assert.equal(parsed.length, 3);
  assert.equal(parsed[0].title, "Introduction");
  assert.equal(parsed[0].durationMinutes, 12);
  assert.equal(parsed[1].title, "Leçon 2");
  assert.equal(parsed[1].videoSource, "https://www.tiktok.com/@bayondy/video/1234567890123456789");
  assert.equal(parsed[2].title, "Atelier pratique");

  const batch = buildModuleBatchPayloads({
    moduleTitle: "  Module 2 : Pratique  ",
    startOrder: 5,
    lessons: parsed,
  });
  assert.equal(batch[0].moduleId, "module-2-pratique");
  assert.equal(batch[0].order, 5);
  assert.equal(batch[2].order, 7);
});

test("groupDraftLessonsByModule groups initial course drafts by module preserving order", () => {
  const groups = groupDraftLessonsByModule([
    { id: "1", moduleTitle: "Module 1 : Bases", title: "L1", videoSource: "", durationMinutes: 10 },
    { id: "2", moduleTitle: "Module 2 : Projet", title: "L2", videoSource: "", durationMinutes: 15 },
    { id: "3", moduleTitle: "Module 1 : Bases", title: "L3", videoSource: "", durationMinutes: 5 },
  ]);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].moduleTitle, "Module 1 : Bases");
  assert.equal(groups[0].totalDurationMinutes, 15);
  assert.deepEqual(groups[0].lessons.map((l) => l.id), ["1", "3"]);
  assert.equal(groups[1].moduleTitle, "Module 2 : Projet");
});


