/**
 * Padroniza números de telefone brasileiros para apenas dígitos (DDD + número).
 * Remove o DDI "55" caso o usuário cole um número no formato +55 (22) 99999-9999.
 */
export function normalizePhone(value: string): string {
  let digits = value.replace(/\D/g, "");

  if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) {
    digits = digits.slice(2);
  }

  return digits.slice(0, 11);
}

/**
 * Formata um número brasileiro progressivamente para exibição/input:
 * - 10 dígitos: (22) 3841-1234
 * - 11 dígitos: (22) 99999-9999
 */
export function formatPhone(value: string): string {
  const digits = normalizePhone(value);

  if (!digits) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }

  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

/**
 * Valida se o telefone tem DDD válido + 8 dígitos (fixo) ou 9 dígitos iniciando com 9 (celular).
 */
export function isValidPhone(value: string): boolean {
  const digits = normalizePhone(value);

  if (digits.length === 10) {
    return /^[1-9]{2}\d{8}$/.test(digits);
  }

  if (digits.length === 11) {
    return /^[1-9]{2}9\d{8}$/.test(digits);
  }

  return false;
}
