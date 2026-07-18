import { describe, it, expect } from 'vitest';
import { isValidRRN, isValidBusinessNumber, isValidPhoneNumber } from '../src/index.js';

describe('isValidRRN', () => {
  it('체크섬이 맞는 번호만 통과한다', () => {
    const base = '900101-123456';
    const valid = [...Array(10).keys()].map((d) => base + d).find((c) => isValidRRN(c));
    expect(valid).toBeDefined();
    const validLastDigit = Number(valid!.slice(-1));
    const invalid = [...Array(10).keys()].filter((d) => d !== validLastDigit).map((d) => base + d);
    for (const c of invalid) {
      expect(isValidRRN(c)).toBe(false);
    }
  });

  it('형식이 틀리면 false', () => {
    expect(isValidRRN('900101-123456')).toBe(false);
    expect(isValidRRN('901301-1234567')).toBe(false); // 13월
    expect(isValidRRN('abcdefghijklm')).toBe(false);
  });
});

describe('isValidBusinessNumber', () => {
  it('체크섬이 맞는 번호만 통과한다', () => {
    const base = '123-45-6789';
    const valid = [...Array(10).keys()].map((d) => base + d).find((c) => isValidBusinessNumber(c));
    expect(valid).toBeDefined();
    const validLastDigit = Number(valid!.slice(-1));
    const invalid = [...Array(10).keys()].filter((d) => d !== validLastDigit).map((d) => base + d);
    for (const c of invalid) {
      expect(isValidBusinessNumber(c)).toBe(false);
    }
  });

  it('형식이 틀리면 false', () => {
    expect(isValidBusinessNumber('123-45-678')).toBe(false);
    expect(isValidBusinessNumber('12345678901')).toBe(false);
  });
});

describe('isValidPhoneNumber', () => {
  it('올바른 형식을 통과한다', () => {
    expect(isValidPhoneNumber('010-1234-5678')).toBe(true);
    expect(isValidPhoneNumber('01012345678')).toBe(true);
    expect(isValidPhoneNumber('02-123-4567')).toBe(true);
    expect(isValidPhoneNumber('031-1234-5678')).toBe(true);
  });

  it('틀린 형식을 거부한다', () => {
    expect(isValidPhoneNumber('1234')).toBe(false);
    expect(isValidPhoneNumber('010-1234')).toBe(false);
    expect(isValidPhoneNumber('hello')).toBe(false);
  });
});
