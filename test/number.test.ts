import { describe, it, expect } from 'vitest';
import { numberToKorean, formatWon } from '../src/index.js';

describe('numberToKorean', () => {
  it('기본 변환', () => {
    expect(numberToKorean(0)).toBe('영');
    expect(numberToKorean(5)).toBe('오');
    expect(numberToKorean(10)).toBe('십');
    expect(numberToKorean(15)).toBe('십오');
    expect(numberToKorean(100)).toBe('백');
    expect(numberToKorean(1004)).toBe('천사');
  });

  it('만/억 단위 변환', () => {
    expect(numberToKorean(10000)).toBe('일만');
    expect(numberToKorean(100000000)).toBe('일억');
    expect(numberToKorean(123456789)).toBe('일억이천삼백사십오만육천칠백팔십구');
  });

  it('음수 변환', () => {
    expect(numberToKorean(-5000)).toBe('마이너스 오천');
  });

  it('안전하지 않은 정수는 에러를 던진다', () => {
    expect(() => numberToKorean(1.5)).toThrow(RangeError);
    expect(() => numberToKorean(Number.MAX_SAFE_INTEGER + 1)).toThrow(RangeError);
  });
});

describe('formatWon', () => {
  it('금액을 한글로 변환한다', () => {
    expect(formatWon(50000)).toBe('오만원');
    expect(formatWon(1234567)).toBe('백이십삼만사천오백육십칠원');
  });
});
