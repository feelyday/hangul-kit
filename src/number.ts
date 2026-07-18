/**
 * 숫자 → 한글 수사 변환
 * Number to Korean words
 */

const DIGITS = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
const SMALL_UNITS = ['', '십', '백', '천'];
const BIG_UNITS = ['', '만', '억', '조', '경', '해'];

/** 1~9999 범위를 한글로 (예: 1234 → 천이백삼십사) */
function fourDigitsToKorean(n: number): string {
  const str = String(n);
  let result = '';
  for (let i = 0; i < str.length; i++) {
    const digit = Number(str[i]);
    if (digit === 0) continue;
    const unit = SMALL_UNITS[str.length - 1 - i];
    // 십/백/천 앞의 '일'은 관습적으로 생략 (일백 → 백)
    if (digit === 1 && unit !== '') {
      result += unit;
    } else {
      result += DIGITS[digit] + unit;
    }
  }
  return result;
}

/**
 * 정수를 한글 수사로 변환
 * @example numberToKorean(0)         // '영'
 * @example numberToKorean(1004)      // '천사'
 * @example numberToKorean(123456789) // '일억이천삼백사십오만육천칠백팔십구'
 */
export function numberToKorean(num: number): string {
  if (!Number.isSafeInteger(num)) {
    throw new RangeError('numberToKorean: value must be a safe integer');
  }
  if (num === 0) return '영';

  let prefix = '';
  let n = num;
  if (n < 0) {
    prefix = '마이너스 ';
    n = -n;
  }

  const groups: number[] = [];
  while (n > 0) {
    groups.push(n % 10000);
    n = Math.floor(n / 10000);
  }
  if (groups.length > BIG_UNITS.length) {
    throw new RangeError(`numberToKorean: numbers up to ${BIG_UNITS.length - 1} * 10^4 scale are supported`);
  }

  let result = '';
  for (let i = groups.length - 1; i >= 0; i--) {
    const group = groups[i];
    if (group === 0) continue;
    if (group === 1 && i > 0) {
      result += '일' + BIG_UNITS[i]; // 일만/일억은 '일'을 명시
    } else {
      result += fourDigitsToKorean(group) + BIG_UNITS[i];
    }
  }
  return prefix + result;
}

/**
 * 금액을 한글로 변환 (원 단위)
 * @example formatWon(50000) // '오만원'
 * @example formatWon(1234567) // '백이십삼만사천오백육십칠원'
 */
export function formatWon(amount: number): string {
  return numberToKorean(amount) + '원';
}
