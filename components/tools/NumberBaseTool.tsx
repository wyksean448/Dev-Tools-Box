"use client";

import { useMemo, useState } from "react";
import { parseBigIntByBase } from "@/lib/text-utils";

export function NumberBaseTool() {
  const [value, setValue] = useState("ff");
  const [fromBase, setFromBase] = useState(16);

  const result = useMemo(() => {
    try {
      const n = parseBigIntByBase(value, fromBase);
      return {
        error: "",
        b2: n.toString(2),
        b8: n.toString(8),
        b10: n.toString(10),
        b16: n.toString(16),
        b36: n.toString(36).toUpperCase()
      };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : "转换失败",
        b2: "",
        b8: "",
        b10: "",
        b16: "",
        b36: ""
      };
    }
  }, [fromBase, value]);

  return (
    <div>
      <div className="inline-row">
        <div className="field">
          <label>输入值</label>
          <input className="input mono" value={value} onChange={(event) => setValue(event.target.value)} />
        </div>
        <div className="field">
          <label>输入进制（2-36）</label>
          <input
            type="number"
            min={2}
            max={36}
            className="input mono"
            value={fromBase}
            onChange={(event) => setFromBase(Number(event.target.value))}
          />
        </div>
      </div>

      <div className={`status ${result.error ? "error" : ""}`}>{result.error}</div>

      <div className="work-grid">
        <ReadOnlyField label="二进制 (2)" value={result.b2} />
        <ReadOnlyField label="八进制 (8)" value={result.b8} />
        <ReadOnlyField label="十进制 (10)" value={result.b10} />
        <ReadOnlyField label="十六进制 (16)" value={result.b16} />
        <ReadOnlyField label="三十六进制 (36)" value={result.b36} />
      </div>
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input className="input mono" readOnly value={value} />
    </div>
  );
}
