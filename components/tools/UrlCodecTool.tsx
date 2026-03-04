"use client";

import { useState } from "react";

export function UrlCodecTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const encode = () => {
    setError("");
    try {
      setOutput(encodeURIComponent(input));
    } catch (err) {
      setError(err instanceof Error ? err.message : "编码失败");
    }
  };

  const decode = () => {
    setError("");
    try {
      setOutput(decodeURIComponent(input));
    } catch (err) {
      setError(err instanceof Error ? err.message : "解码失败");
    }
  };

  return (
    <div>
      <div className="work-grid">
        <div className="field">
          <label>输入</label>
          <textarea
            className="textarea mono"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="输入文本或 URL 编码串"
          />
        </div>
        <div className="field">
          <label>输出</label>
          <textarea className="textarea mono" value={output} readOnly />
        </div>
      </div>

      <div className="actions">
        <button type="button" className="btn primary" onClick={encode}>
          URL 编码
        </button>
        <button type="button" className="btn" onClick={decode}>
          URL 解码
        </button>
      </div>

      <div className={`status ${error ? "error" : ""}`}>{error}</div>
    </div>
  );
}

