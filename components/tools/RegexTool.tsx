"use client";

import { useState } from "react";

interface MatchResult {
  index: number;
  value: string;
  groups: string[];
}

export function RegexTool() {
  const [pattern, setPattern] = useState("\\w+");
  const [flags, setFlags] = useState("g");
  const [input, setInput] = useState("hello dev-tools 2026");
  const [results, setResults] = useState<MatchResult[]>([]);
  const [error, setError] = useState("");

  const run = () => {
    setError("");
    try {
      const regex = new RegExp(pattern, flags);
      const list: MatchResult[] = [];

      if (regex.global) {
        let match: RegExpExecArray | null;
        while ((match = regex.exec(input)) !== null) {
          list.push({
            index: match.index,
            value: match[0],
            groups: match.slice(1)
          });
          if (match[0] === "") {
            regex.lastIndex += 1;
          }
          if (list.length >= 1000) {
            break;
          }
        }
      } else {
        const one = regex.exec(input);
        if (one) {
          list.push({
            index: one.index,
            value: one[0],
            groups: one.slice(1)
          });
        }
      }
      setResults(list);
    } catch (err) {
      setResults([]);
      setError(err instanceof Error ? err.message : "正则执行失败");
    }
  };

  return (
    <div>
      <div className="inline-row">
        <div className="field">
          <label>Pattern</label>
          <input className="input mono" value={pattern} onChange={(event) => setPattern(event.target.value)} />
        </div>
        <div className="field">
          <label>Flags</label>
          <input className="input mono" value={flags} onChange={(event) => setFlags(event.target.value)} />
        </div>
      </div>

      <div className="field">
        <label>输入文本</label>
        <textarea className="textarea mono" value={input} onChange={(event) => setInput(event.target.value)} />
      </div>

      <div className="actions">
        <button type="button" className="btn primary" onClick={run}>
          执行匹配
        </button>
      </div>

      <div className={`status ${error ? "error" : "ok"}`}>
        {error || `匹配数量: ${results.length}`}
      </div>
      <div className="mono-block">
        {results.length
          ? results
              .map(
                (result, idx) =>
                  `#${idx + 1} index=${result.index}\nmatch=${JSON.stringify(result.value)}\ngroups=${JSON.stringify(
                    result.groups
                  )}`
              )
              .join("\n\n")
          : "暂无匹配结果"}
      </div>
    </div>
  );
}
