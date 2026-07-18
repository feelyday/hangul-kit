import { describe, it, expect } from 'vitest';
import { josa, pickJosa, supportedJosaPairs } from '../src/index.js';

describe('josa', () => {
  it('받침 유무에 따라 조사를 선택한다', () => {
    expect(josa('사과', '을/를')).toBe('사과를');
    expect(josa('책', '을/를')).toBe('책을');
    expect(josa('하늘', '은/는')).toBe('하늘은');
    expect(josa('바다', '은/는')).toBe('바다는');
    expect(josa('밥', '이/가')).toBe('밥이');
    expect(josa('물', '이/가')).toBe('물이');
    expect(josa('친구', '과/와')).toBe('친구와');
    expect(josa('사람', '과/와')).toBe('사람과');
  });

  it('으로/로는 ㄹ 받침 특수 규칙을 적용한다', () => {
    expect(josa('부산', '으로/로')).toBe('부산으로');
    expect(josa('서울', '으로/로')).toBe('서울로');
    expect(josa('학교', '으로/로')).toBe('학교로');
  });

  it('숫자는 발음 기준으로 판단한다', () => {
    expect(josa('3', '이/가')).toBe('3이');
    expect(josa('2', '이/가')).toBe('2가');
    expect(josa('1', '으로/로')).toBe('1로');
    expect(josa('6', '으로/로')).toBe('6으로');
    expect(josa('8', '이/가')).toBe('8이');
  });

  it('pickJosa는 조사만 반환한다', () => {
    expect(pickJosa('하늘', '은/는')).toBe('은');
    expect(pickJosa('바다', '은/는')).toBe('는');
  });

  it('지원 조사 목록을 반환한다', () => {
    expect(supportedJosaPairs()).toContain('은/는');
    expect(supportedJosaPairs()).toContain('으로/로');
  });

  it('지원하지 않는 조사 쌍이면 에러를 던진다', () => {
    expect(() => pickJosa('사과', '부터/부터')).toThrow();
  });
});
