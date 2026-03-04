"use client";

import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeHighlight from "rehype-highlight";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";

const DEFAULT_MARKDOWN = `# Markdown Editor

This tool renders **CommonMark + GFM + Math + HTML** in real time.

## 1. Text styles
- **Bold**
- *Italic*
- ~~Strikethrough~~
- \`Inline code\`
- [Link](https://example.com)
- <https://example.com>

## 2. Lists
1. Ordered item
2. Another item
   - Nested unordered
   - [x] Task done
   - [ ] Task todo

## 3. Quote and rule
> Markdown preview supports nested blocks.
>
> - inside quote list

---

## 4. Table
| Name | Type | Value |
| --- | --- | ---: |
| alpha | string | hello |
| beta | number | 42 |

## 5. Code blocks
\`\`\`ts
type User = { id: number; name: string };
const user: User = { id: 1, name: "dev-tools" };
console.log(user);
\`\`\`

## 6. Math
Inline formula: $E = mc^2$

Block formula:
$$
\\int_0^1 x^2 dx = \\frac{1}{3}
$$

## 7. Footnote
Here is a footnote reference.[^1]

[^1]: Footnote content rendered by GFM.

## 8. HTML
<details>
  <summary>Native HTML block (toggleable)</summary>
  <p>If HTML rendering is disabled, this part will be shown as plain text.</p>
</details>
`;

export function MarkdownTool() {
  const [markdown, setMarkdown] = useState(DEFAULT_MARKDOWN);
  const [allowHtml, setAllowHtml] = useState(true);
  const [wrapLines, setWrapLines] = useState(true);

  const rehypePlugins = useMemo(
    () => (allowHtml ? [rehypeRaw, rehypeKatex, rehypeHighlight] : [rehypeKatex, rehypeHighlight]),
    [allowHtml]
  );

  const status = `${markdown.length} chars`;

  return (
    <div>
      <div className="actions">
        <button type="button" className="btn primary" onClick={() => setMarkdown(DEFAULT_MARKDOWN)}>
          Load sample
        </button>
        <button type="button" className="btn" onClick={() => setMarkdown("")}>
          Clear
        </button>
      </div>

      <div className="meta-row">
        <label className="chip markdown-chip">
          <input
            type="checkbox"
            checked={allowHtml}
            onChange={(event) => setAllowHtml(event.target.checked)}
          />
          Render HTML
        </label>
        <label className="chip markdown-chip">
          <input
            type="checkbox"
            checked={wrapLines}
            onChange={(event) => setWrapLines(event.target.checked)}
          />
          Soft wrap
        </label>
        <span className="chip">GFM / Math / Footnote / Table / Task List</span>
      </div>

      <div className="work-grid markdown-tool-grid">
        <div className="field">
          <label>Markdown</label>
          <textarea
            className={`textarea mono markdown-input ${wrapLines ? "" : "no-wrap"}`}
            value={markdown}
            onChange={(event) => setMarkdown(event.target.value)}
            spellCheck={false}
            placeholder="Input markdown here..."
          />
        </div>
        <div className="field">
          <label>Preview</label>
          <div className="markdown-preview-shell">
            <article className="markdown-preview">
              <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks, remarkMath]} rehypePlugins={rehypePlugins}>
                {markdown || "*No markdown input*"}
              </ReactMarkdown>
            </article>
          </div>
        </div>
      </div>

      <div className="status ok">{status}</div>
    </div>
  );
}
