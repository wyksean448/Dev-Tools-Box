"use client";

import { useState } from "react";
import { diffByLines, DiffResult } from "@/lib/diff-utils";

const EMPTY_RESULT: DiffResult = { lines: [], added: 0, removed: 0, unchanged: 0 };

export function DiffTool() {
  const [left, setLeft] = useState("line-1\nline-2\nline-3");
  const [right, setRight] = useState("line-1\nline-2-updated\nline-3\nline-4");
  const [result, setResult] = useState<DiffResult>(EMPTY_RESULT);

  return (
    <div>
      <div className="work-grid">
        <div className="field">
          <label>左侧文本</label>
          <textarea className="textarea mono" value={left} onChange={(event) => setLeft(event.target.value)} />
        </div>
        <div className="field">
          <label>右侧文本</label>
          <textarea className="textarea mono" value={right} onChange={(event) => setRight(event.target.value)} />
        </div>
      </div>

      <div className="actions">
        <button type="button" className="btn primary" onClick={() => setResult(diffByLines(left, right))}>
          对比
        </button>
      </div>

      <div className="meta-row">
        <span className="chip">新增: {result.added}</span>
        <span className="chip">删除: {result.removed}</span>
        <span className="chip">未变: {result.unchanged}</span>
      </div>

      <div className="mono-block">
        {result.lines.length === 0
          ? "点击“对比”查看结果"
          : result.lines.map((line, idx) => {
              const prefix = line.type === "add" ? "+" : line.type === "remove" ? "-" : " ";
              return (
                <span key={`${idx}-${line.type}`} className={`diff-line ${line.type}`}>
                  {prefix} {line.text}
                </span>
              );
            })}
      </div>
    </div>
  );
}
