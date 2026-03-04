"use client";

import { useState } from "react";

type JsonAction = "format" | "minify" | "validate" | "serialize" | "deserialize";

export function JsonTool() {
  const [input, setInput] = useState('{"name":"dev-tools","enabled":true}');
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const run = (action: JsonAction) => {
    setError("");
    setStatus("");

    try {
      switch (action) {
        case "format": {
          const parsed = JSON.parse(input);
          setOutput(JSON.stringify(parsed, null, 2));
          setStatus("格式化完成");
          break;
        }
        case "minify": {
          const parsed = JSON.parse(input);
          setOutput(JSON.stringify(parsed));
          setStatus("压缩完成");
          break;
        }
        case "validate": {
          JSON.parse(input);
          setOutput("");
          setStatus("JSON 有效");
          break;
        }
        case "serialize": {
          setOutput(JSON.stringify(input));
          setStatus("序列化完成");
          break;
        }
        case "deserialize": {
          const parsed = JSON.parse(input);
          if (typeof parsed === "string") {
            setOutput(parsed);
          } else {
            setOutput(JSON.stringify(parsed, null, 2));
          }
          setStatus("反序列化完成");
          break;
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "处理失败";
      setError(message);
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
            placeholder="输入 JSON 或 JSON 字符串"
          />
        </div>
        <div className="field">
          <label>输出</label>
          <textarea className="textarea mono" value={output} readOnly placeholder="处理结果会显示在这里" />
        </div>
      </div>

      <div className="actions">
        <button type="button" className="btn primary" onClick={() => run("format")}>
          格式化
        </button>
        <button type="button" className="btn" onClick={() => run("minify")}>
          压缩
        </button>
        <button type="button" className="btn" onClick={() => run("validate")}>
          校验
        </button>
        <button type="button" className="btn" onClick={() => run("serialize")}>
          序列化
        </button>
        <button type="button" className="btn" onClick={() => run("deserialize")}>
          反序列化
        </button>
      </div>

      <div className={`status ${error ? "error" : "ok"}`}>{error || status}</div>
    </div>
  );
}
