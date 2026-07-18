/**
 * 한국어 조사(은/는, 이/가, 을/를...) 자동 선택
 * Automatic Korean particle (josa) picker
 */

import { isHangulSyllable } from './syllable.js';

type JosaPair = readonly [string, string];

/** 지원하는 조사 쌍: [받침 있음, 받침 없음] */
const JOSA_PAIRS: Record<string, JosaPair> = {
  '은/는': ['은', '는'],
  '이/가': ['이', '가'],
  '을/를': ['을', '를'],
  '과/와': ['과', '와'],
  '으로/로': ['으로', '로'],
  '이나/나': ['이나', '나'],
  '이랑/랑': ['이랑', '랑'],
  '아/야': ['아', '야'],
  '이여/여': ['이여', '여'],
  '이에요/예요': ['이에요', '예요'],
  '이었/였': ['이었', '였'],
  '이고/고': ['이고', '고'],
  '이든/든': ['이든', '든'],
  '이야말로/야말로': ['이야말로', '야말로'],
  '이나마/나마': ['이나마', '나마'],
  '이야/야': ['이야', '야'],
};

/** 숫자 발음 기준 받침 유무 (0영 1일 2이 3삼 4사 5오 6육 7칠 8팔 9구) */
const DIGIT_HAS_BATCHIM = [true, true, false, true, false, false, true, true, true, false];

/** 숫자 발음의 종성이 ㄹ인지 (일, 칠, 팔) — 으로/로 판단에 사용 */
const DIGIT_ENDS_WITH_RIEUL = [false, true, false, false, false, false, false, true, true, false];

function lastCharInfo(word: string): { hasBatchim: boolean; endsWithRieul: boolean } {
  const last = word[word.length - 1];

  if (last >= '0' && last <= '9') {
    const d = last.charCodeAt(0) - 48;
    return { hasBatchim: DIGIT_HAS_BATCHIM[d], endsWithRieul: DIGIT_ENDS_WITH_RIEUL[d] };
  }

  if (isHangulSyllable(last)) {
    const jongIndex = (last.charCodeAt(0) - 0xac00) % 28;
    return {
      hasBatchim: jongIndex !== 0,
      endsWithRieul: jongIndex === 8, // 'ㄹ'
    };
  }

  // 한글/숫자 이외 문자는 받침 없는 것으로 처리
  return { hasBatchim: false, endsWithRieul: false };
}

/**
 * 단어에 맞는 조사를 골라 반환
 * @example pickJosa('사과', '은/는') // '는'
 * @example pickJosa('책', '은/는')   // '은'
 * @example pickJosa('서울', '으로/로') // '로'
 */
export function pickJosa(word: string, pair: keyof typeof JOSA_PAIRS | string): string {
  const particles = JOSA_PAIRS[pair];
  if (!particles) {
    throw new Error(
      `pickJosa: unsupported particle pair '${pair}'. Supported: ${Object.keys(JOSA_PAIRS).join(', ')}`,
    );
  }
  if (!word) return particles[1];

  const { hasBatchim: bat, endsWithRieul } = lastCharInfo(word);

  // '으로/로' 특수 규칙: 받침이 없거나 받침이 ㄹ이면 '로'
  if (pair === '으로/로') {
    return !bat || endsWithRieul ? '로' : '으로';
  }
  return bat ? particles[0] : particles[1];
}

/**
 * 단어 뒤에 올바른 조사를 붙여 반환
 * @example josa('사과', '을/를')  // '사과를'
 * @example josa('부산', '으로/로') // '부산으로'
 * @example josa('3', '이/가')     // '3이' (숫자는 발음 기준)
 */
export function josa(word: string | number, pair: keyof typeof JOSA_PAIRS | string): string {
  const text = String(word);
  return text + pickJosa(text, pair);
}

/** 지원하는 조사 쌍 목록 */
export function supportedJosaPairs(): string[] {
  return Object.keys(JOSA_PAIRS);
}
