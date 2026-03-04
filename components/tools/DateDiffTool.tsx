"use client";

import { useMemo, useState } from "react";

export function DateDiffTool() {
  const [start, setStart] = useState("2026-03-01T09:00");
  const [end, setEnd] = useState("2026-03-04T18:30");

  const result = useMemo(() => {
    if (!start || !end) {
      return { error: "请选择开始和结束时间" };
    }
    const startDate = new Date(start);
    const endDate = new Date(end);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return { error: "时间格式无效" };
    }

    const delta = endDate.getTime() - startDate.getTime();
    const abs = Math.abs(delta);
    const seconds = Math.floor(abs / 1000);
    const minutes = Math.floor(abs / 60000);
    const hours = Math.floor(abs / 3600000);
    const days = Math.floor(abs / 86400000);
    const signed = delta >= 0 ? "结束时间晚于开始时间" : "结束时间早于开始时间";

    return {
      error: "",
      signed,
      seconds,
      minutes,
      hours,
      days,
      ms: delta,
      startText: startDate.toString(),
      endText: endDate.toString()
    };
  }, [end, start]);

  const setNow = (type: "start" | "end") => {
    const now = formatDateInput(new Date());
    if (type === "start") {
      setStart(now);
      return;
    }
    setEnd(now);
  };

  return (
    <div>
      <div className="inline-row">
        <div className="field">
          <label>开始时间</label>
          <input className="input mono" type="datetime-local" value={start} onChange={(event) => setStart(event.target.value)} />
        </div>
        <div className="field">
          <label>结束时间</label>
          <input className="input mono" type="datetime-local" value={end} onChange={(event) => setEnd(event.target.value)} />
        </div>
      </div>

      <div className="actions">
        <button type="button" className="btn" onClick={() => setNow("start")}>
          开始设为当前
        </button>
        <button type="button" className="btn" onClick={() => setNow("end")}>
          结束设为当前
        </button>
      </div>

      <div className={`status ${result.error ? "error" : "ok"}`}>{result.error || result.signed}</div>

      {"error" in result && result.error ? null : (
        <div className="mono-block">
          差值毫秒: {result.ms}
          {"\n"}
          秒: {result.seconds}
          {"\n"}
          分钟: {result.minutes}
          {"\n"}
          小时: {result.hours}
          {"\n"}
          天: {result.days}
          {"\n\n"}
          开始: {result.startText}
          {"\n"}
          结束: {result.endText}
        </div>
      )}
    </div>
  );
}

function formatDateInput(date: Date): string {
  const pad = (num: number) => num.toString().padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}`;
}
