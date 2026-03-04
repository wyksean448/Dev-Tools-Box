"use client";

import { useMemo, useState } from "react";

export function SlugifyTool() {
  const [input, setInput] = useState("Hello Next.js Dev Tools 2026");
  const [separator, setSeparator] = useState("-");
  const [lowercase, setLowercase] = useState(true);
  const [strictAscii, setStrictAscii] = useState(false);

  const output = useMemo(() => {
    const sep = separator === "_" ? "_" : "-";
    const escapedSep = sep === "-" ? "\\-" : "_";

    let text = input.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    if (lowercase) {
      text = text.toLowerCase();
    }

    if (strictAscii) {
      text = text.replace(/[^a-zA-Z0-9\s_-]/g, " ");
    } else {
      text = text.replace(/[^\p{L}\p{N}\s_-]/gu, " ");
    }

    text = text
      .replace(/[_\s-]+/g, sep)
      .replace(new RegExp(`${escapedSep}{2,}`, "g"), sep)
      .replace(new RegExp(`^${escapedSep}|${escapedSep}$`, "g"), "");

    return text;
  }, [input, lowercase, separator, strictAscii]);

  return (
    <div>
      <div className="field">
        <label>输入文本</label>
        <textarea className="textarea mono" value={input} onChange={(event) => setInput(event.target.value)} />
      </div>

      <div className="actions">
        <button type="button" className={`btn ${separator === "-" ? "primary" : ""}`} onClick={() => setSeparator("-")}>
          分隔符 -
        </button>
        <button type="button" className={`btn ${separator === "_" ? "primary" : ""}`} onClick={() => setSeparator("_")}>
          分隔符 _
        </button>
        <button type="button" className={`btn ${lowercase ? "primary" : ""}`} onClick={() => setLowercase((v) => !v)}>
          小写输出
        </button>
        <button type="button" className={`btn ${strictAscii ? "primary" : ""}`} onClick={() => setStrictAscii((v) => !v)}>
          严格 ASCII
        </button>
      </div>

      <div className="field">
        <label>Slug 输出</label>
        <input className="input mono" readOnly value={output} />
      </div>
    </div>
  );
}
