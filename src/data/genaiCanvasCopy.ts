import type { PublishedCourseId } from './learningCourses'

// Per-course text tables for legacy inline Canvas renderers.
// Courses 01, 03, 04 and 05 now use dedicated bespoke 2.5D scene modules under src/scripts/genaiScenes/.
export const genaiCanvasCopy: Partial<Record<PublishedCourseId, ReadonlyArray<readonly string[]>>> = {}
