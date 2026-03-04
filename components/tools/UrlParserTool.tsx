"use client";

import { useState } from "react";
import { parseQueryString } from "@/lib/text-utils";

interface ParsedState {
  href: string;
  protocol: string;
  host: string;
  hostname: string;
  port: string;
  pathname: string;
  search: string;
  hash: string;
  origin: string;
  queryJson: string;
}

export function UrlParserTool() {
  const [input, setInput] = useState("https://example.com/path?a=1&b=2#hash");
  const [parsed, setParsed] = useState<ParsedState | null>(null);
  const [error, setError] = useState("");

  const parse = () => {
    setError("");
    try {
      const raw = input.trim();
      if (!raw) {
        throw new Error("请输入 URL");
      }
      const full = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(raw) ? raw : `https://${raw}`;
      const url = new URL(full);
      const query = parseQueryString(url.search);

      setParsed({
        href: url.href,
        protocol: url.protocol,
        host: url.host,
        hostname: url.hostname,
        port: url.port || "-",
        pathname: url.pathname,
        search: url.search || "-",
        hash: url.hash || "-",
        origin: url.origin,
        queryJson: JSON.stringify(query, null, 2)
      });
    } catch (err) {
      setParsed(null);
      setError(err instanceof Error ? err.message : "解析失败");
    }
  };

  return (
    <div>
      <div className="field">
        <label>URL 输入</label>
        <textarea
          className="textarea mono"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="支持 example.com 或完整 URL"
        />
      </div>

      <div className="actions">
        <button type="button" className="btn primary" onClick={parse}>
          解析 URL
        </button>
      </div>

      <div className={`status ${error ? "error" : ""}`}>{error}</div>

      {!parsed ? null : (
        <div className="work-grid">
          <div className="field">
            <label>结构信息</label>
            <div className="mono-block">
              href: {parsed.href}
              {"\n"}
              origin: {parsed.origin}
              {"\n"}
              protocol: {parsed.protocol}
              {"\n"}
              host: {parsed.host}
              {"\n"}
              hostname: {parsed.hostname}
              {"\n"}
              port: {parsed.port}
              {"\n"}
              pathname: {parsed.pathname}
              {"\n"}
              search: {parsed.search}
              {"\n"}
              hash: {parsed.hash}
            </div>
          </div>
          <div className="field">
            <label>Query JSON</label>
            <textarea className="textarea mono" readOnly value={parsed.queryJson} />
          </div>
        </div>
      )}
    </div>
  );
}
