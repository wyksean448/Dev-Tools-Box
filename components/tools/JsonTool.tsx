"use client";

import { useState, useMemo, useEffect } from "react";
import { JsonView, defaultStyles } from "react-json-view-lite";
import "react-json-view-lite/dist/index.css";

type ViewMode = "tree" | "code";

export function JsonTool() {
  const [input, setInput] = useState('{"name":"dev-tools","version":"1.0.0","enabled":true,"features":["format","minify","validate"],"config":{"theme":"dark","lineNumbers":true}}');
  const [viewMode, setViewMode] = useState<ViewMode>("tree");
  const [error, setError] = useState("");
  const [isValid, setIsValid] = useState(true);
  const [charCount, setCharCount] = useState(0);
  const [lineCount, setLineCount] = useState(0);

  const parsedJson = useMemo(() => {
    try {
      const parsed = JSON.parse(input);
      setError("");
      setIsValid(true);
      return parsed;
    } catch (err) {
      const message = err instanceof Error ? err.message : "JSON 格式错误";
      setError(message);
      setIsValid(false);
      return null;
    }
  }, [input]);

  useEffect(() => {
    setCharCount(input.length);
    setLineCount(input.split('\n').length);
  }, [input]);

  const formatJson = () => {
    if (parsedJson) {
      setInput(JSON.stringify(parsedJson, null, 2));
    }
  };

  const compressJson = () => {
    if (parsedJson) {
      setInput(JSON.stringify(parsedJson));
    }
  };

  const escapeJson = () => {
    setInput(JSON.stringify(input));
  };

  const unescapeJson = () => {
    try {
      const parsed = JSON.parse(input);
      if (typeof parsed === "string") {
        setInput(parsed);
      }
    } catch (err) {
      setError("无法反转义：" + (err instanceof Error ? err.message : "格式错误"));
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(input);
      setError("");
      // 临时显示复制成功提示
      const originalError = error;
      setError("✓ 已复制到剪贴板");
      setTimeout(() => setError(originalError), 2000);
    } catch {
      setError("复制失败");
    }
  };

  const clearAll = () => {
    setInput("");
    setError("");
  };

  return (
    <div className="json-tool-container">
      {/* 工具栏 */}
      <div className="json-toolbar">
        <div className="json-toolbar-left">
          <button
            type="button"
            className={`btn ${viewMode === "tree" ? "primary" : ""}`}
            onClick={() => setViewMode("tree")}
            title="树形视图"
          >
            树形视图
          </button>
          <button
            type="button"
            className={`btn ${viewMode === "code" ? "primary" : ""}`}
            onClick={() => setViewMode("code")}
            title="代码视图"
          >
            代码视图
          </button>
          <div className="toolbar-divider"></div>
          <button type="button" className="btn" onClick={formatJson} disabled={!isValid} title="格式化 JSON">
            格式化
          </button>
          <button type="button" className="btn" onClick={compressJson} disabled={!isValid} title="压缩 JSON">
            压缩
          </button>
          <button type="button" className="btn" onClick={escapeJson} title="转义">
            转义
          </button>
          <button type="button" className="btn" onClick={unescapeJson} title="去转义">
            去转义
          </button>
        </div>
        <div className="json-toolbar-right">
          <button type="button" className="btn" onClick={copyToClipboard} title="复制">
            📋 复制
          </button>
          <button type="button" className="btn" onClick={clearAll} title="清空">
            🗑️ 清空
          </button>
        </div>
      </div>

      {/* 主编辑区域 */}
      <div className="json-main-area">
        {viewMode === "code" ? (
          <textarea
            className="json-textarea"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="在此粘贴或输入 JSON 数据..."
            spellCheck={false}
          />
        ) : (
          <div className="json-tree-view">
            {parsedJson ? (
              <JsonView data={parsedJson} shouldExpandNode={(level) => level < 3} style={defaultStyles} />
            ) : (
              <div className="json-placeholder">
                <p>请输入有效的 JSON 数据</p>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "8px" }}>
                  支持对象、数组等标准 JSON 格式
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 状态栏 */}
      <div className="json-statusbar">
        <div className="json-statusbar-left">
          {isValid ? (
            <span className="status-item status-ok">✓ JSON 格式正确</span>
          ) : (
            <span className="status-item status-error">✗ {error}</span>
          )}
        </div>
        <div className="json-statusbar-right">
          <span className="status-item">字符数: {charCount}</span>
          <span className="status-item">行数: {lineCount}</span>
        </div>
      </div>
    </div>
  );
}
