export type DiffLineType = "same" | "add" | "remove";

export interface DiffLine {
  type: DiffLineType;
  text: string;
}

export interface DiffResult {
  lines: DiffLine[];
  added: number;
  removed: number;
  unchanged: number;
}

export function diffByLines(leftText: string, rightText: string): DiffResult {
  const left = leftText.replace(/\r\n/g, "\n").split("\n");
  const right = rightText.replace(/\r\n/g, "\n").split("\n");
  const n = left.length;
  const m = right.length;

  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));

  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      if (left[i] === right[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  let i = 0;
  let j = 0;
  const lines: DiffLine[] = [];
  let added = 0;
  let removed = 0;
  let unchanged = 0;

  while (i < n && j < m) {
    if (left[i] === right[j]) {
      lines.push({ type: "same", text: left[i] });
      unchanged += 1;
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({ type: "remove", text: left[i] });
      removed += 1;
      i += 1;
    } else {
      lines.push({ type: "add", text: right[j] });
      added += 1;
      j += 1;
    }
  }

  while (i < n) {
    lines.push({ type: "remove", text: left[i] });
    removed += 1;
    i += 1;
  }

  while (j < m) {
    lines.push({ type: "add", text: right[j] });
    added += 1;
    j += 1;
  }

  return { lines, added, removed, unchanged };
}
