export interface CodeToken {
  text: string;
  className: string;
}

const KEYWORD_RE = /^(const|console\.log|console)\b/;
const STRING_RE = /^"[^"]*"/;
const IDENTIFIER_RE = /^[a-zA-Z_$][a-zA-Z0-9_$]*/;

// Purpose-built for the one fixed code snippet this hero types — not a
// general-purpose JS tokenizer, so it only needs to recognize what actually
// appears in that string.
export function tokenizeCode(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let i = 0;
  while (i < code.length) {
    const rest = code.slice(i);

    const stringMatch = STRING_RE.exec(rest);
    if (stringMatch) {
      tokens.push({ text: stringMatch[0], className: 'text-emerald-400' });
      i += stringMatch[0].length;
      continue;
    }

    const keywordMatch = KEYWORD_RE.exec(rest);
    if (keywordMatch) {
      tokens.push({ text: keywordMatch[0], className: 'text-accent' });
      i += keywordMatch[0].length;
      continue;
    }

    const identifierMatch = IDENTIFIER_RE.exec(rest);
    if (identifierMatch) {
      tokens.push({ text: identifierMatch[0], className: 'text-fg' });
      i += identifierMatch[0].length;
      continue;
    }

    tokens.push({ text: rest[0] as string, className: 'text-fg-muted' });
    i += 1;
  }
  return tokens;
}
