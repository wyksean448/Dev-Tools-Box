"use client";

import { useMemo, useState } from "react";

export function TextStatsTool() {
  const [input, setInput] = useState("Hello Dev Tools\nThis is line 2");

  const stats = useMemo(() => {
    const normalized = input.replace(/\r\n/g, "\n");
    const hasContent = normalized.length > 0;
    const lines = hasContent ? normalized.split("\n") : [];
    const words = normalized.match(/\b[\p{L}\p{N}_'-]+\b/gu) ?? [];
    const bytes = new TextEncoder().encode(normalized).length;
    const nonWhitespace = normalized.replace(/\s/g, "").length;
    const uniqueLines = new Set(lines).size;
    const longestLine = lines.reduce((max, line) => Math.max(max, line.length), 0);

    return {
      chars: normalized.length,
      bytes,
      lines: lines.length,
      words: words.length,
      nonWhitespace,
      uniqueLines,
      longestLine
    };
  }, [input]);

  return (
    <div>
      <div className="work-grid">
        <div className="field">
          <label>输入文本</label>
          <textarea className="textarea mono" value={input} onChange={(event) => setInput(event.target.value)} />
        </div>
        <div className="field">
          <label>统计结果</label>
          <div className="mono-block">
            字符数: {stats.chars}
            {"\n"}
            字节数 (UTF-8): {stats.bytes}
            {"\n"}
            单词数: {stats.words}
            {"\n"}
            行数: {stats.lines}
            {"\n"}
            非空白字符: {stats.nonWhitespace}
            {"\n"}
            去重后行数: {stats.uniqueLines}
            {"\n"}
            最长行长度: {stats.longestLine}
          </div>
        </div>
      </div>
    </div>
  );
}
