import { ToolDefinition } from "@/components/tools/types";
import { ApiRequestTool } from "@/components/tools/ApiRequestTool";
import { Base64Tool } from "@/components/tools/Base64Tool";
import { CaseConverterTool } from "@/components/tools/CaseConverterTool";
import { CronTool } from "@/components/tools/CronTool";
import { DateDiffTool } from "@/components/tools/DateDiffTool";
import { DiffTool } from "@/components/tools/DiffTool";
import { HashTool } from "@/components/tools/HashTool";
import { HtmlCodecTool } from "@/components/tools/HtmlCodecTool";
import { HttpStatusTool } from "@/components/tools/HttpStatusTool";
import { JsonTool } from "@/components/tools/JsonTool";
import { JwtDecodeTool } from "@/components/tools/JwtDecodeTool";
import { LineOpsTool } from "@/components/tools/LineOpsTool";
import { MarkdownTool } from "@/components/tools/MarkdownTool";
import { NumberBaseTool } from "@/components/tools/NumberBaseTool";
import { QueryTool } from "@/components/tools/QueryTool";
import { RandomStringTool } from "@/components/tools/RandomStringTool";
import { RegexTool } from "@/components/tools/RegexTool";
import { SlugifyTool } from "@/components/tools/SlugifyTool";
import { TextStatsTool } from "@/components/tools/TextStatsTool";
import { TimestampTool } from "@/components/tools/TimestampTool";
import { UrlCodecTool } from "@/components/tools/UrlCodecTool";
import { UrlParserTool } from "@/components/tools/UrlParserTool";
import { UuidTool } from "@/components/tools/UuidTool";

export const tools: ToolDefinition[] = [
  {
    id: "json",
    title: "JSON Tool",
    description: "Format, minify, validate, serialize and deserialize JSON",
    category: "Data",
    tags: ["json", "format", "validate", "serialize"],
    Component: JsonTool
  },
  {
    id: "query",
    title: "QueryString Tool",
    description: "Convert between QueryString and JSON",
    category: "Data",
    tags: ["query", "params", "url", "json"],
    Component: QueryTool
  },
  {
    id: "base-converter",
    title: "Base Converter",
    description: "Convert integers between bases 2-36 with bigint support",
    category: "Data",
    tags: ["binary", "hex", "decimal", "bigint"],
    Component: NumberBaseTool
  },
  {
    id: "text-stats",
    title: "Text Stats",
    description: "Count characters, words, bytes and lines",
    category: "Data",
    tags: ["text", "count", "bytes", "lines"],
    Component: TextStatsTool
  },
  {
    id: "base64",
    title: "Base64 Codec",
    description: "Encode/decode UTF-8 text and support Base64URL input",
    category: "Encoding",
    tags: ["base64", "encode", "decode", "utf8"],
    Component: Base64Tool
  },
  {
    id: "url",
    title: "URL Codec",
    description: "Quick encode/decode for URL components",
    category: "Encoding",
    tags: ["url", "encode", "decode"],
    Component: UrlCodecTool
  },
  {
    id: "html",
    title: "HTML Escape",
    description: "Escape and unescape HTML entities",
    category: "Encoding",
    tags: ["html", "escape", "unescape", "entity"],
    Component: HtmlCodecTool
  },
  {
    id: "hash",
    title: "Hash Generator",
    description: "Generate SHA digests in browser with Web Crypto",
    category: "Security",
    tags: ["hash", "sha256", "sha1", "digest"],
    Component: HashTool
  },
  {
    id: "jwt",
    title: "JWT Decoder",
    description: "Decode JWT header/payload locally without signature verification",
    category: "Security",
    tags: ["jwt", "token", "decode", "base64url"],
    Component: JwtDecodeTool
  },
  {
    id: "timestamp",
    title: "Timestamp Converter",
    description: "Convert unix seconds/milliseconds with local and UTC datetime",
    category: "Time",
    tags: ["unix", "timestamp", "datetime", "utc"],
    Component: TimestampTool
  },
  {
    id: "cron",
    title: "Cron Scheduler",
    description: "Validate cron expressions, read schedule text, and preview next trigger times by timezone",
    category: "Time",
    tags: ["cron", "schedule", "timezone", "timer"],
    Component: CronTool
  },
  {
    id: "date-diff",
    title: "Date Difference",
    description: "Calculate duration between two datetime values",
    category: "Time",
    tags: ["date", "diff", "duration", "time"],
    Component: DateDiffTool
  },
  {
    id: "uuid",
    title: "UUID Generator",
    description: "Generate UUID v4 in batches",
    category: "Generation",
    tags: ["uuid", "guid", "random"],
    Component: UuidTool
  },
  {
    id: "random-string",
    title: "Random String",
    description: "Generate random strings for password/token use",
    category: "Generation",
    tags: ["random", "password", "token", "string"],
    Component: RandomStringTool
  },
  {
    id: "regex",
    title: "Regex Tester",
    description: "Test regex pattern/flags and inspect matches",
    category: "Text",
    tags: ["regex", "match", "pattern"],
    Component: RegexTool
  },
  {
    id: "diff",
    title: "Text Diff",
    description: "Compare two text blocks by line and highlight changes",
    category: "Text",
    tags: ["diff", "compare", "line"],
    Component: DiffTool
  },
  {
    id: "markdown",
    title: "Markdown Editor",
    description: "Edit and render CommonMark/GFM, tables, tasks, footnotes, math and HTML",
    category: "Text",
    tags: ["markdown", "gfm", "math", "preview"],
    Component: MarkdownTool
  },
  {
    id: "case",
    title: "Case Converter",
    description: "Convert camel/pascal/snake/kebab naming styles",
    category: "Text",
    tags: ["camel", "snake", "kebab", "pascal"],
    Component: CaseConverterTool
  },
  {
    id: "line",
    title: "Line Operations",
    description: "Sort, uniq, trim, reverse and clean blank lines",
    category: "Text",
    tags: ["line", "sort", "uniq", "trim"],
    Component: LineOpsTool
  },
  {
    id: "slugify",
    title: "Slug Generator",
    description: "Convert title text to URL-friendly slug",
    category: "Text",
    tags: ["slug", "url", "title", "seo"],
    Component: SlugifyTool
  },
  {
    id: "url-parser",
    title: "URL Parser",
    description: "Parse protocol, host, path and query params from URL",
    category: "Network",
    tags: ["url", "host", "query", "parser"],
    Component: UrlParserTool
  },
  {
    id: "api-request",
    title: "API Request",
    description: "Send HTTP requests with headers/auth/body via browser or proxy",
    category: "Network",
    tags: ["api", "http", "fetch", "proxy"],
    Component: ApiRequestTool
  },
  {
    id: "http-status",
    title: "HTTP Status Lookup",
    description: "Search common HTTP status codes by code or keyword",
    category: "Network",
    tags: ["http", "status", "response", "api"],
    Component: HttpStatusTool
  }
];
