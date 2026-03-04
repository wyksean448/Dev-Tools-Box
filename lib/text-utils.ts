export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function base64ToBytes(base64: string): Uint8Array {
  const normalized = normalizeBase64(base64);
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function utf8ToBase64(input: string): string {
  return bytesToBase64(new TextEncoder().encode(input));
}

export function base64ToUtf8(input: string): string {
  const bytes = base64ToBytes(input);
  return new TextDecoder().decode(bytes);
}

export function normalizeBase64(input: string): string {
  let value = input.trim().replace(/[\r\n\s]/g, "").replace(/-/g, "+").replace(/_/g, "/");
  const padding = value.length % 4;
  if (padding !== 0) {
    value += "=".repeat(4 - padding);
  }
  return value;
}

export function hexFromBytes(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("");
}

export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function unescapeHtml(input: string): string {
  return input
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&amp;", "&");
}

export function parseQueryString(query: string): Record<string, unknown> {
  const clean = query.trim().replace(/^\?/, "");
  const params = new URLSearchParams(clean);
  const out: Record<string, unknown> = {};

  params.forEach((value, key) => {
    const previous = out[key];
    if (previous === undefined) {
      out[key] = value;
      return;
    }
    if (Array.isArray(previous)) {
      previous.push(value);
      return;
    }
    out[key] = [previous, value];
  });

  return out;
}

export function buildQueryString(value: unknown): string {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("JSON 必须是对象类型");
  }
  const params = new URLSearchParams();
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (raw === null || raw === undefined) {
      continue;
    }
    if (Array.isArray(raw)) {
      for (const item of raw) {
        params.append(key, String(item));
      }
      continue;
    }
    params.append(key, String(raw));
  }
  return params.toString();
}

export function tokenizeWords(input: string): string[] {
  const normalized = input
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_\-.]+/g, " ")
    .replace(/[^\p{L}\p{N}\s]+/gu, " ");
  return normalized
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.toLowerCase());
}

export function toCamelCase(input: string): string {
  const words = tokenizeWords(input);
  if (words.length === 0) {
    return "";
  }
  return words[0] + words.slice(1).map(capitalize).join("");
}

export function toPascalCase(input: string): string {
  return tokenizeWords(input).map(capitalize).join("");
}

export function toSnakeCase(input: string): string {
  return tokenizeWords(input).join("_");
}

export function toKebabCase(input: string): string {
  return tokenizeWords(input).join("-");
}

function capitalize(input: string): string {
  if (!input) {
    return "";
  }
  return input.charAt(0).toUpperCase() + input.slice(1);
}

export function parseBigIntByBase(raw: string, base: number): bigint {
  if (!Number.isInteger(base) || base < 2 || base > 36) {
    throw new Error("进制范围必须在 2 到 36");
  }
  const value = raw.trim();
  if (!value) {
    throw new Error("请输入数字");
  }

  const negative = value.startsWith("-");
  const digits = negative ? value.slice(1) : value;
  if (!digits) {
    throw new Error("数字格式错误");
  }

  const chars = digits.toLowerCase();
  const baseBig = BigInt(base);
  let result = 0n;
  for (const ch of chars) {
    const digit = parseInt(ch, 36);
    if (Number.isNaN(digit) || digit >= base) {
      throw new Error(`字符 "${ch}" 不属于 ${base} 进制`);
    }
    result = result * baseBig + BigInt(digit);
  }
  return negative ? -result : result;
}
