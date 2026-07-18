import { describe, it, expect } from 'vitest';
import { detectPII, maskPII, maskName } from '../src/index.js';

describe('detectPII', () => {
  it('전화번호를 탐지한다', () => {
    const matches = detectPII('연락처 010-1234-5678 입니다');
    expect(matches).toHaveLength(1);
    expect(matches[0].type).toBe('phone');
    expect(matches[0].value).toBe('010-1234-5678');
  });

  it('주민등록번호를 탐지한다', () => {
    const matches = detectPII('번호는 900101-1234567입니다');
    expect(matches.some((m) => m.type === 'rrn')).toBe(true);
  });

  it('이메일과 카드번호를 탐지한다', () => {
    const matches = detectPII('메일 a@b.com, 카드 1234-5678-9012-3456');
    const types = matches.map((m) => m.type);
    expect(types).toContain('email');
    expect(types).toContain('card');
  });

  it('개인정보가 없으면 빈 배열을 반환한다', () => {
    expect(detectPII('안녕하세요 반갑습니다')).toHaveLength(0);
  });
});

describe('maskPII', () => {
  it('전화번호를 마스킹한다 (구분자 유지)', () => {
    expect(maskPII('연락처 010-1234-5678')).toBe('연락처 ***-****-****');
  });

  it('keepLast 옵션으로 끝자리를 남긴다', () => {
    expect(maskPII('010-1234-5678', { keepLast: 4 })).toBe('***-****-5678');
  });

  it('여러 유형을 한 번에 마스킹한다', () => {
    const out = maskPII('이름 홍길동, 폰 01012345678, 메일 hong@test.com');
    expect(out).not.toContain('01012345678');
    expect(out).not.toContain('hong@test.com');
  });

  it('types 옵션으로 유형을 제한한다', () => {
    const out = maskPII('폰 010-1234-5678, 메일 hong@test.com', { types: ['email'] });
    expect(out).toContain('010-1234-5678');
    expect(out).not.toContain('hong@test.com');
  });

  it('개인정보가 없으면 원문을 그대로 반환한다', () => {
    expect(maskPII('일반 문장입니다')).toBe('일반 문장입니다');
  });
});

describe('maskName', () => {
  it('한국어 이름을 마스킹한다', () => {
    expect(maskName('김철수')).toBe('김*수');
    expect(maskName('홍길')).toBe('홍*');
    expect(maskName('남궁민수')).toBe('남**수');
  });
});
