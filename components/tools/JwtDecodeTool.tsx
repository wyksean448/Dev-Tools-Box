"use client";

import { useState } from "react";
import { base64ToUtf8 } from "@/lib/text-utils";

export function JwtDecodeTool() {
  const [token, setToken] = useState("");
  const [header, setHeader] = useState("");
  const [payload, setPayload] = useState("");
  const [signature, setSignature] = useState("");
  const [error, setError] = useState("");

  const decode = () => {
    setError("");
    try {
      const parts = token.trim().split(".");
      if (parts.length < 2) {
        throw new Error("JWT 格式不正确，至少需要 header.payload");
      }
      const headerRaw = base64ToUtf8(parts[0]);
      const payloadRaw = base64ToUtf8(parts[1]);
      setHeader(JSON.stringify(JSON.parse(headerRaw), null, 2));
      setPayload(JSON.stringify(JSON.parse(payloadRaw), null, 2));
      setSignature(parts[2] ?? "");
    } catch (err) {
      setHeader("");
      setPayload("");
      setSignature("");
      setError(err instanceof Error ? err.message : "解析失败");
    }
  };

  return (
    <div>
      <div className="field">
        <label>JWT Token</label>
        <textarea
          className="textarea mono"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="eyJ...（不会上传服务器）"
        />
      </div>

      <div className="actions">
        <button type="button" className="btn primary" onClick={decode}>
          解析 JWT
        </button>
      </div>

      <div className={`status ${error ? "error" : ""}`}>{error}</div>
      <div className="work-grid">
        <div className="field">
          <label>Header</label>
          <textarea className="textarea mono" value={header} readOnly />
        </div>
        <div className="field">
          <label>Payload</label>
          <textarea className="textarea mono" value={payload} readOnly />
        </div>
      </div>
      <div className="field">
        <label>Signature (原始 base64url)</label>
        <input className="input mono" value={signature} readOnly />
      </div>
    </div>
  );
}
