"use client";

import { useState } from "react";
import { buildQueryString, parseQueryString } from "@/lib/text-utils";

export function QueryTool() {
  const [query, setQuery] = useState("name=dev&tag=nextjs&tag=vercel");
  const [json, setJson] = useState('{ "name": "dev", "tag": ["nextjs", "vercel"] }');
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const parse = () => {
    setError("");
    try {
      const obj = parseQueryString(query);
      const text = JSON.stringify(obj, null, 2);
      setJson(text);
      setOutput(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "解析失败");
    }
  };

  const build = () => {
    setError("");
    try {
      const obj = JSON.parse(json) as unknown;
      const text = buildQueryString(obj);
      setQuery(text);
      setOutput(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失败");
    }
  };

  return (
    <div>
      <div className="work-grid">
        <div className="field">
          <label>QueryString</label>
          <textarea className="textarea mono" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <div className="field">
          <label>JSON 对象</label>
          <textarea className="textarea mono" value={json} onChange={(event) => setJson(event.target.value)} />
        </div>
      </div>

      <div className="actions">
        <button type="button" className="btn primary" onClick={parse}>
          Query → JSON
        </button>
        <button type="button" className="btn" onClick={build}>
          JSON → Query
        </button>
      </div>

      <div className={`status ${error ? "error" : ""}`}>{error}</div>
      <div className="mono-block">{output || "结果会显示在这里"}</div>
    </div>
  );
}
