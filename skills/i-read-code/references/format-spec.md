# i-read-code Format Specification

This reference documents the exact visual grammar shared by:
- `skills/i-read-code/SKILL.md` (plain Markdown for AI chat & coding agents)
- `viewer/index.html` (browser dark-mode codeshape renderer)
- `viewer/ireadcode.mjs` (terminal truecolor ANSI renderer)

## Line & indentation structure

1. **Section heading:** `# Title`
   - Sits at column 0.
   - In the viewer, rendered on a subtle highlighted row with a lavender `#`.
2. **Main statement:** column 0 (`0` indent).
   - One complete claim, action, or numbered step per line.
3. **Subordinate clause (level 1):** `│ ` (or 2 spaces in raw text).
   - Starts with a connector (`and`, `or`, `so`, `but`, `because`, `if`, `unless`, `while`, `when`, `that`, `then`) or a direct elaboration (`cause:`, `fix:`, `replace ...`).
4. **Nested detail / aside (level 2):** `│ │ ` or `│   *(aside)*` (or 4 spaces in raw text).
   - Qualifiers, parenthetical examples, time estimates, or sub-conditions.

## Semantic token colors (viewer & terminal CLI)

| Token type | Examples | Hex | Purpose |
| :--- | :--- | :--- | :--- |
| Heading marker | `#` | `#a78bfa` | Instant section anchor |
| Heading text | `Why code is easier to read` | `#f4f4f5` | High-contrast landmark |
| Body text | regular words | `#e4e4e7` | Crisp reading contrast without glare |
| Logical connectors | `and`, `or`, `so`, `but`, `because`, `if`, `unless`, `when`, `while`, `then`, `instead` | `#a78bfa` | Reveals branching and flow at a glance |
| Negations / flippers | `not`, `never`, `no`, `none`, `don't`, `doesn't`, `didn't`, `won't`, `can't`, `cannot`, `without`, `avoid`, `stop`, `only`, `except` | `#fb7185` | Prevents misreading the single word that flips meaning |
| Numbers & durations | `120`, `42`, `3 min`, `50%`, `3/5` | `#f59e0b` | Surfaces quantities, line numbers, and time estimates |
| Quoted strings & code | `"because"`, `"but"`, `` `src/auth.ts:42` `` | `#6ee7b7` | Distinguishes literals, paths, and commands from prose |
| Parenthetical asides | `(keywords, names, numbers)` | `#71717a` (italic) | Visually recedes so eyes can skip on first pass |
| Line numbers & guides | `1`, `2`, `│` | `#3f3f46` / `#27272a` | Structural scaffolding without visual noise |

## Markdown fallback mapping (for plain AI chats)

When custom syntax colors aren't available in chat UIs:
- **Connectors** -> start an indented `│` line so the geometry carries the logic.
- **Negations** -> `**not**`, `**never**`, `**don't**` (bold).
- **Paths & commands** -> `` `inline code` ``.
- **Quoted strings** -> `"quotes"`.
- **Asides** -> `*(italicized on an indented line)*`.
- **Numbers** -> always numerals (`3 min`, not `three minutes`).
