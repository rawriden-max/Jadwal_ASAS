import LZString from 'lz-string';
import { SharedQuizPayload, UserProgress } from '../types';

export function encodeSharedQuizUrl(payload: SharedQuizPayload): string {
  const compressed = LZString.compressToEncodedURIComponent(JSON.stringify(payload));
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('sharedQuiz', compressed);
  return url.toString();
}

export function decodeSharedQuizParam(encoded: string): SharedQuizPayload | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    const parsed = JSON.parse(json) as SharedQuizPayload;
    if (!parsed || !parsed.subjectSlug || !Array.isArray(parsed.quizzes)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function encodeProgressCode(progress: UserProgress): string {
  return LZString.compressToBase64(JSON.stringify(progress));
}

export function decodeProgressCode(input: string): UserProgress | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    const asJson = trimmed.startsWith('{')
      ? trimmed
      : LZString.decompressFromBase64(trimmed);
    if (!asJson) return null;
    const parsed = JSON.parse(asJson) as UserProgress;
    if (!parsed || typeof parsed !== 'object' || !parsed.selectedClass) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
