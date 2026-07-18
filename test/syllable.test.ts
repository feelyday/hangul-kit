import { describe, it, expect } from 'vitest';
import { decompose, compose, hasBatchim, disassemble, assemble, isHangulSyllable } from '../src/index.js';

describe('decompose / compose', () => {
  it('음절을 초성·중성·종성으로 분해한다', () => {
    expect(decompose('한')).toEqual({ choseong: 'ㅎ', jungseong: 'ㅏ', jongseong: 'ㄴ' });
    expect(decompose('가')).toEqual({ choseong: 'ㄱ', jungseong: 'ㅏ', jongseong: null });
  });

  it('자모를 음절로 조합한다', () => {
    expect(compose('ㅎ', 'ㅏ', 'ㄴ')).toBe('한');
    expect(compose('ㄱ', 'ㅏ')).toBe('가');
  });

  it('한글 음절이 아니면 에러/거짓을 반환한다', () => {
    expect(isHangulSyllable('한')).toBe(true);
    expect(isHangulSyllable('a')).toBe(false);
    expect(() => decompose('a')).toThrow();
  });

  it('받침 여부를 판단한다', () => {
    expect(hasBatchim('한')).toBe(true);
    expect(hasBatchim('하')).toBe(false);
    expect(hasBatchim('안녕')).toBe(true);
  });
});

describe('disassemble / assemble', () => {
  it('자모로 분해한다', () => {
    expect(disassemble('한글')).toBe('ㅎㅏㄴㄱㅡㄹ');
    expect(disassemble('값')).toBe('ㄱㅏㅂㅅ');
    expect(disassemble('화')).toBe('ㅎㅗㅏ');
    expect(disassemble('닭')).toBe('ㄷㅏㄹㄱ');
  });

  it('자모를 음절로 조합한다', () => {
    expect(assemble('ㅎㅏㄴㄱㅡㄹ')).toBe('한글');
    expect(assemble('ㄱㅏㅂㅅ')).toBe('값');
    expect(assemble('ㄱㅏㅂㅅㅏ')).toBe('갑사');
    expect(assemble('ㅎㅗㅏㄱ')).toBe('확');
    expect(assemble('ㄱㅏㄱㅏ')).toBe('가가');
  });

  it('한글이 아닌 문자는 그대로 유지한다', () => {
    expect(disassemble('a한b')).toBe('aㅎㅏㄴb');
    expect(assemble('aㅎㅏb')).toBe('a하b');
  });

  it('왕복 변환이 성립한다', () => {
    const samples = ['한글', '값', '확인', '안녕하세요', '닭', '흙', '삶', '없다', '옳소', '꽃잎'];
    for (const s of samples) {
      expect(assemble(disassemble(s))).toBe(s);
    }
  });
});
