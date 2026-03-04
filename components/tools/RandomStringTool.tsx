"use client";

import { useMemo, useState } from "react";

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()_+-=[]{};:,.?";

export function RandomStringTool() {
  const [length, setLength] = useState(16);
  const [count, setCount] = useState(5);
  const [useLower, setUseLower] = useState(true);
  const [useUpper, setUseUpper] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const charset = useMemo(() => {
    let value = "";
    if (useLower) {
      value += LOWER;
    }
    if (useUpper) {
      value += UPPER;
    }
    if (useNumbers) {
      value += NUMBERS;
    }
    if (useSymbols) {
      value += SYMBOLS;
    }
    return value;
  }, [useLower, useNumbers, useSymbols, useUpper]);

  const generate = () => {
    setError("");
    if (!charset.length) {
      setError("至少选择一种字符集");
      return;
    }

    const safeLength = Math.min(256, Math.max(1, Math.trunc(length)));
    const safeCount = Math.min(100, Math.max(1, Math.trunc(count)));
    const list = Array.from({ length: safeCount }, () => randomText(safeLength, charset));
    setOutput(list.join("\n"));
  };

  return (
    <div>
      <div className="inline-row">
        <div className="field">
          <label>长度（1-256）</label>
          <input
            className="input mono"
            type="number"
            min={1}
            max={256}
            value={length}
            onChange={(event) => setLength(Number(event.target.value))}
          />
        </div>
        <div className="field">
          <label>数量（1-100）</label>
          <input
            className="input mono"
            type="number"
            min={1}
            max={100}
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
          />
        </div>
      </div>

      <div className="actions">
        <Toggle label="小写字母" checked={useLower} onChange={setUseLower} />
        <Toggle label="大写字母" checked={useUpper} onChange={setUseUpper} />
        <Toggle label="数字" checked={useNumbers} onChange={setUseNumbers} />
        <Toggle label="符号" checked={useSymbols} onChange={setUseSymbols} />
      </div>

      <div className="actions">
        <button type="button" className="btn primary" onClick={generate}>
          生成随机字符串
        </button>
      </div>

      <div className={`status ${error ? "error" : ""}`}>{error}</div>
      <div className="field">
        <label>结果</label>
        <textarea className="textarea mono" value={output} readOnly />
      </div>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button type="button" className={`btn ${checked ? "primary" : ""}`} onClick={() => onChange(!checked)}>
      {label}
    </button>
  );
}

function randomText(length: number, charset: string): string {
  const out: string[] = [];
  const size = charset.length;
  const randomValues = new Uint32Array(length);

  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(randomValues);
    for (let i = 0; i < length; i += 1) {
      out.push(charset[randomValues[i] % size]);
    }
    return out.join("");
  }

  for (let i = 0; i < length; i += 1) {
    out.push(charset[Math.floor(Math.random() * size)]);
  }
  return out.join("");
}
