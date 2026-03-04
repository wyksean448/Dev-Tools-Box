"use client";

import { useMemo, useState } from "react";

interface StatusItem {
  code: number;
  text: string;
  detail: string;
}

const STATUS_LIST: StatusItem[] = [
  { code: 100, text: "Continue", detail: "客户端可继续发送请求体" },
  { code: 101, text: "Switching Protocols", detail: "协议切换中" },
  { code: 200, text: "OK", detail: "请求成功" },
  { code: 201, text: "Created", detail: "资源创建成功" },
  { code: 202, text: "Accepted", detail: "请求已接收，尚未完成处理" },
  { code: 204, text: "No Content", detail: "成功但无响应体" },
  { code: 206, text: "Partial Content", detail: "返回部分内容" },
  { code: 301, text: "Moved Permanently", detail: "永久重定向" },
  { code: 302, text: "Found", detail: "临时重定向" },
  { code: 304, text: "Not Modified", detail: "资源未修改，可使用缓存" },
  { code: 307, text: "Temporary Redirect", detail: "临时重定向，方法不变" },
  { code: 308, text: "Permanent Redirect", detail: "永久重定向，方法不变" },
  { code: 400, text: "Bad Request", detail: "请求参数错误" },
  { code: 401, text: "Unauthorized", detail: "未认证或认证失败" },
  { code: 403, text: "Forbidden", detail: "无权限访问" },
  { code: 404, text: "Not Found", detail: "资源不存在" },
  { code: 405, text: "Method Not Allowed", detail: "方法不被允许" },
  { code: 408, text: "Request Timeout", detail: "请求超时" },
  { code: 409, text: "Conflict", detail: "资源状态冲突" },
  { code: 413, text: "Payload Too Large", detail: "请求体过大" },
  { code: 415, text: "Unsupported Media Type", detail: "不支持的媒体类型" },
  { code: 422, text: "Unprocessable Content", detail: "语义校验失败" },
  { code: 429, text: "Too Many Requests", detail: "请求频率过高" },
  { code: 500, text: "Internal Server Error", detail: "服务器内部错误" },
  { code: 501, text: "Not Implemented", detail: "功能未实现" },
  { code: 502, text: "Bad Gateway", detail: "网关错误" },
  { code: 503, text: "Service Unavailable", detail: "服务不可用" },
  { code: 504, text: "Gateway Timeout", detail: "网关超时" }
];

export function HttpStatusTool() {
  const [query, setQuery] = useState("404");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return STATUS_LIST;
    }
    const code = Number(q);
    if (Number.isInteger(code)) {
      return STATUS_LIST.filter((item) => item.code === code);
    }
    return STATUS_LIST.filter(
      (item) => item.text.toLowerCase().includes(q) || item.detail.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div>
      <div className="field">
        <label>输入状态码或关键字</label>
        <input
          className="input mono"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="例如 404 / timeout / unauthorized"
        />
      </div>

      <div className="meta-row">
        <span className="chip">结果: {results.length}</span>
      </div>

      <div className="mono-block">
        {results.length === 0
          ? "没有匹配项"
          : results.map((item) => `${item.code} ${item.text} - ${item.detail}`).join("\n")}
      </div>
    </div>
  );
}
