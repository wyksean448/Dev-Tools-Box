"use client";

import { useState } from "react";
import { escapeHtml, unescapeHtml } from "@/lib/text-utils";

export function HtmlCodecTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  return (
    <div>
      <div className="work-grid">
        <div className="field">
          <label>输入</label>
          <textarea
            className="textarea mono"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="输入 HTML 文本或实体文本"
          />
        </div>
        <div className="field">
          <label>输出</label>
          <textarea className="textarea mono" value={output} readOnly />
        </div>
      </div>

      <div className="actions">
        <button type="button" className="btn primary" onClick={() => setOutput(escapeHtml(input))}>
          转义
        </button>
        <button type="button" className="btn" onClick={() => setOutput(unescapeHtml(input))}>
          反转义
        </button>
      </div>
    </div>
  );
}
