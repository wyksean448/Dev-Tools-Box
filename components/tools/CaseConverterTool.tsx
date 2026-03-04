"use client";

import { useMemo, useState } from "react";
import { toCamelCase, toKebabCase, toPascalCase, toSnakeCase } from "@/lib/text-utils";

export function CaseConverterTool() {
  const [input, setInput] = useState("hello world_exampleName");

  const output = useMemo(() => {
    return {
      lower: input.toLowerCase(),
      upper: input.toUpperCase(),
      camel: toCamelCase(input),
      pascal: toPascalCase(input),
      snake: toSnakeCase(input),
      kebab: toKebabCase(input),
      constant: toSnakeCase(input).toUpperCase()
    };
  }, [input]);

  return (
    <div>
      <div className="field">
        <label>输入文本</label>
        <textarea className="textarea mono" value={input} onChange={(event) => setInput(event.target.value)} />
      </div>

      <div className="work-grid">
        <ReadonlyItem label="lowercase" value={output.lower} />
        <ReadonlyItem label="UPPERCASE" value={output.upper} />
        <ReadonlyItem label="camelCase" value={output.camel} />
        <ReadonlyItem label="PascalCase" value={output.pascal} />
        <ReadonlyItem label="snake_case" value={output.snake} />
        <ReadonlyItem label="kebab-case" value={output.kebab} />
        <ReadonlyItem label="CONSTANT_CASE" value={output.constant} />
      </div>
    </div>
  );
}

function ReadonlyItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input className="input mono" value={value} readOnly />
    </div>
  );
}
