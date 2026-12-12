import type { LessonWithId } from "./queries";
import {
  computeCoursePercent,
  type StudentCourseFilter,
  type StudentCourseItem,
} from "./stats";

export interface ModuleProgressItem {
  title: string;
  completedLessons: number;
  totalLessons: number;
  percent: number;
  isCompleted: boolean;
}

export interface NextLessonTarget {
  id: string;
  title: string;
  moduleTitle: string;
  durationMinutes: number;
}

export interface CourseProgressBreakdown {
  item: StudentCourseItem;
  completedCount: number;
  totalCount: number;
  percent: number;
  isCompleted: boolean;
  masteredMinutes: number;
  totalMinutes: number;
  remainingMinutes: number;
  modules: ModuleProgressItem[];
  completedModulesCount: number;
  totalModulesCount: number;
  nextLesson: NextLessonTarget | null;
  nextLessonTitle: string | null;
}

export interface ProgressionSummary {
  totalCourses: number;
  activeCoursesCount: number;
  completedCoursesCount: number;
  totalCompletedLessons: number;
  totalCourseLessons: number;
  globalPercent: number;
  completedModulesCount: number;
  totalModulesCount: number;
  totalMasteredMinutes: number;
  totalCourseMinutes: number;
  resumeItem: CourseProgressBreakdown | null;
  nextLessonsQueue: CourseProgressBreakdown[];
}

export function buildCourseProgressBreakdown(
  item: StudentCourseItem,
  lessons: LessonWithId[] = []
): CourseProgressBreakdown {
  const { enrollment, course } = item;
  const completedSet = new Set(enrollment.progress?.completedLessonIds ?? []);
  const totalMinutes = Math.max(0, course.durationMinutes || 0);

  if (lessons.length > 0) {
    const orderedLessons = [...lessons].sort(
      (a, b) => (a.order ?? 0) - (b.order ?? 0)
    );

    const moduleMap = new Map<
      string,
      { completed: number; total: number }
    >();
    const moduleOrder: string[] = [];

    let completedInLessons = 0;
    let completedDurationSum = 0;
    let totalLessonsDurationSum = 0;

    for (const lesson of orderedLessons) {
      const modTitle = (lesson.moduleTitle || "").trim() || "Module";
      if (!moduleMap.has(modTitle)) {
        moduleMap.set(modTitle, { completed: 0, total: 0 });
        moduleOrder.push(modTitle);
      }
      const entry = moduleMap.get(modTitle)!;
      entry.total += 1;

      const lessonDur = Math.max(0, lesson.durationMinutes || 0);
      totalLessonsDurationSum += lessonDur;

      if (completedSet.has(lesson.id)) {
        entry.completed += 1;
        completedInLessons += 1;
        completedDurationSum += lessonDur;
      }
    }

    const totalCount = Math.max(orderedLessons.length, course.lessonsCount || 0);
    const completedCount = Math.min(totalCount, completedInLessons);
    const percent = computeCoursePercent(completedCount, totalCount);
    const isCompleted = totalCount > 0 && completedCount >= totalCount;

    const effectiveTotalMinutes =
      totalMinutes > 0 ? totalMinutes : totalLessonsDurationSum;
    const masteredMinutes =
      totalLessonsDurationSum > 0 && completedDurationSum > 0
        ? Math.min(effectiveTotalMinutes || completedDurationSum, completedDurationSum)
        : effectiveTotalMinutes > 0 && totalCount > 0
        ? Math.round((effectiveTotalMinutes * completedCount) / totalCount)
        : 0;
    const remainingMinutes = Math.max(0, effectiveTotalMinutes - masteredMinutes);

    const modules: ModuleProgressItem[] = moduleOrder.map((title) => {
      const entry = moduleMap.get(title)!;
      return {
        title,
        completedLessons: entry.completed,
        totalLessons: entry.total,
        percent: computeCoursePercent(entry.completed, entry.total),
        isCompleted: entry.total > 0 && entry.completed >= entry.total,
      };
    });

    const lastLessonId = enrollment.progress?.lastLessonId;
    const savedUncompleted = lastLessonId
      ? orderedLessons.find(
          (l) => l.id === lastLessonId && !completedSet.has(l.id)
        )
      : undefined;
    const firstUncompleted = orderedLessons.find(
      (l) => !completedSet.has(l.id)
    );
    const targetLesson = savedUncompleted ?? firstUncompleted ?? null;

    const nextLesson: NextLessonTarget | null = targetLesson
      ? {
          id: targetLesson.id,
          title: targetLesson.title,
          moduleTitle: (targetLesson.moduleTitle || "").trim() || "Module",
          durationMinutes: Math.max(0, targetLesson.durationMinutes || 0),
        }
      : null;

    return {
      item,
      completedCount,
      totalCount,
      percent,
      isCompleted,
      masteredMinutes,
      totalMinutes: effectiveTotalMinutes,
      remainingMinutes,
      modules,
      completedModulesCount: modules.filter((m) => m.isCompleted).length,
      totalModulesCount: modules.length,
      nextLesson,
      nextLessonTitle: nextLesson?.title ?? null,
    };
  }

  // Fallback using course metadata & syllabus when lessons list is not yet fetched
  const totalCount = Math.max(0, course.lessonsCount || 0);
  const completedCount =
    totalCount > 0 ? Math.min(totalCount, completedSet.size) : 0;
  const percent = computeCoursePercent(completedCount, totalCount);
  const isCompleted = totalCount > 0 && completedCount >= totalCount;
  const masteredMinutes =
    totalMinutes > 0 && totalCount > 0
      ? Math.round((totalMinutes * completedCount) / totalCount)
      : 0;
  const remainingMinutes = Math.max(0, totalMinutes - masteredMinutes);

  const syllabus = Array.isArray(course.syllabus) ? course.syllabus : [];
  let remainingCompletedToAllocate = completedCount;
  let nextLessonTitle: string | null = null;

  const modules: ModuleProgressItem[] = syllabus.map((mod) => {
    const modLessons = Array.isArray(mod.lessons) ? mod.lessons : [];
    const modTotal = modLessons.length;
    const modCompleted = Math.min(modTotal, Math.max(0, remainingCompletedToAllocate));
    remainingCompletedToAllocate = Math.max(
      0,
      remainingCompletedToAllocate - modCompleted
    );

    if (!nextLessonTitle && modCompleted < modTotal && modLessons[modCompleted]) {
      nextLessonTitle = modLessons[modCompleted].title || null;
    }

    return {
      title: mod.title || "Module",
      completedLessons: modCompleted,
      totalLessons: modTotal,
      percent: computeCoursePercent(modCompleted, modTotal),
      isCompleted: modTotal > 0 && modCompleted >= modTotal,
    };
  });

  return {
    item,
    completedCount,
    totalCount,
    percent,
    isCompleted,
    masteredMinutes,
    totalMinutes,
    remainingMinutes,
    modules,
    completedModulesCount: modules.filter((m) => m.isCompleted).length,
    totalModulesCount: modules.length,
    nextLesson: null,
    nextLessonTitle: isCompleted ? null : nextLessonTitle,
  };
}

export function computeProgressionSummary(
  breakdowns: CourseProgressBreakdown[]
): ProgressionSummary {
  let totalCompletedLessons = 0;
  let totalCourseLessons = 0;
  let completedCoursesCount = 0;
  let completedModulesCount = 0;
  let totalModulesCount = 0;
  let totalMasteredMinutes = 0;
  let totalCourseMinutes = 0;

  let firstInProgress: CourseProgressBreakdown | null = null;
  let firstUnstarted: CourseProgressBreakdown | null = null;

  for (const entry of breakdowns) {
    totalCompletedLessons += entry.completedCount;
    totalCourseLessons += entry.totalCount;
    completedModulesCount += entry.completedModulesCount;
    totalModulesCount += entry.totalModulesCount;
    totalMasteredMinutes += entry.masteredMinutes;
    totalCourseMinutes += entry.totalMinutes;

    if (entry.isCompleted) {
      completedCoursesCount += 1;
    } else if (
      entry.completedCount > 0 ||
      Boolean(entry.item.enrollment.progress?.lastLessonId)
    ) {
      if (!firstInProgress) firstInProgress = entry;
    } else {
      if (!firstUnstarted) firstUnstarted = entry;
    }
  }

  const nextLessonsQueue = breakdowns
    .filter((entry) => !entry.isCompleted && (entry.nextLesson || entry.nextLessonTitle))
    .sort((a, b) => {
      // Prioritize started courses (0 < percent < 100) before unstarted (percent === 0)
      if (a.percent > 0 && b.percent === 0) return -1;
      if (a.percent === 0 && b.percent > 0) return 1;
      return b.percent - a.percent;
    })
    .slice(0, 6);

  return {
    totalCourses: breakdowns.length,
    activeCoursesCount: Math.max(0, breakdowns.length - completedCoursesCount),
    completedCoursesCount,
    totalCompletedLessons,
    totalCourseLessons,
    globalPercent: computeCoursePercent(totalCompletedLessons, totalCourseLessons),
    completedModulesCount,
    totalModulesCount,
    totalMasteredMinutes,
    totalCourseMinutes,
    resumeItem: firstInProgress ?? firstUnstarted ?? breakdowns[0] ?? null,
    nextLessonsQueue,
  };
}

export function filterProgressionBreakdowns(
  breakdowns: CourseProgressBreakdown[],
  filter: StudentCourseFilter,
  query = ""
): CourseProgressBreakdown[] {
  const normalized = query.trim().toLowerCase();
  return breakdowns.filter((entry) => {
    if (filter === "completed" && !entry.isCompleted) return false;
    if (filter === "active" && entry.isCompleted) return false;
    if (normalized) {
      const titleMatch = entry.item.course.title
        .toLowerCase()
        .includes(normalized);
      const descMatch = (entry.item.course.shortDescription || "")
        .toLowerCase()
        .includes(normalized);
      const lessonMatch = (entry.nextLessonTitle || "")
        .toLowerCase()
        .includes(normalized);
      return titleMatch || descMatch || lessonMatch;
    }
    return true;
  });
}
