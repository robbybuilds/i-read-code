#!/usr/bin/env node
/**
 * i-read-code — Zero-dependency terminal truecolor codeshape renderer
 *
 * Usage:
 *   pbpaste | node viewer/ireadcode.mjs
 *   node viewer/ireadcode.mjs examples/03-why-code-is-easier.md
 *   node viewer/ireadcode.mjs --shape raw-prose.txt
 *   node viewer/ireadcode.mjs --no-line-numbers file.md
 */

import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const ITALIC = '\x1b[3m';

const fg = (r, g, b) => `\x1b[38;2;${r};${g};${b}m`;
const bg = (r, g, b) => `\x1b[48;2;${r};${g};${b}m`;

const C = {
  text: fg(228, 228, 231),      // #e4e4e7
  heading: fg(244, 244, 245),   // #f4f4f5
  headingBg: bg(17, 22, 34),    // #111622
  gutter: fg(82, 82, 91),       // #52525b
  guide: fg(52, 52, 60),        // #34343c
  connector: fg(167, 139, 250), // #a78bfa (lavender)
  negation: fg(251, 113, 133),  // #fb7185 (coral pink)
  number: fg(245, 158, 11),     // #f59e0b (amber)
  string: fg(110, 231, 183),    // #6ee7b7 (mint green)
  aside: fg(113, 113, 122),     // #71717a (muted gray)
  action: fg(250, 250, 250),    // #fafafa
};

const NEGATIONS = new Set([
  'not', 'never', 'no', 'none', 'nothing', 'nowhere',
  "don't", "doesn't", "didn't", "won't", "can't", 'cannot',
  "shouldn't", "wouldn't", "couldn't", "mustn't", "isn't", "aren't", "wasn't", "weren't",
  'without', 'avoid', 'stop', 'only', 'except',
]);

const CONNECTORS = new Set([
  'and', 'or', 'so', 'but', 'because', 'if', 'unless',
  'while', 'when', 'then', 'yet', 'nor', 'instead', 'otherwise', 'since',
]);

/**
 * Auto-shape raw dense prose into codeshape lines (indent level + text).
 * Preserves headings, numbered steps, and blank lines.
 */
export function shapeProse(raw) {
  const output = [];
  const paragraphs = raw.replace(/\r\n/g, '\n').split(/\n\s*\n/);

  for (let p = 0; p < paragraphs.length; p++) {
    const para = paragraphs[p].trim();
    if (!para) continue;

    if (p > 0) output.push({ level: 0, text: '' });

    // Headings or already-structured lines stay intact
    if (para.startsWith('#') || para.includes('\n│') || para.includes('\n  ')) {
      for (const line of para.split('\n')) {
        output.push(parseExistingLine(line));
      }
      continue;
    }

    const flat = para.replace(/\s+/g, ' ');
    const sentences = flat.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) || [flat];

    for (const rawSentence of sentences) {
      const sentence = rawSentence.trim();
      if (!sentence) continue;

      // Split on parentheticals first so they become level+1 asides
      const parts = splitClauses(sentence);
      for (const part of parts) {
        output.push(part);
      }
    }
  }

  return output;
}

function splitClauses(sentence) {
  const lines = [];
  // Break at major clause boundaries while keeping quotes intact
  const tokenRegex = /("[^"]*"|`[^`]*`|\([^)]*\)|[^"`()]+)/g;
  const segments = sentence.match(tokenRegex) || [sentence];

  let current = '';
  let currentLevel = 0;

  const flush = () => {
    const trimmed = current.trim();
    if (trimmed) lines.push({ level: currentLevel, text: trimmed });
    current = '';
  };

  for (const seg of segments) {
    if (seg.startsWith('(') && seg.endsWith(')')) {
      flush();
      lines.push({ level: Math.min(currentLevel + 1, 3), text: seg });
      continue;
    }
    if (seg.startsWith('"') || seg.startsWith('`')) {
      current += seg;
      continue;
    }

    // Split plain text at clause connectors or colons/commas when line gets long
    const subParts = seg.split(/(?=,\s+|\s+(?:because|but|and|so|or|unless|while|when|if|instead)\b|:\s+)/i);
    for (const piece of subParts) {
      const cleaned = piece.replace(/^,\s*/, '').trim();
      if (!cleaned) continue;

      if (piece.startsWith(':')) {
        current += ':';
        flush();
        const rest = piece.slice(1).trim();
        if (rest) {
          currentLevel = 1;
          current = rest;
        }
        continue;
      }

      const startsConnector = /^(?:because|but|and|so|or|unless|while|when|if|instead)\b/i.test(cleaned);
      const startsComma = piece.startsWith(',');

      if ((startsConnector || (startsComma && current.length > 34)) && current.trim().length > 0) {
        if (startsComma) current = current.trimEnd() + ',';
        flush();
        currentLevel = startsConnector ? (currentLevel === 0 ? 1 : Math.min(currentLevel, 2)) : 1;
        current = cleaned;
      } else {
        current += (current && !current.endsWith(' ') ? ' ' : '') + cleaned;
      }
    }
  }

  flush();
  return lines;
}

export function parseExistingLine(line) {
  if (!line.trim()) return { level: 0, text: '' };

  // Handle `│ ` guide prefixes (from SKILL.md markdown)
  let rest = line;
  let level = 0;

  // Count leading spaces before numbered sub-guides or `│`
  const pipeMatches = rest.match(/^(?:\s*│\s*)+/);
  if (pipeMatches) {
    const prefix = pipeMatches[0];
    const pipes = (prefix.match(/│/g) || []).length;
    const trailingSpaces = prefix.slice(prefix.lastIndexOf('│') + 1).length;
    level = pipes + (trailingSpaces >= 3 ? 1 : 0);
    rest = rest.slice(prefix.length);
  } else {
    const leadSpaces = rest.match(/^ +/);
    if (leadSpaces) {
      level = Math.floor(leadSpaces[0].length / 2);
      rest = rest.slice(leadSpaces[0].length);
    }
  }

  // Strip markdown emphasis wrappers so colors render cleanly
  rest = rest
    .replace(/\*\*\(([^)]+)\)\*\*/g, '($1)')
    .replace(/\*\(([^)]+)\)\*/g, '($1)')
    .replace(/\*\*([^*]+)\*\*/g, '$1');

  return { level, text: rest.trimEnd() };
}

function colorizeInline(text) {
  if (!text) return '';

  // Heading line
  if (/^#{1,6}\s+/.test(text)) {
    const match = text.match(/^(#{1,6})(\s+)(.*)$/);
    return `${C.connector}${BOLD}${match[1]}${RESET}${C.headingBg}${C.heading}${BOLD}${match[2]}${match[3]}${RESET}`;
  }

  // Entire line is a parenthetical aside
  if (/^\([^)]+\)$/.test(text.trim())) {
    return `${C.aside}${ITALIC}${text}${RESET}`;
  }

  // Tokenize preserving strings, backtick code, parentheticals, numbers, words, punctuation
  const tokenPattern = /("[^"]*"|`[^`]*`|\([^)]*\)|\b\d+(?:[.:/-]\d+)*(?:%|px|ms|s|m|min|mins|hr|hrs|h|k|mb|gb)?\b|[A-Za-z]+'[A-Za-z]+|[A-Za-z]+|[^A-Za-z0-9"`()]+)/gi;
  const tokens = text.match(tokenPattern) || [text];

  return tokens.map((tok) => {
    if ((tok.startsWith('"') && tok.endsWith('"')) || (tok.startsWith('`') && tok.endsWith('`'))) {
      return `${C.string}${tok}${RESET}`;
    }
    if (tok.startsWith('(') && tok.endsWith(')')) {
      return `${C.aside}${ITALIC}${tok}${RESET}`;
    }
    if (/^\d/.test(tok)) {
      return `${C.number}${tok}${RESET}`;
    }
    const lower = tok.toLowerCase();
    if (NEGATIONS.has(lower)) {
      return `${C.negation}${BOLD}${tok}${RESET}`;
    }
    if (CONNECTORS.has(lower)) {
      return `${C.connector}${tok}${RESET}`;
    }
    return `${C.text}${tok}${RESET}`;
  }).join('');
}

export function renderTerminal(input, { shape = false, lineNumbers = true } = {}) {
  const lines = shape
    ? shapeProse(input)
    : input.replace(/\r\n/g, '\n').split('\n').map(parseExistingLine);

  // Drop trailing empty lines
  while (lines.length > 0 && lines[lines.length - 1].text === '') lines.pop();

  const width = String(lines.length).length;
  const rendered = [];

  for (let i = 0; i < lines.length; i++) {
    const { level, text } = lines[i];
    const isHeading = /^#{1,6}\s+/.test(text);
    const numStr = lineNumbers
      ? `${C.gutter}${String(i + 1).padStart(width, ' ')}  ${RESET}`
      : '';

    if (!text) {
      rendered.push(numStr);
      continue;
    }

    let guides = '';
    for (let g = 0; g < level; g++) {
      guides += `${C.guide}│ ${RESET}`;
    }

    if (isHeading) {
      const content = colorizeInline(text);
      const gutter = lineNumbers
        ? `${C.headingBg}${C.gutter}${String(i + 1).padStart(width, ' ')}  ${RESET}`
        : '';
      rendered.push(`${gutter}${C.headingBg}${content}${RESET}`);
    } else {
      rendered.push(`${numStr}${guides}${colorizeInline(text)}`);
    }
  }

  return rendered.join('\n') + '\n';
}

// CLI execution
const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const args = process.argv.slice(2);
  let shape = false;
  let lineNumbers = true;
  let filePath = null;

  for (const arg of args) {
    if (arg === '--shape' || arg === '-s') shape = true;
    else if (arg === '--no-line-numbers' || arg === '-n') lineNumbers = false;
    else if (arg === '--help' || arg === '-h') {
      console.log(`i-read-code — render text in dark-mode codeshape syntax colors

Usage:
  pbpaste | node viewer/ireadcode.mjs
  node viewer/ireadcode.mjs <file>
  node viewer/ireadcode.mjs --shape <file>   Auto-split raw prose into indented clauses
  node viewer/ireadcode.mjs -n <file>        Hide line numbers`);
      process.exit(0);
    } else {
      filePath = arg;
    }
  }

  const input = filePath
    ? fs.readFileSync(filePath, 'utf8')
    : fs.readFileSync(0, 'utf8');

  process.stdout.write(renderTerminal(input, { shape, lineNumbers }));
}
