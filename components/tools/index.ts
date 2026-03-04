import { ToolDefinition } from "@/components/tools/types";
import { ApiRequestTool } from "@/components/tools/ApiRequestTool";
import { Base64Tool } from "@/components/tools/Base64Tool";
import { CaseConverterTool } from "@/components/tools/CaseConverterTool";
import { DateDiffTool } from "@/components/tools/DateDiffTool";
import { DiffTool } from "@/components/tools/DiffTool";
import { HashTool } from "@/components/tools/HashTool";
import { HtmlCodecTool } from "@/components/tools/HtmlCodecTool";
import { HttpStatusTool } from "@/components/tools/HttpStatusTool";
import { JsonTool } from "@/components/tools/JsonTool";
import { JwtDecodeTool } from "@/components/tools/JwtDecodeTool";
import { LineOpsTool } from "@/components/tools/LineOpsTool";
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
    title: "JSON 处理器",
    description: "JSON 格式化、压缩、校验与序列化/反序列化",
    category: "数据",
    tags: ["json", "format", "validate", "serialize"],
    Component: JsonTool
  },
  {
    id: "query",
    title: "QueryString 工具",
    description: "QueryString 与 JSON 对象互转",
    category: "数据",
    tags: ["query", "params", "url", "json"],
    Component: QueryTool
  },
  {
    id: "base-converter",
    title: "进制转换器",
    description: "2-36 进制整数互转（支持大整数）",
    category: "数据",
    tags: ["binary", "hex", "decimal", "bigint"],
    Component: NumberBaseTool
  },
  {
    id: "text-stats",
    title: "文本统计",
    description: "统计字符、行数、字节数、单词数等指标",
    category: "数据",
    tags: ["text", "count", "bytes", "lines"],
    Component: TextStatsTool
  },
  {
    id: "base64",
    title: "Base64 编解码",
    description: "UTF-8 文本与 Base64 互转，支持 Base64URL 输入",
    category: "编码",
    tags: ["base64", "encode", "decode", "utf8"],
    Component: Base64Tool
  },
  {
    id: "url",
    title: "URL 编解码",
    description: "encodeURIComponent / decodeURIComponent 快速处理",
    category: "编码",
    tags: ["url", "encode", "decode"],
    Component: UrlCodecTool
  },
  {
    id: "html",
    title: "HTML 转义",
    description: "HTML 实体转义与反转义",
    category: "编码",
    tags: ["html", "escape", "unescape", "entity"],
    Component: HtmlCodecTool
  },
  {
    id: "hash",
    title: "哈希生成器",
    description: "使用 Web Crypto 生成 SHA 系列摘要",
    category: "安全",
    tags: ["hash", "sha256", "sha1", "digest"],
    Component: HashTool
  },
  {
    id: "jwt",
    title: "JWT 解析器",
    description: "本地解析 JWT Header/Payload（不验签）",
    category: "安全",
    tags: ["jwt", "token", "decode", "base64url"],
    Component: JwtDecodeTool
  },
  {
    id: "timestamp",
    title: "时间戳转换",
    description: "Unix 秒/毫秒与本地时间、UTC 时间互转",
    category: "时间",
    tags: ["unix", "timestamp", "datetime", "utc"],
    Component: TimestampTool
  },
  {
    id: "date-diff",
    title: "日期差值计算",
    description: "计算两个时间点之间的毫秒/分钟/小时/天差值",
    category: "时间",
    tags: ["date", "diff", "duration", "time"],
    Component: DateDiffTool
  },
  {
    id: "uuid",
    title: "UUID 生成器",
    description: "批量生成 UUID v4，支持大写输出",
    category: "生成",
    tags: ["uuid", "guid", "random"],
    Component: UuidTool
  },
  {
    id: "random-string",
    title: "随机字符串",
    description: "按长度和字符集生成密码/token/随机串",
    category: "生成",
    tags: ["random", "password", "token", "string"],
    Component: RandomStringTool
  },
  {
    id: "regex",
    title: "正则测试器",
    description: "在线测试 pattern/flags，并查看匹配详情",
    category: "文本",
    tags: ["regex", "match", "pattern"],
    Component: RegexTool
  },
  {
    id: "diff",
    title: "文本 Diff 对比",
    description: "按行比较两个文本内容并高亮新增/删除",
    category: "文本",
    tags: ["diff", "compare", "line"],
    Component: DiffTool
  },
  {
    id: "case",
    title: "命名风格转换",
    description: "camelCase、PascalCase、snake_case、kebab-case 互转",
    category: "文本",
    tags: ["camel", "snake", "kebab", "pascal"],
    Component: CaseConverterTool
  },
  {
    id: "line",
    title: "行文本处理",
    description: "排序、去重、裁剪、反转和空行清理",
    category: "文本",
    tags: ["line", "sort", "uniq", "trim"],
    Component: LineOpsTool
  },
  {
    id: "slugify",
    title: "Slug 生成器",
    description: "将标题文本转换为 URL 友好的 slug",
    category: "文本",
    tags: ["slug", "url", "title", "seo"],
    Component: SlugifyTool
  },
  {
    id: "url-parser",
    title: "URL 结构解析",
    description: "拆解 URL 的协议、域名、路径与 Query 参数",
    category: "网络",
    tags: ["url", "host", "query", "parser"],
    Component: UrlParserTool
  },
  {
    id: "api-request",
    title: "API 调用工具",
    description: "支持浏览器直连与服务端代理，含 Header/Auth/Body 配置",
    category: "网络",
    tags: ["api", "http", "fetch", "proxy"],
    Component: ApiRequestTool
  },
  {
    id: "http-status",
    title: "HTTP 状态码查询",
    description: "通过状态码或关键字查询常见 HTTP 响应语义",
    category: "网络",
    tags: ["http", "status", "response", "api"],
    Component: HttpStatusTool
  }
];
