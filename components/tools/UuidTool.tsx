"use client";

import { useState } from "react";

export function UuidTool() {
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const generate = () => {
    setError("");
    try {
      if (!globalThis.crypto?.randomUUID) {
        throw new Error("当前环境不支持 crypto.randomUUID()");
      }
      const size = Math.min(100, Math.max(1, Number.isFinite(count) ? Math.trunc(count) : 1));
      const ids = Array.from({ length: size }, () => globalThis.crypto.randomUUID());
      const list = uppercase ? ids.map((id) => id.toUpperCase()) : ids;
      setOutput(list.join("\n"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失败");
    }
  };

  return (
    <div>
      <div className="inline-row">
        <div className="field">
          <label>生成数量（1-100）</label>
          <input
            type="number"
            min={1}
            max={100}
            className="input mono"
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
          />
        </div>
        <div className="field">
          <label>输出格式</label>
          <select className="select" value={uppercase ? "upper" : "lower"} onChange={(event) => setUppercase(event.target.value === "upper")}>
            <option value="lower">小写</option>
            <option value="upper">大写</option>
          </select>
        </div>
      </div>

      <div className="actions">
        <button type="button" className="btn primary" onClick={generate}>
          生成 UUID
        </button>
      </div>

      <div className="field">
        <label>结果</label>
        <textarea className="textarea mono" value={output} readOnly />
      </div>

      <div className={`status ${error ? "error" : ""}`}>{error}</div>
    </div>
  );
}
