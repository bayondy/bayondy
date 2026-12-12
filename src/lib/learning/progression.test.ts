import test from "node:test";
import assert from "node:assert/strict";
import {
  buildCourseProgressBreakdown,
  computeProgressionSummary,
  filterProgressionBreakdowns,
} from "./progression";
import type { CourseWithId, EnrollmentWithId, LessonWithId } from "./queries";
import type { StudentCourseItem } from "./stats";

function makeItem(
  id: string,
  title: string,
  lessonsCount: number,
  durationMinutes: number,
  completedIds: string[],
  lastLessonId: string | null = null
): StudentCourseItem {
  const course = {
    id,
    slug: id,
    title,
    shortDescription: `${title} description`,
    description: "",
    priceUSD: 20,
    priceHTG: 2500,
    coverUrl: null,
    level: "debutant",
    language: "ht",
    status: "published",
    durationMinutes,
    lessonsCount,
    syllabus: [
      {
        title: "Module 1",
        lessons: [{ title: "L1" }, { title: "L2" }],
      },
      {
        title: "Module 2",
        lessons: [{ title: "L3" }, { title: "L4" }],
      },
    ],
  } as unknown as CourseWithId;

  const enrollment = {
    id: `u1_${id}`,
    uid: "u1",
    courseId: id,
    status: "active",
    progress: {
      completedLessonIds: completedIds,
      lastLessonId,
    },
  } as unknown as EnrollmentWithId;

  return { course, enrollment };
}

function makeLesson(
  id: string,
  courseId: string,
  title: string,
  moduleTitle: string,
  order: number,
  durationMinutes: number
): LessonWithId {
  return {
    id,
    courseId,
    title,
    moduleTitle,
    order,
    durationMinutes,
    youtubeVideoId: "abc",
  } as unknown as LessonWithId;
}

test("buildCourseProgressBreakdown computes detailed module breakdown and nextLesson from real lessons", () => {
  const item = makeItem("c1", "React Pro", 4, 120, ["l1", "l2"], "l3");
  const lessons: LessonWithId[] = [
    makeLesson("l1", "c1", "Intro", "Bases", 1, 20),
    makeLesson("l2", "c1", "JSX", "Bases", 2, 25),
    makeLesson("l3", "c1", "Hooks", "Avancé", 3, 40),
    makeLesson("l4", "c1", "Routing", "Avancé", 4, 35),
  ];

  const breakdown = buildCourseProgressBreakdown(item, lessons);

  assert.equal(breakdown.completedCount, 2);
  assert.equal(breakdown.totalCount, 4);
  assert.equal(breakdown.percent, 50);
  assert.equal(breakdown.isCompleted, false);
  assert.equal(breakdown.masteredMinutes, 45);
  assert.equal(breakdown.remainingMinutes, 75);
  assert.equal(breakdown.completedModulesCount, 1);
  assert.equal(breakdown.totalModulesCount, 2);
  assert.equal(breakdown.nextLesson?.id, "l3");
  assert.equal(breakdown.nextLessonTitle, "Hooks");
});

test("buildCourseProgressBreakdown falls back cleanly to syllabus when lessons are absent", () => {
  const item = makeItem("c2", "Python", 4, 80, ["l1", "l2"]);
  const breakdown = buildCourseProgressBreakdown(item);

  assert.equal(breakdown.completedCount, 2);
  assert.equal(breakdown.percent, 50);
  assert.equal(breakdown.completedModulesCount, 1);
  assert.equal(breakdown.totalModulesCount, 2);
  assert.equal(breakdown.nextLessonTitle, "L3");
});

test("computeProgressionSummary and filterProgressionBreakdowns aggregate and filter correctly", () => {
  const done = buildCourseProgressBreakdown(
    makeItem("c1", "HTML & CSS", 2, 60, ["a", "b"])
  );
  const active = buildCourseProgressBreakdown(
    makeItem("c2", "TypeScript", 4, 100, ["x"], "y")
  );

  const summary = computeProgressionSummary([done, active]);
  assert.equal(summary.totalCourses, 2);
  assert.equal(summary.completedCoursesCount, 1);
  assert.equal(summary.activeCoursesCount, 1);
  assert.equal(summary.totalCompletedLessons, 3);
  assert.equal(summary.totalCourseLessons, 6);
  assert.equal(summary.globalPercent, 50);
  assert.equal(summary.resumeItem?.item.course.id, "c2");

  assert.equal(filterProgressionBreakdowns([done, active], "completed").length, 1);
  assert.equal(filterProgressionBreakdowns([done, active], "active", "type").length, 1);
  assert.equal(filterProgressionBreakdowns([done, active], "all", "missing").length, 0);
});
