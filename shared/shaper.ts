export type TokenKind =
  | "plain"
  | "hash"
  | "heading"
  | "connector"
  | "negation"
  | "number"
  | "code"
  | "string"
  | "aside"
  | "bold"
  | "link"
  | "marker";

export interface CodeToken {
  kind: TokenKind;
  text: string;
  href?: string;
}

export interface ShapedLine {
  level: number;
  isHeading: boolean;
  isBlank: boolean;
  tokens: CodeToken[];
}

export type MessageBlock =
  | { type: "markdown"; raw: string }
  | { type: "codeshape"; lines: ShapedLine[] };

const NEGATIONS = new Set([
  "not",
  "never",
  "no",
  "none",
  "nothing",
  "nobody",
  "nowhere",
  "cannot",
  "don't",
  "doesn't",
  "didn't",
  "won't",
  "can't",
  "shouldn't",
  "wouldn't",
  "couldn't",
  "mustn't",
  "isn't",
  "aren't",
  "wasn't",
  "weren't",
  "without",
  "avoid",
  "stop",
  "only",
  "except",
]);

const SUBORDINATORS = new Set([
  "because",
  "since",
  "although",
  "though",
  "while",
  "whereas",
  "unless",
  "if",
  "when",
  "whenever",
]);

const COORDINATORS = new Set([
  "and",
  "but",
  "or",
  "so",
  "yet",
  "nor",
  "then",
  "instead",
  "otherwise",
  "however",
  "therefore",
]);

const CONNECTORS = new Set([...SUBORDINATORS, ...COORDINATORS]);

const ABBREVIATIONS = new Set([
  "dr",
  "mr",
  "mrs",
  "ms",
  "prof",
  "sr",
  "jr",
  "vs",
  "etc",
  "e.g",
  "i.e",
  "u.s",
  "u.k",
  "a.m",
  "p.m",
  "jan",
  "feb",
  "mar",
  "apr",
  "jun",
  "jul",
  "aug",
  "sep",
  "sept",
  "oct",
  "nov",
  "dec",
  "st",
  "no",
  "fig",
]);

const SOFT_WRAP_WORDS = new Set([
  "that",
  "to",
  "of",
  "in",
  "on",
  "for",
  "with",
  "about",
  "from",
  "into",
  "by",
  "as",
  "than",
  "like",
]);

export const WIDTH_CHARS: Record<"narrow" | "normal" | "wide", number> = {
  narrow: 44,
  normal: 62,
  wide: 82,
};

/**
 * Split raw assistant markdown into passthrough markdown blocks (fenced code blocks
 * and tables) and codeshape prose blocks.
 */
export function splitMessageBlocks(
  raw: string,
  lineWidth: "narrow" | "normal" | "wide" = "normal",
): MessageBlock[] {
  const normalized = raw.replace(/\r\n/g, "\n");
  const rawLines = normalized.split("\n");
  const blocks: MessageBlock[] = [];

  let proseBuf: string[] = [];
  let mdBuf: string[] = [];
  let inFence = false;
  let fenceChar = "";
  let fenceLen = 0;

  const flushProse = () => {
    const joined = proseBuf.join("\n").trim();
    proseBuf = [];
    if (!joined) return;
    const lines = shapeProseBlock(joined, WIDTH_CHARS[lineWidth]);
    if (lines.length > 0) {
      blocks.push({ type: "codeshape", lines });
    }
  };

  const flushMd = () => {
    const joined = mdBuf.join("\n");
    mdBuf = [];
    if (!joined.trim()) return;
    blocks.push({ type: "markdown", raw: joined });
  };

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);

    if (inFence) {
      mdBuf.push(line);
      if (
        fenceMatch &&
        fenceMatch[1][0] === fenceChar &&
        fenceMatch[1].length >= fenceLen &&
        line.trim().length === fenceMatch[1].length
      ) {
        inFence = false;
        flushMd();
      }
      continue;
    }

    if (fenceMatch) {
      flushProse();
      inFence = true;
      fenceChar = fenceMatch[1][0];
      fenceLen = fenceMatch[1].length;
      mdBuf.push(line);
      continue;
    }

    // Detect GFM tables (header row + separator row `| --- |`) and pass through natively
    const nextLine = rawLines[i + 1];
    if (
      line.includes("|") &&
      nextLine !== undefined &&
      /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(nextLine)
    ) {
      flushProse();
      const tableLines: string[] = [line, nextLine];
      i += 2;
      while (i < rawLines.length && rawLines[i].includes("|") && rawLines[i].trim() !== "") {
        tableLines.push(rawLines[i]);
        i++;
      }
      i--; // outer loop increments
      blocks.push({ type: "markdown", raw: tableLines.join("\n") });
      continue;
    }

    proseBuf.push(line);
  }

  if (inFence) {
    flushMd();
  }
  flushProse();

  return blocks;
}

interface RawShapedLine {
  level: number;
  text: string;
}

function shapeProseBlock(text: string, maxChars: number): ShapedLine[] {
  const paragraphs = text.split(/\n\s*\n/);
  const shaped: RawShapedLine[] = [];

  for (let p = 0; p < paragraphs.length; p++) {
    const para = paragraphs[p];
    if (!para.trim()) continue;
    if (shaped.length > 0) {
      shaped.push({ level: 0, text: "" });
    }

    const lines = para.split("\n");
    const hasExplicitStructure =
      lines.length > 1 &&
      lines.some(
        (l) =>
          /^\s*│/.test(l) ||
          /^\s*(?:#{1,6}\s+|[-*+]\s+|\d+\.\s+)/.test(l) ||
          /  $/.test(l) ||
          /^ {2,}\S/.test(l),
      );

    if (hasExplicitStructure || lines.every((l) => l.trim().length <= maxChars)) {
      for (const line of lines) {
        const parsed = parseStructuredLine(line);
        if (!parsed.text) {
          shaped.push({ level: 0, text: "" });
          continue;
        }
        if (/^#{1,6}\s+/.test(parsed.text)) {
          shaped.push(parsed);
        } else if (parsed.text.length > maxChars + 14) {
          const split = splitIntoClauses(parsed.text, parsed.level, maxChars);
          shaped.push(...split);
        } else {
          shaped.push(parsed);
        }
      }
    } else {
      // Dense paragraph: join lines and break into sentences + indented clauses
      const flat = lines
        .map((l) => l.trim())
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ");
      if (/^#{1,6}\s+/.test(flat)) {
        shaped.push({ level: 0, text: flat });
      } else {
        const sentences = splitSentences(flat);
        for (const sentence of sentences) {
          shaped.push(...splitIntoClauses(sentence, 0, maxChars));
        }
      }
    }
  }

  // Drop leading/trailing blanks
  while (shaped.length > 0 && shaped[0].text === "") shaped.shift();
  while (shaped.length > 0 && shaped[shaped.length - 1].text === "") shaped.pop();

  return shaped.map((line) => {
    if (!line.text) {
      return { level: 0, isHeading: false, isBlank: true, tokens: [] };
    }
    const isHeading = /^#{1,6}\s+/.test(line.text);
    return {
      level: isHeading ? 0 : Math.min(line.level, 3),
      isHeading,
      isBlank: false,
      tokens: tokenizeLine(line.text),
    };
  });
}

function parseStructuredLine(rawLine: string): RawShapedLine {
  const trimmedEnd = rawLine.trimEnd();
  if (!trimmedEnd.trim()) return { level: 0, text: "" };

  let rest = trimmedEnd;
  let level = 0;

  // Handle `│ ` guide lines from SKILL.md
  const pipeMatch = rest.match(/^(?:\s*│\s*)+/);
  if (pipeMatch) {
    const prefix = pipeMatch[0];
    const pipes = (prefix.match(/│/g) || []).length;
    const tail = prefix.slice(prefix.lastIndexOf("│") + 1).length;
    level = pipes + (tail >= 3 ? 1 : 0);
    rest = rest.slice(prefix.length);
  } else if (/^\s*>\s*/.test(rest)) {
    const quoteMatch = rest.match(/^(?:\s*>\s*)+/)!;
    level = Math.min((quoteMatch[0].match(/>/g) || []).length, 3);
    rest = rest.slice(quoteMatch[0].length);
  } else {
    const lead = rest.match(/^ +/);
    if (lead) {
      level = Math.min(Math.floor(lead[0].length / 2), 3);
      rest = rest.slice(lead[0].length);
    }
  }

  // Strip horizontal rule lines cleanly
  if (/^[-*_]{3,}$/.test(rest.trim())) {
    return { level: 0, text: "" };
  }

  return { level, text: rest.trim() };
}

function splitSentences(text: string): string[] {
  const result: string[] = [];
  let start = 0;
  let inBacktick = false;
  let inQuote = false;
  let parenDepth = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "`") {
      inBacktick = !inBacktick;
      continue;
    }
    if (inBacktick) continue;
    if (ch === '"') {
      inQuote = !inQuote;
      continue;
    }
    if (inQuote) continue;
    if (ch === "(") {
      parenDepth++;
      continue;
    }
    if (ch === ")" && parenDepth > 0) {
      parenDepth--;
      continue;
    }
    if (parenDepth > 0) continue;

    if (ch === "." || ch === "!" || ch === "?") {
      let end = i + 1;
      while (end < text.length && (text[end] === "." || text[end] === '"' || text[end] === ")")) {
        end++;
      }
      if (end < text.length && text[end] === " ") {
        const nextChar = text[end + 1];
        const prevWordMatch = text.slice(start, i).match(/([A-Za-z.]+)$/);
        const prevWord = prevWordMatch ? prevWordMatch[1].toLowerCase() : "";
        const isAbbrev =
          ch === "." &&
          (ABBREVIATIONS.has(prevWord) || (prevWord.length === 1 && /[a-z]/.test(prevWord)));

        if (!isAbbrev && nextChar && /[A-Z0-9`"*[]/.test(nextChar)) {
          const piece = text.slice(start, end).trim();
          if (piece) result.push(piece);
          start = end + 1;
          i = end;
        }
      }
    }
  }

  const tail = text.slice(start).trim();
  if (tail) result.push(tail);
  return result;
}

function splitIntoClauses(sentence: string, baseLevel: number, maxChars: number): RawShapedLine[] {
  const out: RawShapedLine[] = [];

  // Keep markdown links, inline code, quoted strings, and balanced parentheticals atomic
  const segPattern = /(\[[^\]]+\]\([^)]+\)|`[^`]+`|"[^"]+"|\([^)]+\)|[^[`"()]+)/g;
  const segments = sentence.match(segPattern) || [sentence];

  let current = "";
  let level = baseLevel;

  const flush = () => {
    const t = current.trim();
    if (!t) {
      current = "";
      return;
    }
    if (t.length > maxChars) {
      out.push(...softWrap(t, level, maxChars));
    } else {
      out.push({ level, text: t });
    }
    current = "";
  };

  for (const seg of segments) {
    // Pull longer balanced parentheticals onto their own deeper aside line
    if (seg.startsWith("(") && seg.endsWith(")") && seg.length >= 14) {
      flush();
      out.push({ level: Math.min(Math.max(level, baseLevel) + 1, 3), text: seg });
      continue;
    }

    if (
      seg.startsWith("[") ||
      seg.startsWith("`") ||
      seg.startsWith('"') ||
      seg.startsWith("(")
    ) {
      current += seg;
      continue;
    }

    // Split plain prose at clause boundaries
    const pieces = seg.split(
      /(?=,\s+|\s+(?:because|since|although|though|while|unless|until|if|when|and|but|or|so|yet|nor|instead|however|therefore)\b|:\s+|;\s+|\s+—\s+)/i,
    );

    for (const rawPiece of pieces) {
      const piece = rawPiece;
      if (!piece.trim()) continue;

      if (piece.startsWith(":") || piece.startsWith(";")) {
        const punct = piece[0];
        const after = piece.slice(1).trim();
        current = current.trimEnd() + punct;
        if (after && current.length >= 14) {
          flush();
          level = Math.min(baseLevel + 1, 2);
          current = after;
        } else if (after) {
          current += " " + after;
        }
        continue;
      }

      const startsComma = piece.startsWith(",");
      const startsDash = /^\s*—/.test(piece);
      const cleaned = piece.replace(/^[,—]\s*/, "").trim();
      if (!cleaned) continue;

      const firstWord = (cleaned.match(/^[A-Za-z]+/)?.[0] ?? "").toLowerCase();
      const isSub = SUBORDINATORS.has(firstWord);
      const isCoord = COORDINATORS.has(firstWord);

      const minBefore = isSub ? 14 : isCoord ? 20 : 22;
      const shouldBreak =
        current.trim().length >= minBefore && (isSub || isCoord || startsComma || startsDash);

      if (shouldBreak) {
        if (startsComma) current = current.trimEnd() + ",";
        flush();
        if (isSub) {
          level = Math.min(Math.max(level, baseLevel) + 1, 2);
        } else {
          level = Math.min(baseLevel + 1, 2);
        }
        current = cleaned;
      } else {
        if (startsComma) {
          current = current.trimEnd() + ", " + cleaned;
        } else if (startsDash) {
          current = current.trimEnd() + " — " + cleaned;
        } else {
          current += (current && !current.endsWith(" ") ? " " : "") + cleaned;
        }
      }
    }
  }

  flush();

  // Merge tiny trailing orphan fragments (< 10 chars) into the line above
  for (let i = out.length - 1; i > 0; i--) {
    const t = out[i].text;
    if (/^[.,;:!?]+$/.test(t)) {
      // Attach bare punctuation cleanly without a space (to the non-aside line above if possible)
      const targetIdx = i > 1 && out[i - 1].text.startsWith("(") ? i - 2 : i - 1;
      out[targetIdx].text = `${out[targetIdx].text}${t}`;
      out.splice(i, 1);
      continue;
    }
    if (
      t.length < 10 &&
      !t.startsWith("(") &&
      !out[i - 1].text.startsWith("(") &&
      out[i - 1].text.length + t.length + 1 <= maxChars + 8
    ) {
      out[i - 1].text = `${out[i - 1].text} ${t}`;
      out.splice(i, 1);
    }
  }

  return out;
}

function softWrap(text: string, level: number, maxChars: number): RawShapedLine[] {
  const limit = Math.max(28, maxChars - level * 2);
  if (text.length <= limit) return [{ level, text }];

  const result: RawShapedLine[] = [];
  let remaining = text;
  let currentLevel = level;

  while (remaining.length > limit) {
    const window = remaining.slice(0, limit);
    let breakAt = window.lastIndexOf(" ");
    if (breakAt < 12) {
      breakAt = remaining.indexOf(" ", limit);
      if (breakAt === -1) break;
    } else {
      // Prefer breaking right before a soft preposition/word near the end of the window
      const words = window.split(" ");
      let charPos = 0;
      let preferred = -1;
      for (let i = 0; i < words.length; i++) {
        if (
          i > 1 &&
          charPos >= limit * 0.55 &&
          SOFT_WRAP_WORDS.has(words[i].toLowerCase())
        ) {
          preferred = charPos - 1;
        }
        charPos += words[i].length + 1;
      }
      if (preferred > 12) breakAt = preferred;
    }

    result.push({ level: currentLevel, text: remaining.slice(0, breakAt).trimEnd() });
    remaining = remaining.slice(breakAt + 1).trimStart();
    currentLevel = Math.min(level + 1, 3);
  }

  if (remaining) {
    result.push({ level: currentLevel, text: remaining });
  }
  return result;
}

function tokenizeLine(text: string): CodeToken[] {
  // Heading line (`# Title`)
  const headingMatch = text.match(/^(#{1,6})(\s+)(.*)$/);
  if (headingMatch) {
    const headingBody = stripInlineMd(headingMatch[3]);
    return [
      { kind: "hash", text: headingMatch[1] },
      { kind: "plain", text: headingMatch[2] },
      { kind: "heading", text: headingBody },
    ];
  }

  // Whole-line aside `(keywords, names, numbers)` or `*(takes 3 min)*`
  const asideLine = text.match(/^\*?(\([^)]+\))\*?$/);
  if (asideLine) {
    return [{ kind: "aside", text: asideLine[1] }];
  }

  const tokens: CodeToken[] = [];
  let rest = text;

  // Leading numbered step `1. ` or bullet `- ` / `* `
  const markerMatch = rest.match(/^(\d+\.|[-*+])(\s+)/);
  if (markerMatch) {
    tokens.push({
      kind: /^\d/.test(markerMatch[1]) ? "number" : "marker",
      text: markerMatch[1],
    });
    tokens.push({ kind: "plain", text: markerMatch[2] });
    rest = rest.slice(markerMatch[0].length);
  }

  // Tokenize markdown links, inline code, bold spans, italic asides, quotes, numbers, words
  const pattern =
    /(\[([^\]]+)\]\(([^)]+)\)|`[^`]+`|\*\*([^*]+)\*\*|\*\(([^)]+)\)\*|"[^"]+"|\([^)]+\)|https?:\/\/[^\s)]+|\b\d+(?:[.:/-]\d+)*(?:%|px|ms|s|min|mins|hr|hrs|h|k|mb|gb)?\b|[A-Za-z]+'[A-Za-z]+|[A-Za-z]+|[^A-Za-z0-9`"*[\]()]+)/gi;

  let match: RegExpExecArray | null;
  while ((match = pattern.exec(rest)) !== null) {
    const raw = match[0];

    if (match[2] !== undefined && match[3] !== undefined) {
      // Markdown link [label](url)
      tokens.push({ kind: "link", text: match[2], href: match[3] });
      continue;
    }

    if (raw.startsWith("`") && raw.endsWith("`")) {
      tokens.push({ kind: "code", text: raw.slice(1, -1) });
      continue;
    }

    if (match[4] !== undefined) {
      // Bold **...** -> check if negation inside bold, else crisp bold
      const inner = match[4];
      const innerTokens = tokenizePlainSpan(inner, true);
      tokens.push(...innerTokens);
      continue;
    }

    if (match[5] !== undefined) {
      tokens.push({ kind: "aside", text: `(${match[5]})` });
      continue;
    }

    if (raw.startsWith('"') && raw.endsWith('"')) {
      tokens.push({ kind: "string", text: raw });
      continue;
    }

    if (raw.startsWith("(") && raw.endsWith(")")) {
      tokens.push({ kind: "aside", text: raw });
      continue;
    }

    if (/^https?:\/\//i.test(raw)) {
      tokens.push({ kind: "link", text: raw, href: raw });
      continue;
    }

    tokens.push(...tokenizePlainSpan(raw, false));
  }

  return tokens;
}

function tokenizePlainSpan(span: string, isBold: boolean): CodeToken[] {
  const parts =
    span.match(
      /(\b\d+(?:[.:/-]\d+)*(?:%|px|ms|s|min|mins|hr|hrs|h|k|mb|gb)?\b|[A-Za-z]+'[A-Za-z]+|[A-Za-z]+|[^A-Za-z0-9]+)/gi,
    ) || [span];

  return parts.map((part) => {
    if (/^\d/.test(part)) {
      return { kind: "number", text: part };
    }
    const lower = part.toLowerCase();
    if (NEGATIONS.has(lower)) {
      return { kind: "negation", text: part };
    }
    if (CONNECTORS.has(lower)) {
      return { kind: "connector", text: part };
    }
    return { kind: isBold ? "bold" : "plain", text: part };
  });
}

function stripInlineMd(str: string): string {
  return str
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1");
}
