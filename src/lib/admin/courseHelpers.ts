export function slugifyCourseText(input: string, maxLength = 80): string {
  const cleaned = input
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

  return cleaned.slice(0, maxLength).replace(/-+$/g, "");
}

export function computeNextLessonOrder(
  lessons: ReadonlyArray<{ order: number }>
): number {
  if (lessons.length === 0) return 1;
  let maxOrder = 0;
  for (const lesson of lessons) {
    if (Number.isFinite(lesson.order) && lesson.order > maxOrder) {
      maxOrder = lesson.order;
    }
  }
  return Math.max(lessons.length + 1, maxOrder + 1);
}

export function computeOrderUpdatesForMove(
  lessons: ReadonlyArray<{ id: string; order: number }>,
  lessonId: string,
  direction: "up" | "down"
): Array<{ id: string; order: number }> {
  const idx = lessons.findIndex((l) => l.id === lessonId);
  if (idx < 0) return [];
  const target = direction === "up" ? idx - 1 : idx + 1;
  if (target < 0 || target >= lessons.length) return [];

  const a = lessons[idx];
  const b = lessons[target];

  if (a.order !== b.order) {
    return [
      { id: a.id, order: b.order },
      { id: b.id, order: a.order },
    ];
  }

  // Normalize sequential 1-based orders when duplicate orders (e.g. 0 & 0) exist
  const reordered = [...lessons];
  reordered[idx] = b;
  reordered[target] = a;
  return reordered.map((item, position) => ({
    id: item.id,
    order: position + 1,
  }));
}

export interface AdminLessonLike {
  id: string;
  moduleId: string;
  moduleTitle: string;
  order: number;
  durationMinutes?: number;
}

export interface AdminModuleGroup<T extends AdminLessonLike = AdminLessonLike> {
  key: string;
  moduleId: string;
  moduleTitle: string;
  totalDurationMinutes: number;
  lessons: T[];
}

export function getLessonModuleKey(lesson: Pick<AdminLessonLike, "moduleId" | "moduleTitle">): string {
  const id = (lesson.moduleId || "").trim();
  if (id) return id;
  const title = (lesson.moduleTitle || "").trim();
  return title ? slugifyCourseText(title, 80) || title.toLowerCase() : "modil-01";
}

export function groupLessonsByModule<T extends AdminLessonLike>(
  lessons: readonly T[]
): AdminModuleGroup<T>[] {
  const sorted = [...lessons].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const groups: AdminModuleGroup<T>[] = [];
  const map = new Map<string, AdminModuleGroup<T>>();

  for (const lesson of sorted) {
    const key = getLessonModuleKey(lesson);
    let group = map.get(key);
    if (!group) {
      group = {
        key,
        moduleId: (lesson.moduleId || "").trim() || key,
        moduleTitle: (lesson.moduleTitle || "").trim() || key,
        totalDurationMinutes: 0,
        lessons: [],
      };
      map.set(key, group);
      groups.push(group);
    }
    group.lessons.push(lesson);
    group.totalDurationMinutes +=
      typeof lesson.durationMinutes === "number" && lesson.durationMinutes > 0
        ? lesson.durationMinutes
        : 0;
  }

  return groups;
}

function buildChangedOrderUpdates<T extends AdminLessonLike>(
  original: readonly T[],
  reordered: readonly T[]
): Array<{ id: string; order: number }> {
  const originalOrderById = new Map(original.map((item) => [item.id, item.order]));
  const updates: Array<{ id: string; order: number }> = [];

  reordered.forEach((item, index) => {
    const nextOrder = index + 1;
    if (originalOrderById.get(item.id) !== nextOrder) {
      updates.push({ id: item.id, order: nextOrder });
    }
  });

  return updates;
}

export function computeOrderUpdatesForLessonInModule<T extends AdminLessonLike>(
  lessons: readonly T[],
  lessonId: string,
  direction: "up" | "down"
): Array<{ id: string; order: number }> {
  const groups = groupLessonsByModule(lessons);
  const originalSorted = groups.flatMap((g) => g.lessons);

  let changed = false;
  const nextGroups = groups.map((group) => {
    const idx = group.lessons.findIndex((l) => l.id === lessonId);
    if (idx < 0) return group;
    const target = direction === "up" ? idx - 1 : idx + 1;
    if (target < 0 || target >= group.lessons.length) return group;

    const nextLessons = [...group.lessons];
    const tmp = nextLessons[idx];
    nextLessons[idx] = nextLessons[target];
    nextLessons[target] = tmp;
    changed = true;
    return { ...group, lessons: nextLessons };
  });

  if (!changed) return [];
  const reordered = nextGroups.flatMap((g) => g.lessons);
  return buildChangedOrderUpdates(originalSorted, reordered);
}

export function computeOrderUpdatesForModuleMove<T extends AdminLessonLike>(
  lessons: readonly T[],
  moduleKey: string,
  direction: "up" | "down"
): Array<{ id: string; order: number }> {
  const groups = groupLessonsByModule(lessons);
  const idx = groups.findIndex((g) => g.key === moduleKey);
  if (idx < 0) return [];
  const target = direction === "up" ? idx - 1 : idx + 1;
  if (target < 0 || target >= groups.length) return [];

  const originalSorted = groups.flatMap((g) => g.lessons);
  const nextGroups = [...groups];
  const tmp = nextGroups[idx];
  nextGroups[idx] = nextGroups[target];
  nextGroups[target] = tmp;

  const reordered = nextGroups.flatMap((g) => g.lessons);
  return buildChangedOrderUpdates(originalSorted, reordered);
}

export function computeTotalLessonsDuration(
  lessons: ReadonlyArray<{ durationMinutes?: number }>
): number {
  return lessons.reduce((sum, l) => {
    const d = typeof l.durationMinutes === "number" && l.durationMinutes > 0 ? l.durationMinutes : 0;
    return sum + d;
  }, 0);
}

export interface CourseReadinessInput {
  title: string;
  description: string;
  coverUrl?: string | null;
  priceHTG?: string | number | null;
  priceUSD?: string | number | null;
  lessonsCount: number;
}

export interface CourseReadinessResult {
  hasTitle: boolean;
  hasDescription: boolean;
  hasLessons: boolean;
  hasCover: boolean;
  hasPrice: boolean;
  readyToPublish: boolean;
  completedRequired: number;
  totalRequired: number;
}

function hasValidNumericPrice(v: string | number | null | undefined): boolean {
  if (v === null || v === undefined || v === "") return false;
  const num = typeof v === "number" ? v : Number.parseFloat(String(v));
  return Number.isFinite(num) && num >= 0;
}

export function computeCourseReadiness(
  input: CourseReadinessInput
): CourseReadinessResult {
  const hasTitle = input.title.trim().length > 0;
  const hasDescription = input.description.trim().length > 0;
  const hasLessons = input.lessonsCount >= 1;
  const hasCover = typeof input.coverUrl === "string" && input.coverUrl.trim().length > 0;
  const hasPrice =
    hasValidNumericPrice(input.priceHTG) || hasValidNumericPrice(input.priceUSD);

  const requiredChecks = [hasTitle, hasDescription, hasLessons];
  const completedRequired = requiredChecks.filter(Boolean).length;

  return {
    hasTitle,
    hasDescription,
    hasLessons,
    hasCover,
    hasPrice,
    readyToPublish: hasTitle && hasDescription && hasLessons,
    completedRequired,
    totalRequired: requiredChecks.length,
  };
}

export interface DraftInitialLesson {
  id: string;
  moduleTitle: string;
  title: string;
  videoSource: string;
  durationMinutes: number;
  isFreePreview?: boolean;
}

export function normalizeDraftInitialLessons(
  drafts: ReadonlyArray<DraftInitialLesson>
): Array<{
  moduleId: string;
  moduleTitle: string;
  title: string;
  order: number;
  videoSource: string;
  durationMinutes: number;
  isFreePreview: boolean;
}> {
  return drafts.map((draft, idx) => {
    const moduleTitle = draft.moduleTitle.trim() || "Module 1";
    const moduleId = slugifyCourseText(moduleTitle, 80) || "modil-01";
    return {
      moduleId,
      moduleTitle,
      title: draft.title.trim(),
      order: idx + 1,
      videoSource: draft.videoSource.trim(),
      durationMinutes:
        typeof draft.durationMinutes === "number" && Number.isFinite(draft.durationMinutes)
          ? Math.max(0, Math.round(draft.durationMinutes))
          : 0,
      isFreePreview: Boolean(draft.isFreePreview),
    };
  });
}

export interface ModuleDraftLessonInput {
  id: string;
  title: string;
  videoSource: string;
  durationMinutes: number;
  isFreePreview?: boolean;
}

export function buildNextModuleDefaultTitle(
  existingModulesCount: number,
  prefix = "Module"
): string {
  const nextNumber = Math.max(1, Math.floor(existingModulesCount) + 1);
  return `${prefix.trim() || "Module"} ${nextNumber}`;
}

export function parseBulkModuleLines(
  rawText: string,
  defaultTitlePrefix = "Leçon"
): ModuleDraftLessonInput[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.map((line, index) => {
    const parts = line
      .split(/\s*(?:\||;|\t)\s*/)
      .map((part) => part.trim())
      .filter(Boolean);

    if (parts.length === 1) {
      const single = parts[0];
      const looksLikeUrl = /^https?:\/\//i.test(single) || /youtu\.?be|tiktok\.com/i.test(single);
      return {
        id: `bulk-${index + 1}`,
        title: looksLikeUrl ? `${defaultTitlePrefix} ${index + 1}` : single,
        videoSource: looksLikeUrl ? single : "",
        durationMinutes: 0,
        isFreePreview: false,
      };
    }

    const title = parts[0] || `${defaultTitlePrefix} ${index + 1}`;
    const videoSource = parts[1] || "";
    const parsedDuration = parts[2] ? Number.parseInt(parts[2].replace(/[^\d]/g, ""), 10) : 0;

    return {
      id: `bulk-${index + 1}`,
      title,
      videoSource,
      durationMinutes: Number.isFinite(parsedDuration) && parsedDuration > 0 ? parsedDuration : 0,
      isFreePreview: false,
    };
  });
}

export function buildModuleBatchPayloads(options: {
  moduleId?: string;
  moduleTitle: string;
  startOrder: number;
  lessons: ReadonlyArray<ModuleDraftLessonInput>;
}): Array<{
  moduleId: string;
  moduleTitle: string;
  title: string;
  order: number;
  videoSource: string;
  durationMinutes: number;
  isFreePreview: boolean;
}> {
  const moduleTitle = options.moduleTitle.trim() || "Module 1";
  const moduleId =
    (options.moduleId || "").trim() ||
    slugifyCourseText(moduleTitle, 80) ||
    "modil-01";
  const baseOrder = Math.max(1, Math.floor(options.startOrder) || 1);

  return options.lessons.map((lesson, idx) => ({
    moduleId,
    moduleTitle,
    title: lesson.title.trim(),
    order: baseOrder + idx,
    videoSource: lesson.videoSource.trim(),
    durationMinutes:
      typeof lesson.durationMinutes === "number" && Number.isFinite(lesson.durationMinutes)
        ? Math.max(0, Math.round(lesson.durationMinutes))
        : 0,
    isFreePreview: Boolean(lesson.isFreePreview),
  }));
}

export interface DraftModuleGroup {
  key: string;
  moduleTitle: string;
  totalDurationMinutes: number;
  lessons: DraftInitialLesson[];
}

export function groupDraftLessonsByModule(
  drafts: ReadonlyArray<DraftInitialLesson>
): DraftModuleGroup[] {
  const groups: DraftModuleGroup[] = [];
  const map = new Map<string, DraftModuleGroup>();

  for (const draft of drafts) {
    const rawTitle = draft.moduleTitle.trim() || "Module 1";
    const key = slugifyCourseText(rawTitle, 80) || rawTitle.toLowerCase();
    let group = map.get(key);
    if (!group) {
      group = {
        key,
        moduleTitle: rawTitle,
        totalDurationMinutes: 0,
        lessons: [],
      };
      map.set(key, group);
      groups.push(group);
    }
    group.lessons.push(draft);
    group.totalDurationMinutes +=
      typeof draft.durationMinutes === "number" && draft.durationMinutes > 0
        ? draft.durationMinutes
        : 0;
  }

  return groups;
}



