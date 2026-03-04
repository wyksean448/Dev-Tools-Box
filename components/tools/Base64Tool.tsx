"use client";

import { useState } from "react";
import { base64ToUtf8, utf8ToBase64 } from "@/lib/text-utils";

export function Base64Tool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const encode = () => {
    setError("");
    try {
      setOutput(utf8ToBase64(input));
    } catch (err) {
      setError(err instanceof Error ? err.message : "编码失败");
    }
  };

  const decode = () => {
    setError("");
    try {
      setOutput(base64ToUtf8(input));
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
            placeholder="输入 UTF-8 文本或 Base64 字符串"
          />
        </div>
        <div className="field">
          <label>输出</label>
          <textarea className="textarea mono" value={output} readOnly placeholder="结果输出" />
        </div>
      </div>

      <div className="actions">
        <button type="button" className="btn primary" onClick={encode}>
          编码
        </button>
        <button type="button" className="btn" onClick={decode}>
          解码
        </button>
        <button
          type="button"
          className="btn warn"
          onClick={() => {
            setInput("");
            setOutput("");
            setError("");
          }}
        >
          清空
        </button>
      </div>
      <div className={`status ${error ? "error" : ""}`}>{error}</div>
    </div>
  );
}
