"use client";

import { useState } from "react";

type LineOp = "sort-asc" | "sort-desc" | "unique" | "trim" | "remove-empty" | "reverse";

export function LineOpsTool() {
  const [input, setInput] = useState("beta\nalpha\nalpha\n  zeta  \n");
  const [output, setOutput] = useState("");

  const run = (op: LineOp) => {
    const lines = input.replace(/\r\n/g, "\n").split("\n");

    let result = lines;
    switch (op) {
      case "sort-asc":
        result = [...lines].sort((a, b) => a.localeCompare(b));
        break;
      case "sort-desc":
        result = [...lines].sort((a, b) => b.localeCompare(a));
        break;
      case "unique":
        result = Array.from(new Set(lines));
        break;
      case "trim":
        result = lines.map((line) => line.trim());
        break;
      case "remove-empty":
        result = lines.filter((line) => line.trim() !== "");
        break;
      case "reverse":
        result = [...lines].reverse();
        break;
    }

    setOutput(result.join("\n"));
  };

  return (
    <div>
      <div className="work-grid">
        <div className="field">
          <label>输入文本（按行）</label>
          <textarea className="textarea mono" value={input} onChange={(event) => setInput(event.target.value)} />
        </div>
        <div className="field">
          <label>输出结果</label>
          <textarea className="textarea mono" value={output} readOnly />
        </div>
      </div>

      <div className="actions">
        <button type="button" className="btn primary" onClick={() => run("sort-asc")}>
          升序排序
        </button>
        <button type="button" className="btn" onClick={() => run("sort-desc")}>
          降序排序
        </button>
        <button type="button" className="btn" onClick={() => run("unique")}>
          去重
        </button>
        <button type="button" className="btn" onClick={() => run("trim")}>
          去首尾空格
        </button>
        <button type="button" className="btn" onClick={() => run("remove-empty")}>
          删除空行
        </button>
        <button type="button" className="btn" onClick={() => run("reverse")}>
          反转行顺序
        </button>
      </div>
    </div>
  );
}
