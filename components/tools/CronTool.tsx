"use client";

import { useMemo, useState } from "react";
import { CronExpressionParser } from "cron-parser";
import cronstrue from "cronstrue";
import "cronstrue/locales/zh_CN";

interface CronPreset {
  label: string;
  expression: string;
}

const PRESETS: CronPreset[] = [
  { label: "Every 5 min", expression: "*/5 * * * *" },
  { label: "Every hour", expression: "0 * * * *" },
  { label: "09:00 weekdays", expression: "0 9 * * 1-5" },
  { label: "Midnight daily", expression: "0 0 * * *" },
  { label: "Monthly 1st", expression: "0 0 1 * *" }
];

const COMMON_TIMEZONES = [
  "UTC",
  "Asia/Shanghai",
  "Asia/Tokyo",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Australia/Sydney"
];

type CronLanguage = "en" | "zh_CN";
interface CronCalcResult {
  error: string;
  description: string;
  previous: Date | null;
  upcoming: Date[];
  safeCount: number;
}

export function CronTool() {
  const [expression, setExpression] = useState("*/15 * * * *");
  const [baseTime, setBaseTime] = useState(formatDateInput(new Date()));
  const [count, setCount] = useState(10);
  const [timezone, setTimezone] = useState(getLocalTimezone());
  const [customTimezone, setCustomTimezone] = useState("");
  const [descriptionLang, setDescriptionLang] = useState<CronLanguage>("zh_CN");
  const [use24h, setUse24h] = useState(true);
  const [strict, setStrict] = useState(false);

  const timezoneOptions = useMemo(
    () => Array.from(new Set([getLocalTimezone(), ...COMMON_TIMEZONES])),
    []
  );

  const effectiveTimezone = customTimezone.trim() || timezone;

  const result = useMemo<CronCalcResult>(() => {
    const cron = expression.trim();
    const safeCount = Math.min(Math.max(Number(count) || 1, 1), 50);
    if (!cron) {
      return { error: "Please input a cron expression.", description: "", previous: null, upcoming: [], safeCount };
    }

    const anchor = new Date(baseTime);
    if (Number.isNaN(anchor.getTime())) {
      return { error: "Base time is invalid.", description: "", previous: null, upcoming: [], safeCount };
    }

    if (!effectiveTimezone.trim()) {
      return { error: "Timezone is required.", description: "", previous: null, upcoming: [], safeCount };
    }

    try {
      const parseOptions = {
        currentDate: anchor,
        tz: effectiveTimezone,
        strict
      };

      const upcoming = CronExpressionParser.parse(cron, parseOptions)
        .take(safeCount)
        .map((item) => item.toDate());

      const previous = CronExpressionParser.parse(cron, parseOptions).prev().toDate();

      const description = cronstrue.toString(cron, {
        locale: descriptionLang,
        throwExceptionOnParseError: true,
        use24HourTimeFormat: use24h,
        verbose: true
      });

      return {
        error: "",
        description,
        previous,
        upcoming,
        safeCount
      };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : "Cron parse failed.",
        description: "",
        previous: null,
        upcoming: [],
        safeCount
      };
    }
  }, [baseTime, count, descriptionLang, effectiveTimezone, expression, strict, use24h]);

  return (
    <div>
      <div className="field">
        <label>Cron expression</label>
        <input
          className="input mono"
          value={expression}
          onChange={(event) => setExpression(event.target.value)}
          placeholder="e.g. */15 * * * *"
        />
      </div>

      <div className="actions">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="btn"
            onClick={() => setExpression(preset.expression)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="inline-row">
        <div className="field">
          <label>Timezone</label>
          <select className="select" value={timezone} onChange={(event) => setTimezone(event.target.value)}>
            {timezoneOptions.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Custom timezone (optional)</label>
          <input
            className="input mono"
            value={customTimezone}
            onChange={(event) => setCustomTimezone(event.target.value)}
            placeholder="e.g. Asia/Singapore"
          />
        </div>
      </div>

      <div className="inline-row">
        <div className="field">
          <label>Base time</label>
          <input
            className="input mono"
            type="datetime-local"
            value={baseTime}
            onChange={(event) => setBaseTime(event.target.value)}
          />
        </div>
        <div className="field">
          <label>Next runs (1-50)</label>
          <input
            className="input mono"
            type="number"
            min={1}
            max={50}
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
          />
        </div>
      </div>

      <div className="meta-row">
        <label className="chip toggle-chip">
          <input type="checkbox" checked={use24h} onChange={(event) => setUse24h(event.target.checked)} />
          24h description
        </label>
        <label className="chip toggle-chip">
          <input type="checkbox" checked={strict} onChange={(event) => setStrict(event.target.checked)} />
          Strict parse
        </label>
        <div className="field compact-field">
          <label>Description language</label>
          <select
            className="select"
            value={descriptionLang}
            onChange={(event) => setDescriptionLang(event.target.value as CronLanguage)}
          >
            <option value="zh_CN">中文</option>
            <option value="en">English</option>
          </select>
        </div>
        <button type="button" className="btn" onClick={() => setBaseTime(formatDateInput(new Date()))}>
          Use now
        </button>
      </div>

      <div className={`status ${result.error ? "error" : "ok"}`}>
        {result.error || `Cron valid. Timezone: ${effectiveTimezone}`}
      </div>

      {result.error ? null : (
        <div className="mono-block">
          Description: {result.description}
          {"\n"}
          Previous run: {result.previous ? formatForTimezone(result.previous, effectiveTimezone) : "N/A"}
          {"\n"}
          Base time: {formatForTimezone(new Date(baseTime), effectiveTimezone)}
          {"\n"}
          Next runs: {result.safeCount}
          {"\n\n"}
          {result.upcoming
            .map((time, index) => {
              const fromNow = formatDuration(time.getTime() - Date.now());
              return `#${index + 1} ${formatForTimezone(time, effectiveTimezone)} | local ${time.toLocaleString()} | ${fromNow}`;
            })
            .join("\n")}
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

function getLocalTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

function formatForTimezone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZoneName: "short"
  }).format(date);
}

function formatDuration(deltaMs: number): string {
  const sign = deltaMs < 0 ? "-" : "";
  const abs = Math.abs(deltaMs);
  const totalSeconds = Math.floor(abs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${sign}${days}d ${hours}h ${minutes}m ${seconds}s`;
}
