/**
 * 한국어 텍스트 개인정보(PII) 탐지 및 마스킹
 * 프롬프트를 LLM API로 별내기 전 전처리 용도로 설계
 *
 * Korean PII detection & masking — designed for preprocessing
 * prompts before sending them to LLM APIs
 */

export type PIIType = 'rrn' | 'phone' | 'email' | 'card' | 'driverLicense' | 'account';

export interface PIIMatch {
  type: PIIType;
  value: string;
  start: number;
  end: number;
}

export interface MaskPIIOptions {
  /** 마스킹할 PII 유형 (기본: rrn, phone, email, card, driverLicense) */
  types?: PIIType[];
  /** 마스킹 문자 (기본: '*') */
  maskChar?: string;
  /** 마지막 N글자는 남겨두기 (기본: 0 = 전부 마스킹) */
  keepLast?: number;
}

const DEFAULT_TYPES: PIIType[] = ['rrn', 'phone', 'email', 'card', 'driverLicense'];

/** 겹침 판정 우선순위 (먼저 선언된 유형이 우선) */
const PATTERN_PRIORITY: PIIType[] = ['rrn', 'driverLicense', 'card', 'phone', 'email', 'account'];

const PATTERNS: Record<PIIType, RegExp> = {
  // 주민등록번호 / 외국인등록번호
  rrn: /\b\d{6}-?[1-4]\d{6}\b/g,
  // 운전면허번호
  driverLicense: /\b\d{2}-\d{2}-\d{6}-\d{2}\b/g,
  // 신용카드 번호
  card: /\b\d{4}[- ]\d{4}[- ]\d{4}[- ]\d{4}\b/g,
  // 휴대폰(010~019) + 일반전화(02, 031~064)
  phone: /\b0(?:1[016789]|2|[3-6]\d)-?\d{3,4}-?\d{4}\b/g,
  email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
  // 계좌번호 (오탐 가능성이 있어 기본 비활성)
  account: /\b\d{3,6}-\d{2,6}-\d{2,7}\b/g,
};

function collectMatches(text: string, types: PIIType[]): PIIMatch[] {
  const matches: PIIMatch[] = [];
  for (const type of PATTERN_PRIORITY) {
    if (!types.includes(type)) continue;
    const pattern = new RegExp(PATTERNS[type].source, PATTERNS[type].flags);
    let m: RegExpExecArray | null;
    while ((m = pattern.exec(text)) !== null) {
      matches.push({ type, value: m[0], start: m.index, end: m.index + m[0].length });
    }
  }
  // 우선순위순으로 정렬 후 겹치는 구간 제거
  const accepted: PIIMatch[] = [];
  const sorted = matches.sort(
    (a, b) => PATTERN_PRIORITY.indexOf(a.type) - PATTERN_PRIORITY.indexOf(b.type) || a.start - b.start,
  );
  for (const match of sorted) {
    const overlaps = accepted.some((a) => match.start < a.end && a.start < match.end);
    if (!overlaps) accepted.push(match);
  }
  return accepted.sort((a, b) => a.start - b.start);
}

/**
 * 텍스트에서 개인정보 패턴 탐지
 * @example detectPII('연락처 010-1234-5678')
 * // [{ type: 'phone', value: '010-1234-5678', start: 4, end: 17 }]
 */
export function detectPII(text: string, types: PIIType[] = [...PATTERN_PRIORITY]): PIIMatch[] {
  return collectMatches(text, types);
}

/**
 * 텍스트 내 개인정보를 마스킹 (구분자 -, 공백은 유지)
 * @example maskPII('연락처 010-1234-5678')
 * // '연락처 ***-****-****'
 * @example maskPII('카드 1234-5678-9012-3456', { keepLast: 4 })
 * // '카드 ****-****-****-3456'
 */
export function maskPII(text: string, options: MaskPIIOptions = {}): string {
  const { types = DEFAULT_TYPES, maskChar = '*', keepLast = 0 } = options;
  const matches = collectMatches(text, types);

  let result = text;
  for (let i = matches.length - 1; i >= 0; i--) {
    const { start, end, value } = matches[i];
    const alnumCount = (value.match(/[A-Za-z0-9]/g) ?? []).length;
    const keep = Math.max(0, Math.min(keepLast, alnumCount));
    let seen = 0;
    const masked = [...value]
      .map((ch) => {
        if (!/[A-Za-z0-9]/.test(ch)) return ch; // 구분자 유지
        seen += 1;
        return seen > alnumCount - keep ? ch : maskChar;
      })
      .join('');
    result = result.slice(0, start) + masked + result.slice(end);
  }
  return result;
}

/**
 * 한국어 이름 마스킹
 * @example maskName('김철수') // '김*수'
 * @example maskName('홍길')   // '홍*'
 * @example maskName('남궁민수') // '남**수'
 */
export function maskName(name: string, maskChar = '*'): string {
  const chars = [...name.trim()];
  if (chars.length <= 1) return name;
  if (chars.length === 2) return chars[0] + maskChar;
  return chars[0] + maskChar.repeat(chars.length - 2) + chars[chars.length - 1];
}
