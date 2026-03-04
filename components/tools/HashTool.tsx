"use client";

import { useState } from "react";
import { hexFromBytes } from "@/lib/text-utils";

const ALGORITHMS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;
type Algorithm = (typeof ALGORITHMS)[number];

export function HashTool() {
  const [input, setInput] = useState("");
  const [algorithm, setAlgorithm] = useState<Algorithm>("SHA-256");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    setError("");

    try {
      if (!globalThis.crypto?.subtle) {
        throw new Error("当前环境不支持 Web Crypto");
      }
      const bytes = new TextEncoder().encode(input);
      const digest = await globalThis.crypto.subtle.digest(algorithm, bytes);
      setOutput(hexFromBytes(new Uint8Array(digest)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "哈希计算失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="inline-row">
        <div className="field">
          <label>算法</label>
          <select
            className="select"
            value={algorithm}
            onChange={(event) => setAlgorithm(event.target.value as Algorithm)}
          >
            {ALGORITHMS.map((item) => (
              <option value={item} key={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>输出长度（Hex）</label>
          <input className="input mono" value={output.length ? `${output.length} 字符` : "-"} readOnly />
        </div>
      </div>

      <div className="field">
        <label>输入文本</label>
        <textarea
          className="textarea mono"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="输入要计算哈希的文本"
        />
      </div>

      <div className="actions">
        <button type="button" className="btn primary" onClick={generate} disabled={loading}>
          {loading ? "计算中..." : "生成哈希"}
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
