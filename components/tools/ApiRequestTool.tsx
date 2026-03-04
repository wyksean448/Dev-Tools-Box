"use client";

import { useMemo, useState } from "react";

type CallMode = "browser" | "server";
type BodyType = "none" | "json" | "form" | "text";
type AuthType = "none" | "bearer" | "basic";
type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS";

interface ApiResponseState {
  ok: boolean;
  status: number;
  statusText: string;
  durationMs: number;
  headersText: string;
  bodyText: string;
  mode: CallMode;
  finalUrl: string;
}

interface ParsedRequestInput {
  method: HttpMethod;
  url: string;
  queryText: string;
  headersText: string;
  authType: AuthType;
  bearerToken: string;
  basicUser: string;
  basicPass: string;
  bodyType: BodyType;
  bodyText: string;
}

const METHODS: HttpMethod[] = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];
const METHODS_NO_BODY = new Set<HttpMethod>(["GET", "HEAD", "OPTIONS"]);

export function ApiRequestTool() {
  const [mode, setMode] = useState<CallMode>("browser");
  const [method, setMethod] = useState<HttpMethod>("GET");
  const [url, setUrl] = useState("https://httpbin.org/get");
  const [queryText, setQueryText] = useState("source=dev-tools");
  const [headersText, setHeadersText] = useState("Accept: application/json");
  const [authType, setAuthType] = useState<AuthType>("none");
  const [bearerToken, setBearerToken] = useState("");
  const [basicUser, setBasicUser] = useState("");
  const [basicPass, setBasicPass] = useState("");
  const [bodyType, setBodyType] = useState<BodyType>("none");
  const [bodyText, setBodyText] = useState("{\"hello\":\"world\"}");
  const [timeoutMs, setTimeoutMs] = useState(15000);

  const [curlImportText, setCurlImportText] = useState("");
  const [postmanImportText, setPostmanImportText] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<ApiResponseState | null>(null);

  const disableBody = METHODS_NO_BODY.has(method);

  const curlPreview = useMemo(() => {
    try {
      const req = buildRequestData({
        method,
        url,
        queryText,
        headersText,
        authType,
        bearerToken,
        basicUser,
        basicPass,
        bodyType: disableBody ? "none" : bodyType,
        bodyText
      });
      const parts: string[] = [`curl -X ${method} ${quoteForShell(req.finalUrl)}`];
      for (const [k, v] of req.headers.entries()) {
        parts.push(`-H ${quoteForShell(`${k}: ${v}`)}`);
      }
      if (typeof req.body === "string") {
        parts.push(`--data-raw ${quoteForShell(req.body)}`);
      }
      return parts.join(" \\\n  ");
    } catch {
      return "请求配置有误，无法生成 cURL。";
    }
  }, [authType, basicPass, basicUser, bearerToken, bodyText, bodyType, disableBody, headersText, method, queryText, url]);

  const applyImported = (input: ParsedRequestInput) => {
    setMethod(input.method);
    setUrl(input.url);
    setQueryText(input.queryText);
    setHeadersText(input.headersText);
    setAuthType(input.authType);
    setBearerToken(input.bearerToken);
    setBasicUser(input.basicUser);
    setBasicPass(input.basicPass);
    setBodyType(input.bodyType);
    setBodyText(input.bodyText);
  };

  const importCurl = () => {
    setError("");
    try {
      applyImported(parseCurlCommand(curlImportText));
    } catch (err) {
      setError(err instanceof Error ? err.message : "cURL 导入失败");
    }
  };

  const importPostman = () => {
    setError("");
    try {
      applyImported(parsePostmanCollection(postmanImportText));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Postman 导入失败");
    }
  };

  const send = async () => {
    setError("");
    setResponse(null);
    setLoading(true);
    try {
      const req = buildRequestData({
        method,
        url,
        queryText,
        headersText,
        authType,
        bearerToken,
        basicUser,
        basicPass,
        bodyType: disableBody ? "none" : bodyType,
        bodyText
      });

      const started = Date.now();
      const result =
        mode === "browser"
          ? await sendByBrowser({ method, finalUrl: req.finalUrl, headers: req.headers, body: req.body, timeoutMs })
          : await sendByServerProxy({
              method,
              finalUrl: req.finalUrl,
              headers: Object.fromEntries(req.headers.entries()),
              body: req.body,
              timeoutMs
            });

      setResponse({
        ...result,
        durationMs: Date.now() - started,
        mode,
        finalUrl: req.finalUrl
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "请求失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="work-grid">
        <div className="field">
          <label>cURL 导入</label>
          <textarea
            className="textarea mono"
            value={curlImportText}
            onChange={(e) => setCurlImportText(e.target.value)}
            placeholder={"curl -X POST https://httpbin.org/post -H 'Content-Type: application/json' -d '{\"a\":1}'"}
          />
          <div className="actions">
            <button type="button" className="btn" onClick={importCurl}>
              从 cURL 导入
            </button>
          </div>
        </div>
        <div className="field">
          <label>Postman Collection(JSON) 导入</label>
          <textarea
            className="textarea mono"
            value={postmanImportText}
            onChange={(e) => setPostmanImportText(e.target.value)}
            placeholder="粘贴 Postman Collection JSON（自动取第一个请求）"
          />
          <div className="actions">
            <button type="button" className="btn" onClick={importPostman}>
              从 Postman 导入
            </button>
          </div>
        </div>
      </div>

      <div className="inline-row">
        <div className="field">
          <label>调用方式</label>
          <select className="select" value={mode} onChange={(e) => setMode(e.target.value as CallMode)}>
            <option value="browser">浏览器直连（受 CORS 限制）</option>
            <option value="server">Vercel 代理请求（服务端转发）</option>
          </select>
        </div>
        <div className="field">
          <label>请求方法</label>
          <select className="select" value={method} onChange={(e) => setMethod(e.target.value as HttpMethod)}>
            {METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="inline-row">
        <div className="field">
          <label>URL</label>
          <input className="input mono" value={url} onChange={(e) => setUrl(e.target.value)} />
        </div>
        <div className="field">
          <label>超时（毫秒）</label>
          <input
            className="input mono"
            type="number"
            min={1000}
            max={60000}
            value={timeoutMs}
            onChange={(e) => setTimeoutMs(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="work-grid">
        <div className="field">
          <label>Query（每行 key=value）</label>
          <textarea className="textarea mono" value={queryText} onChange={(e) => setQueryText(e.target.value)} />
        </div>
        <div className="field">
          <label>Headers（每行 Key: Value）</label>
          <textarea className="textarea mono" value={headersText} onChange={(e) => setHeadersText(e.target.value)} />
        </div>
      </div>

      <div className="inline-row">
        <div className="field">
          <label>认证方式</label>
          <select className="select" value={authType} onChange={(e) => setAuthType(e.target.value as AuthType)}>
            <option value="none">无</option>
            <option value="bearer">Bearer Token</option>
            <option value="basic">Basic Auth</option>
          </select>
        </div>
        <div className="field">
          <label>Body 类型</label>
          <select
            className="select"
            value={disableBody ? "none" : bodyType}
            onChange={(e) => setBodyType(e.target.value as BodyType)}
            disabled={disableBody}
          >
            <option value="none">无</option>
            <option value="json">JSON</option>
            <option value="form">x-www-form-urlencoded</option>
            <option value="text">Raw Text</option>
          </select>
        </div>
      </div>

      {authType === "bearer" ? (
        <div className="field">
          <label>Bearer Token</label>
          <input className="input mono" value={bearerToken} onChange={(e) => setBearerToken(e.target.value)} />
        </div>
      ) : null}

      {authType === "basic" ? (
        <div className="inline-row">
          <div className="field">
            <label>用户名</label>
            <input className="input mono" value={basicUser} onChange={(e) => setBasicUser(e.target.value)} />
          </div>
          <div className="field">
            <label>密码</label>
            <input className="input mono" value={basicPass} onChange={(e) => setBasicPass(e.target.value)} />
          </div>
        </div>
      ) : null}

      {!disableBody && bodyType !== "none" ? (
        <div className="field">
          <label>请求体</label>
          <textarea className="textarea mono" value={bodyText} onChange={(e) => setBodyText(e.target.value)} />
        </div>
      ) : null}

      <div className="actions">
        <button type="button" className="btn primary" onClick={send} disabled={loading}>
          {loading ? "请求中..." : "发送请求"}
        </button>
      </div>

      <div className={`status ${error ? "error" : ""}`}>{error}</div>

      <div className="field">
        <label>cURL 预览</label>
        <div className="mono-block">{curlPreview}</div>
      </div>

      {response ? (
        <>
          <div className="meta-row">
            <span className="chip">状态: {response.status}</span>
            <span className="chip">{response.statusText || "-"}</span>
            <span className="chip">耗时: {response.durationMs}ms</span>
            <span className="chip">模式: {response.mode === "browser" ? "浏览器直连" : "Vercel 代理"}</span>
          </div>
          <div className="field">
            <label>最终 URL</label>
            <input className="input mono" value={response.finalUrl} readOnly />
          </div>
          <div className="work-grid">
            <div className="field">
              <label>响应 Headers</label>
              <textarea className="textarea mono" value={response.headersText} readOnly />
            </div>
            <div className="field">
              <label>响应 Body</label>
              <textarea className="textarea mono" value={response.bodyText} readOnly />
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

async function sendByBrowser(input: {
  method: HttpMethod;
  finalUrl: string;
  headers: Headers;
  body?: string;
  timeoutMs: number;
}): Promise<Omit<ApiResponseState, "durationMs" | "mode" | "finalUrl">> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), clampTimeout(input.timeoutMs));
  try {
    const res = await fetch(input.finalUrl, {
      method: input.method,
      headers: input.headers,
      body: input.body,
      signal: controller.signal
    });
    const bodyText = await res.text();
    return {
      ok: res.ok,
      status: res.status,
      statusText: res.statusText,
      headersText: headersToText(res.headers),
      bodyText
    };
  } finally {
    clearTimeout(timer);
  }
}

async function sendByServerProxy(input: {
  method: HttpMethod;
  finalUrl: string;
  headers: Record<string, string>;
  body?: string;
  timeoutMs: number;
}): Promise<Omit<ApiResponseState, "durationMs" | "mode" | "finalUrl">> {
  const res = await fetch("/api/request", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      method: input.method,
      url: input.finalUrl,
      headers: input.headers,
      body: input.body ?? null,
      timeoutMs: clampTimeout(input.timeoutMs)
    })
  });
  const data = (await res.json()) as {
    ok?: boolean;
    status?: number;
    statusText?: string;
    headers?: Record<string, string>;
    body?: string;
    error?: string;
  };
  if (!res.ok || data.error) {
    throw new Error(data.error || `代理请求失败（${res.status}）`);
  }
  return {
    ok: Boolean(data.ok),
    status: data.status ?? 0,
    statusText: data.statusText ?? "",
    headersText: objectToHeadersText(data.headers ?? {}),
    bodyText: data.body ?? ""
  };
}

function buildRequestData(input: ParsedRequestInput): { finalUrl: string; headers: Headers; body?: string } {
  const finalUrl = buildFinalUrl(input.url, input.queryText);
  const headers = parseHeaderLines(input.headersText);
  if (input.authType === "bearer" && input.bearerToken.trim()) {
    headers.set("Authorization", `Bearer ${input.bearerToken.trim()}`);
  }
  if (input.authType === "basic" && (input.basicUser || input.basicPass)) {
    headers.set("Authorization", `Basic ${btoa(`${input.basicUser}:${input.basicPass}`)}`);
  }
  const body = buildBody(input.bodyType, input.bodyText, headers);
  return { finalUrl, headers, body };
}

function buildFinalUrl(rawUrl: string, queryText: string): string {
  const base = rawUrl.trim();
  if (!base) {
    throw new Error("URL 不能为空");
  }
  const candidate = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(base) ? base : `https://${base}`;
  const url = new URL(candidate);
  const query = parseKeyValueLines(queryText);
  for (const [k, v] of query.entries()) {
    url.searchParams.append(k, v);
  }
  return url.toString();
}

function parseHeaderLines(input: string): Headers {
  const headers = new Headers();
  const lines = input.replace(/\r\n/g, "\n").split("\n").map((x) => x.trim()).filter(Boolean);
  for (const line of lines) {
    const idx = line.indexOf(":");
    if (idx < 1) {
      throw new Error(`Header 格式错误: ${line}`);
    }
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    headers.set(key, val);
  }
  return headers;
}

function parseKeyValueLines(input: string): URLSearchParams {
  const params = new URLSearchParams();
  const lines = input.replace(/\r\n/g, "\n").split("\n").map((x) => x.trim()).filter(Boolean);
  for (const line of lines) {
    const idx = line.indexOf("=");
    if (idx < 0) {
      params.append(line, "");
      continue;
    }
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    if (key) {
      params.append(key, val);
    }
  }
  return params;
}

function buildBody(type: BodyType, text: string, headers: Headers): string | undefined {
  if (type === "none") {
    return undefined;
  }
  if (type === "json") {
    const obj = JSON.parse(text);
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    return JSON.stringify(obj);
  }
  if (type === "form") {
    const params = parseKeyValueLines(text);
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/x-www-form-urlencoded");
    }
    return params.toString();
  }
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "text/plain; charset=utf-8");
  }
  return text;
}

function parseCurlCommand(command: string): ParsedRequestInput {
  const tokens = tokenizeShell(command.replace(/\\\r?\n/g, " "));
  if (!tokens.length || tokens[0].toLowerCase() !== "curl") {
    throw new Error("请输入合法的 curl 命令");
  }

  let method: HttpMethod = "GET";
  let rawUrl = "";
  const headers = new Map<string, string>();
  let bodyText = "";
  let hasBody = false;
  let authType: AuthType = "none";
  let bearerToken = "";
  let basicUser = "";
  let basicPass = "";

  for (let i = 1; i < tokens.length; i += 1) {
    const token = tokens[i];
    const next = () => {
      const n = tokens[i + 1];
      if (!n) {
        throw new Error(`参数缺少值: ${token}`);
      }
      i += 1;
      return n;
    };

    if (token === "-X" || token === "--request") {
      const m = next().toUpperCase();
      if (METHODS.includes(m as HttpMethod)) {
        method = m as HttpMethod;
      }
      continue;
    }
    if (token === "-H" || token === "--header") {
      const line = next();
      const idx = line.indexOf(":");
      if (idx > 0) {
        const key = line.slice(0, idx).trim();
        const val = line.slice(idx + 1).trim();
        if (key.toLowerCase() === "authorization") {
          const b = val.match(/^Bearer\s+(.+)$/i);
          const c = val.match(/^Basic\s+(.+)$/i);
          if (b) {
            authType = "bearer";
            bearerToken = b[1].trim();
            continue;
          }
          if (c) {
            authType = "basic";
            try {
              const decoded = atob(c[1].trim());
              const p = decoded.indexOf(":");
              if (p >= 0) {
                basicUser = decoded.slice(0, p);
                basicPass = decoded.slice(p + 1);
                continue;
              }
            } catch {
              // ignore and keep header
            }
          }
        }
        headers.set(key, val);
      }
      continue;
    }
    if (token === "-u" || token === "--user") {
      const pair = next();
      const p = pair.indexOf(":");
      authType = "basic";
      basicUser = p >= 0 ? pair.slice(0, p) : pair;
      basicPass = p >= 0 ? pair.slice(p + 1) : "";
      continue;
    }
    if (token === "-d" || token === "--data" || token === "--data-raw" || token === "--data-binary") {
      bodyText = next();
      hasBody = true;
      if (method === "GET") {
        method = "POST";
      }
      continue;
    }
    if (token === "--url") {
      rawUrl = next();
      continue;
    }
    if (!token.startsWith("-") && /^https?:\/\//i.test(token)) {
      rawUrl = token;
    }
  }

  if (!rawUrl) {
    throw new Error("未识别到 URL");
  }

  const split = splitUrlAndQuery(rawUrl);
  const headerLines = Array.from(headers.entries()).map(([k, v]) => `${k}: ${v}`);
  const contentType = headers.get("Content-Type") || headers.get("content-type") || "";
  const bodyType =
    !hasBody ? "none" : /json/i.test(contentType) || looksLikeJson(bodyText) ? "json" : /urlencoded/i.test(contentType) || looksLikeForm(bodyText) ? "form" : "text";

  return {
    method,
    url: split.baseUrl,
    queryText: split.queryText,
    headersText: headerLines.join("\n"),
    authType,
    bearerToken,
    basicUser,
    basicPass,
    bodyType,
    bodyText
  };
}

function parsePostmanCollection(text: string): ParsedRequestInput {
  let obj: unknown;
  try {
    obj = JSON.parse(text);
  } catch {
    throw new Error("Postman JSON 解析失败");
  }
  const req = findFirstRequest(obj);
  if (!req) {
    throw new Error("未找到 request 节点");
  }

  const methodRaw = String(req.method || "GET").toUpperCase();
  const method: HttpMethod = METHODS.includes(methodRaw as HttpMethod) ? (methodRaw as HttpMethod) : "GET";
  const urlInfo = parsePostmanUrl(req.url);
  const headers = parsePostmanHeaders(req.header);
  const authInfo = parsePostmanAuth(req.auth);
  authInfo.extraHeaders.forEach((line) => {
    const i = line.indexOf(":");
    if (i > 0) {
      headers.set(line.slice(0, i).trim(), line.slice(i + 1).trim());
    }
  });
  const bodyInfo = parsePostmanBody(req.body);

  return {
    method,
    url: urlInfo.baseUrl,
    queryText: urlInfo.queryText,
    headersText: Array.from(headers.entries()).map(([k, v]) => `${k}: ${v}`).join("\n"),
    authType: authInfo.authType,
    bearerToken: authInfo.bearerToken,
    basicUser: authInfo.basicUser,
    basicPass: authInfo.basicPass,
    bodyType: METHODS_NO_BODY.has(method) ? "none" : bodyInfo.bodyType,
    bodyText: bodyInfo.bodyText
  };
}

function findFirstRequest(node: unknown): Record<string, unknown> | null {
  if (!node || typeof node !== "object") {
    return null;
  }
  const o = node as Record<string, unknown>;
  if (o.request && typeof o.request === "object") {
    return o.request as Record<string, unknown>;
  }
  if (o.item && Array.isArray(o.item)) {
    for (const child of o.item) {
      const found = findFirstRequest(child);
      if (found) {
        return found;
      }
    }
  }
  if (o.method && o.url) {
    return o;
  }
  return null;
}

function parsePostmanUrl(url: unknown): { baseUrl: string; queryText: string } {
  if (typeof url === "string") {
    return splitUrlAndQuery(url);
  }
  if (!url || typeof url !== "object") {
    throw new Error("Postman url 无效");
  }
  const obj = url as Record<string, unknown>;
  if (typeof obj.raw === "string") {
    return splitUrlAndQuery(obj.raw);
  }
  const protocol = typeof obj.protocol === "string" ? obj.protocol : "https";
  const host = Array.isArray(obj.host) ? obj.host.map(String).join(".") : typeof obj.host === "string" ? obj.host : "";
  const path = Array.isArray(obj.path) ? obj.path.map((v) => encodeURIComponent(String(v))).join("/") : "";
  const query: string[] = [];
  if (Array.isArray(obj.query)) {
    for (const item of obj.query) {
      if (!item || typeof item !== "object") {
        continue;
      }
      const kv = item as Record<string, unknown>;
      if (kv.disabled) {
        continue;
      }
      const key = typeof kv.key === "string" ? kv.key : "";
      const val = typeof kv.value === "string" ? kv.value : "";
      if (key) {
        query.push(`${key}=${val}`);
      }
    }
  }
  if (!host) {
    throw new Error("Postman url 缺少 host");
  }
  return { baseUrl: `${protocol}://${host}/${path}`.replace(/\/+$/, ""), queryText: query.join("\n") };
}

function parsePostmanHeaders(value: unknown): Map<string, string> {
  const headers = new Map<string, string>();
  if (!Array.isArray(value)) {
    return headers;
  }
  for (const item of value) {
    if (!item || typeof item !== "object") {
      continue;
    }
    const kv = item as Record<string, unknown>;
    if (kv.disabled) {
      continue;
    }
    const key = typeof kv.key === "string" ? kv.key.trim() : "";
    const val = typeof kv.value === "string" ? kv.value : "";
    if (key) {
      headers.set(key, val);
    }
  }
  return headers;
}

function parsePostmanAuth(value: unknown): {
  authType: AuthType;
  bearerToken: string;
  basicUser: string;
  basicPass: string;
  extraHeaders: string[];
} {
  if (!value || typeof value !== "object") {
    return { authType: "none", bearerToken: "", basicUser: "", basicPass: "", extraHeaders: [] };
  }
  const auth = value as Record<string, unknown>;
  const type = typeof auth.type === "string" ? auth.type : "none";

  if (type === "bearer" && Array.isArray(auth.bearer)) {
    const token = findKv(auth.bearer, "token");
    return { authType: "bearer", bearerToken: token, basicUser: "", basicPass: "", extraHeaders: [] };
  }
  if (type === "basic" && Array.isArray(auth.basic)) {
    const user = findKv(auth.basic, "username");
    const pass = findKv(auth.basic, "password");
    return { authType: "basic", bearerToken: "", basicUser: user, basicPass: pass, extraHeaders: [] };
  }
  if (type === "apikey" && Array.isArray(auth.apikey)) {
    const key = findKv(auth.apikey, "key");
    const val = findKv(auth.apikey, "value");
    const where = findKv(auth.apikey, "in");
    if (key && where === "header") {
      return { authType: "none", bearerToken: "", basicUser: "", basicPass: "", extraHeaders: [`${key}: ${val}`] };
    }
  }
  return { authType: "none", bearerToken: "", basicUser: "", basicPass: "", extraHeaders: [] };
}

function parsePostmanBody(value: unknown): { bodyType: BodyType; bodyText: string } {
  if (!value || typeof value !== "object") {
    return { bodyType: "none", bodyText: "" };
  }
  const body = value as Record<string, unknown>;
  const mode = typeof body.mode === "string" ? body.mode : "none";

  if (mode === "raw") {
    const raw = typeof body.raw === "string" ? body.raw : "";
    return { bodyType: looksLikeJson(raw) ? "json" : "text", bodyText: raw };
  }
  if ((mode === "urlencoded" || mode === "formdata") && Array.isArray(body[mode])) {
    const list: string[] = [];
    for (const item of body[mode] as unknown[]) {
      if (!item || typeof item !== "object") {
        continue;
      }
      const kv = item as Record<string, unknown>;
      if (kv.disabled) {
        continue;
      }
      const key = typeof kv.key === "string" ? kv.key : "";
      const val = typeof kv.value === "string" ? kv.value : "";
      if (key) {
        list.push(`${key}=${val}`);
      }
    }
    return { bodyType: "form", bodyText: list.join("\n") };
  }
  return { bodyType: "none", bodyText: "" };
}

function splitUrlAndQuery(value: string): { baseUrl: string; queryText: string } {
  const raw = value.trim();
  if (!raw) {
    return { baseUrl: "", queryText: "" };
  }
  const url = new URL(/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(raw) ? raw : `https://${raw}`);
  const query: string[] = [];
  url.searchParams.forEach((v, k) => query.push(`${k}=${v}`));
  url.search = "";
  return { baseUrl: url.toString(), queryText: query.join("\n") };
}

function tokenizeShell(input: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quote: "'" | '"' | null = null;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (quote === "'") {
      if (ch === "'") {
        quote = null;
      } else {
        cur += ch;
      }
      continue;
    }
    if (quote === '"') {
      if (ch === '"') {
        quote = null;
      } else if (ch === "\\" && i + 1 < input.length) {
        i += 1;
        cur += input[i];
      } else {
        cur += ch;
      }
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      continue;
    }
    if (/\s/.test(ch)) {
      if (cur) {
        out.push(cur);
        cur = "";
      }
      continue;
    }
    if (ch === "\\" && i + 1 < input.length) {
      i += 1;
      cur += input[i];
      continue;
    }
    cur += ch;
  }
  if (cur) {
    out.push(cur);
  }
  return out;
}

function findKv(arr: unknown[], key: string): string {
  const item = arr.find((x) => x && typeof x === "object" && (x as Record<string, unknown>).key === key);
  if (!item || typeof item !== "object") {
    return "";
  }
  const val = (item as Record<string, unknown>).value;
  return typeof val === "string" ? val : "";
}

function looksLikeJson(value: string): boolean {
  const t = value.trim();
  if (!t || (!t.startsWith("{") && !t.startsWith("["))) {
    return false;
  }
  try {
    JSON.parse(t);
    return true;
  } catch {
    return false;
  }
}

function looksLikeForm(value: string): boolean {
  const t = value.trim();
  return /[=&]/.test(t) && !t.includes("{");
}

function headersToText(headers: Headers): string {
  return Array.from(headers.entries())
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
}

function objectToHeadersText(headers: Record<string, string>): string {
  return Object.entries(headers)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
}

function quoteForShell(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

function clampTimeout(value: number): number {
  if (!Number.isFinite(value)) {
    return 15000;
  }
  return Math.max(1000, Math.min(60000, Math.trunc(value)));
}
