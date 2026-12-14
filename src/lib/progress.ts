import { getAllChapters } from "../data/curriculum";

export interface ChapterProgress {
  slide: number;
  visited: number[];
  done: boolean;
}

type ProgressMap = Record<string, ChapterProgress>;

const KEY_V3 = "aimaths-deck-v3-slug";
const LEGACY_KEY_V2 = "aimaths-deck-v2";

function safeParse(raw: string | null): Record<string, any> {
  if (!raw) return {};
  try {
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

export function loadProgress(): ProgressMap {
  const v3 = safeParse(localStorage.getItem(KEY_V3)) as ProgressMap;
  if (Object.keys(v3).length > 0) return v3;

  // One-time migration from legacy numeric keys ("01".."07") to slugs
  const legacy = safeParse(localStorage.getItem(LEGACY_KEY_V2));
  if (Object.keys(legacy).length === 0) return {};

  const migrated: ProgressMap = {};
  const chapters = getAllChapters();
  for (const ch of chapters) {
    if (legacy[ch.id]) {
      migrated[ch.slug] = legacy[ch.id];
    }
  }
  saveProgress(migrated);
  return migrated;
}

export function saveProgress(map: ProgressMap): void {
  try {
    localStorage.setItem(KEY_V3, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function getChapterProgress(slug: string): ChapterProgress {
  const all = loadProgress();
  return all[slug] || { slide: 0, visited: [0], done: false };
}

export function updateChapterProgress(slug: string, patch: Partial<ChapterProgress>): ChapterProgress {
  const all = loadProgress();
  const prev = all[slug] || { slide: 0, visited: [0], done: false };
  const next: ChapterProgress = { ...prev, ...patch };
  all[slug] = next;
  saveProgress(all);
  return next;
}
