import { NextRequest, NextResponse } from "next/server";

const ALLOWED_METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]);
const MAX_BODY_LENGTH = 300_000;

interface ProxyRequestBody {
  method?: string;
  url?: string;
  headers?: Record<string, string>;
  body?: string | null;
  timeoutMs?: number;
}

export async function POST(req: NextRequest) {
  try {
    const payload = (await req.json()) as ProxyRequestBody;
    const method = (payload.method || "GET").toUpperCase();
    if (!ALLOWED_METHODS.has(method)) {
      return NextResponse.json({ error: `不支持的方法: ${method}` }, { status: 400 });
    }

    if (!payload.url || typeof payload.url !== "string") {
      return NextResponse.json({ error: "URL 不能为空" }, { status: 400 });
    }

    let target: URL;
    try {
      target = new URL(payload.url);
    } catch {
      return NextResponse.json({ error: "URL 格式无效" }, { status: 400 });
    }

    if (!(target.protocol === "http:" || target.protocol === "https:")) {
      return NextResponse.json({ error: "只允许 http/https 协议" }, { status: 400 });
    }

    if (isPrivateHost(target.hostname)) {
      return NextResponse.json({ error: "不允许访问内网/本机地址" }, { status: 403 });
    }

    const timeoutMs = clampTimeout(payload.timeoutMs);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const headers = new Headers();
      if (payload.headers && typeof payload.headers === "object") {
        for (const [key, value] of Object.entries(payload.headers)) {
          if (typeof value === "string" && key.trim()) {
            headers.set(key, value);
          }
        }
      }

      const response = await fetch(target.toString(), {
        method,
        headers,
        body: typeof payload.body === "string" ? payload.body : undefined,
        signal: controller.signal
      });

      const text = await response.text();
      const limitedBody =
        text.length > MAX_BODY_LENGTH ? `${text.slice(0, MAX_BODY_LENGTH)}\n\n...<truncated by proxy>` : text;

      return NextResponse.json({
        ok: response.ok,
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        body: limitedBody
      });
    } finally {
      clearTimeout(timer);
    }
  } catch (err) {
    const message =
      err instanceof Error && err.name === "AbortError"
        ? "请求超时（代理）"
        : err instanceof Error
          ? err.message
          : "代理请求失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

function clampTimeout(value: number | undefined): number {
  if (!Number.isFinite(value)) {
    return 15000;
  }
  return Math.max(1000, Math.min(60000, Math.trunc(value as number)));
}

function isPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) {
    return true;
  }
  if (host === "::1") {
    return true;
  }
  if (host.startsWith("127.")) {
    return true;
  }
  if (isPrivateIpv4(host)) {
    return true;
  }
  if (host.startsWith("fc") || host.startsWith("fd")) {
    return true;
  }
  return false;
}

function isPrivateIpv4(host: string): boolean {
  const match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!match) {
    return false;
  }
  const nums = match.slice(1).map(Number);
  if (nums.some((n) => n < 0 || n > 255)) {
    return false;
  }
  const [a, b] = nums;
  if (a === 10) {
    return true;
  }
  if (a === 172 && b >= 16 && b <= 31) {
    return true;
  }
  if (a === 192 && b === 168) {
    return true;
  }
  if (a === 169 && b === 254) {
    return true;
  }
  return false;
}
