/**
 * 한글 음절 분해/조합 유틸리티
 * Hangul syllable decomposition & composition
 */

const HANGUL_BASE = 0xac00; // '가'
const CHOSEONG_COUNT = 19;
const JUNGSEONG_COUNT = 21;
const JONGSEONG_COUNT = 28;

export const CHOSEONG_LIST = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
] as const;

export const JUNGSEONG_LIST = [
  'ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ',
  'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ',
] as const;

export const JONGSEONG_LIST = [
  '', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ',
  'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
] as const;

const CHO_SET = new Set<string>(CHOSEONG_LIST);
const JUNG_SET = new Set<string>(JUNGSEONG_LIST);
const JONG_SET = new Set<string>(JONGSEONG_LIST.filter((j) => j !== ''));

/** 복합 중성 → 단일 자모 분해 테이블 */
const COMPLEX_JUNGSEONG: Record<string, string> = {
  'ㅘ': 'ㅗㅏ', 'ㅙ': 'ㅗㅐ', 'ㅚ': 'ㅗㅣ',
  'ㅝ': 'ㅜㅓ', 'ㅞ': 'ㅜㅔ', 'ㅟ': 'ㅜㅣ', 'ㅢ': 'ㅡㅣ',
};

/** 복합 종성 → 단일 자모 분해 테이블 */
const COMPLEX_JONGSEONG: Record<string, string> = {
  'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ',
  'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ',
};

const REVERSE_JUNGSEONG: Record<string, string> = Object.fromEntries(
  Object.entries(COMPLEX_JUNGSEONG).map(([k, v]) => [v, k]),
);
const REVERSE_JONGSEONG: Record<string, string> = Object.fromEntries(
  Object.entries(COMPLEX_JONGSEONG).map(([k, v]) => [v, k]),
);

export interface DecomposedSyllable {
  choseong: string;
  jungseong: string;
  jongseong: string | null;
}

/** 한글 음절(가~힣)인지 확인 */
export function isHangulSyllable(char: string): boolean {
  if (!char || char.length !== 1) return false;
  const code = char.charCodeAt(0);
  return code >= HANGUL_BASE && code < HANGUL_BASE + CHOSEONG_COUNT * JUNGSEONG_COUNT * JONGSEONG_COUNT;
}

/** 음절을 초성/중성/종성으로 분해 */
export function decompose(char: string): DecomposedSyllable {
  if (!isHangulSyllable(char)) {
    throw new Error(`decompose: '${char}' is not a Hangul syllable`);
  }
  const offset = char.charCodeAt(0) - HANGUL_BASE;
  const choseongIndex = Math.floor(offset / (JUNGSEONG_COUNT * JONGSEONG_COUNT));
  const jungseongIndex = Math.floor((offset % (JUNGSEONG_COUNT * JONGSEONG_COUNT)) / JONGSEONG_COUNT);
  const jongseongIndex = offset % JONGSEONG_COUNT;
  return {
    choseong: CHOSEONG_LIST[choseongIndex],
    jungseong: JUNGSEONG_LIST[jungseongIndex],
    jongseong: jongseongIndex === 0 ? null : JONGSEONG_LIST[jongseongIndex],
  };
}

/** 초성/중성(/종성)을 조합해 음절 생성 */
export function compose(choseong: string, jungseong: string, jongseong?: string | null): string {
  const choIndex = CHOSEONG_LIST.indexOf(choseong as (typeof CHOSEONG_LIST)[number]);
  const jungIndex = JUNGSEONG_LIST.indexOf(jungseong as (typeof JUNGSEONG_LIST)[number]);
  const jongIndex = jongseong ? JONGSEONG_LIST.indexOf(jongseong as (typeof JONGSEONG_LIST)[number]) : 0;
  if (choIndex < 0 || jungIndex < 0 || jongIndex < 0) {
    throw new Error(`compose: invalid jamo combination (${choseong}, ${jungseong}, ${jongseong ?? ''})`);
  }
  return String.fromCharCode(HANGUL_BASE + (choIndex * JUNGSEONG_COUNT + jungIndex) * JONGSEONG_COUNT + jongIndex);
}

/** 문자가 받침(종성)으로 끝나는지 확인 */
export function hasBatchim(char: string): boolean {
  if (!char) return false;
  const last = char[char.length - 1];
  if (!isHangulSyllable(last)) return false;
  return (last.charCodeAt(0) - HANGUL_BASE) % JONGSEONG_COUNT !== 0;
}

/**
 * 문자열을 자모 단위로 분해
 * @example disassemble('값') // 'ㄱㅏㅂㅅ'
 * @example disassemble('한글') // 'ㅎㅏㄴㄱㅡㄹ'
 */
export function disassemble(text: string): string {
  let result = '';
  for (const char of text) {
    if (!isHangulSyllable(char)) {
      result += char;
      continue;
    }
    const { choseong, jungseong, jongseong } = decompose(char);
    result += choseong;
    result += COMPLEX_JUNGSEONG[jungseong] ?? jungseong;
    if (jongseong) {
      result += COMPLEX_JONGSEONG[jongseong] ?? jongseong;
    }
  }
  return result;
}

/**
 * 자모 나열을 음절로 조합 (disassemble의 역함수)
 * @example assemble('ㄱㅏㅂㅅ') // '값'
 * @example assemble('ㄱㅏㅂㅅㅏ') // '갑사'
 */
export function assemble(jamo: string): string {
  const chars = [...jamo];
  let result = '';
  let i = 0;

  while (i < chars.length) {
    const cho = chars[i];
    if (!CHO_SET.has(cho)) {
      result += cho;
      i += 1;
      continue;
    }

    // 중성 찾기 (복합 중성 우선)
    let jung = '';
    let jungLen = 0;
    const v1 = chars[i + 1] ?? '';
    const v2 = chars[i + 2] ?? '';
    if (v1 && v2 && REVERSE_JUNGSEONG[v1 + v2]) {
      jung = REVERSE_JUNGSEONG[v1 + v2];
      jungLen = 2;
    } else if (v1 && JUNG_SET.has(v1)) {
      jung = v1;
      jungLen = 1;
    }

    if (!jung) {
      result += cho;
      i += 1;
      continue;
    }

    // 종성 찾기 — 뒤에 모음이 오면 다음 음절의 초성이므로 종성으로 소비하지 않음
    let jong: string | undefined;
    let jongLen = 0;
    const c1 = chars[i + 1 + jungLen] ?? '';
    const c2 = chars[i + 2 + jungLen] ?? '';
    const afterCompound = chars[i + 3 + jungLen] ?? '';
    if (c1 && c2 && REVERSE_JONGSEONG[c1 + c2] && !JUNG_SET.has(afterCompound)) {
      jong = REVERSE_JONGSEONG[c1 + c2];
      jongLen = 2;
    } else if (c1 && JONG_SET.has(c1) && !JUNG_SET.has(c2)) {
      jong = c1;
      jongLen = 1;
    }

    result += compose(cho, jung, jong);
    i += 1 + jungLen + jongLen;
  }

  return result;
}
