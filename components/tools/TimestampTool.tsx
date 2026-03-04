"use client";

import { useState } from "react";

export function TimestampTool() {
  const [unixInput, setUnixInput] = useState("");
  const [dateInput, setDateInput] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fromUnix = () => {
    setError("");
    setMessage("");
    try {
      const value = unixInput.trim();
      if (!value) {
        throw new Error("请输入 Unix 时间戳");
      }
      const num = Number(value);
      if (!Number.isFinite(num)) {
        throw new Error("时间戳必须是数字");
      }
      const ms = value.length <= 10 ? num * 1000 : num;
      const date = new Date(ms);
      if (Number.isNaN(date.getTime())) {
        throw new Error("时间戳无效");
      }

      const local = toLocalInputValue(date);
      setDateInput(local);
      setMessage(`本地: ${date.toLocaleString()} | UTC: ${date.toUTCString()}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "转换失败");
    }
  };

  const toUnix = () => {
    setError("");
    setMessage("");
    try {
      if (!dateInput) {
        throw new Error("请选择日期时间");
      }
      const date = new Date(dateInput);
      if (Number.isNaN(date.getTime())) {
        throw new Error("日期格式无效");
      }
      const ms = date.getTime();
      setUnixInput(`${Math.floor(ms / 1000)}`);
      setMessage(`毫秒: ${ms}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "转换失败");
    }
  };

  return (
    <div>
      <div className="inline-row">
        <div className="field">
          <label>Unix 时间戳（秒或毫秒）</label>
          <input
            className="input mono"
            value={unixInput}
            onChange={(event) => setUnixInput(event.target.value)}
            placeholder="例如 1710000000 或 1710000000000"
          />
        </div>
        <div className="field">
          <label>日期时间（本地）</label>
          <input
            className="input mono"
            type="datetime-local"
            value={dateInput}
            onChange={(event) => setDateInput(event.target.value)}
          />
        </div>
      </div>

      <div className="actions">
        <button type="button" className="btn primary" onClick={fromUnix}>
          时间戳 → 日期
        </button>
        <button type="button" className="btn" onClick={toUnix}>
          日期 → 时间戳
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            const d = new Date();
            setUnixInput(`${Math.floor(d.getTime() / 1000)}`);
            setDateInput(toLocalInputValue(d));
            setMessage(`当前毫秒时间戳: ${d.getTime()}`);
            setError("");
          }}
        >
          使用当前时间
        </button>
      </div>

      <div className={`status ${error ? "error" : "ok"}`}>{error || message}</div>
    </div>
  );
}

function toLocalInputValue(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}`;
}
