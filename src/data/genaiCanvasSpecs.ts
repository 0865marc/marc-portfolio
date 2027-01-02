import type { PublishedCourseId } from './learningCourses'

// Declarative 2.5D beat specifications rendered by renderSpec() in genaiCanvasStage.ts.
// Emitted per /genai/curso-X/ subroute via <script type="application/json" data-gax-spec>.
// Courses 02–05 use dedicated bespoke procedural renderers in src/scripts/genaiScenes/.

export type ColKey =
  | 'S' | 'SL' | 'B' | 'BL' | 'G' | 'GL' | 'R' | 'RL'
  | 'W' | 'P' | 'D' | 'F' | 'C' | 'BD' | 'BG' | 'BR' | 'BS' | 'BB' | 'Y' | 'DK' | 'N'

export type Op =
  | readonly ['H', string, string]
  | readonly ['R', number, number, number, number, number, ColKey, ColKey?, number?, number?]
  | readonly ['T', string, number, number, ColKey, number, number?, number?, ('l' | 'c' | 'r')?]
  | readonly ['P', number, number, string, ColKey, ColKey, ColKey?, number?]
  | readonly ['A', number, number, number, number, ColKey, number?, number?, number?, number?]
  | readonly ['Q', number, number, number, number, number, number, ColKey, number?, number?, number?, number?, number?]
  | readonly ['L', number, number, number, number, ColKey, number?, number?]
  | readonly ['D', number, number, number, ColKey, number?, number?, number?]
  | readonly ['K', number, number, ColKey]
  | readonly ['B', number, number, number, number, number, ColKey, number?, number?]
  | readonly ['G', number, number, number, number, ColKey, number?, number?]
  | readonly ['M', number, number, number, number, number, number, readonly Op[]]

export type BeatGroup = readonly [number, number, number, number, number, readonly Op[]]
export type CourseBeatSpec = readonly (readonly BeatGroup[])[]

export const genaiCanvasSpecs: Partial<Record<PublishedCourseId, CourseBeatSpec>> = {}
