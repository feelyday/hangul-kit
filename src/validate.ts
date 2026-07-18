/**
 * 한국 각종 번호 유효성 검증
 * Validators for Korean identification numbers
 */

/**
 * 주민등록번호 유효성 검증 (체크섬 포함)
 * @example isValidRRN('900101-1******') // 체크섬이 맞으면 true
 */
export function isValidRRN(input: string): boolean {
  const digits = input.replace(/-/g, '');
  if (!/^\d{13}$/.test(digits)) return false;

  const month = Number(digits.slice(2, 4));
  const day = Number(digits.slice(4, 6));
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const weights = [2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5];
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(digits[i]) * weights[i];
  }
  const check = (11 - (sum % 11)) % 10;
  return check === Number(digits[12]);
}

/**
 * 사업자등록번호 유효성 검증 (체크섬 포함)
 * @example isValidBusinessNumber('123-45-67890')
 */
export function isValidBusinessNumber(input: string): boolean {
  const digits = input.replace(/-/g, '');
  if (!/^\d{10}$/.test(digits)) return false;

  const weights = [1, 3, 7, 1, 3, 7, 1, 3];
  let sum = 0;
  for (let i = 0; i < 8; i++) {
    sum += Number(digits[i]) * weights[i];
  }
  sum += Math.floor((Number(digits[8]) * 5) / 10);
  const check = (10 - (sum % 10)) % 10;
  return check === Number(digits[9]);
}

/**
 * 한국 전화번호 형식 검증 (휴대폰 + 일반전화)
 * @example isValidPhoneNumber('010-1234-5678') // true
 * @example isValidPhoneNumber('02-123-4567')   // true
 */
export function isValidPhoneNumber(input: string): boolean {
  return /^0(?:1[016789]|2|[3-6]\d)-?\d{3,4}-?\d{4}$/.test(input);
}
