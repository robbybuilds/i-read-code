# Install `i-read-code`

Pick your tool below. All installs pull from `skills/i-read-code/SKILL.md`.

## Universal (Claude Code, Codex, Cursor, Antigravity, OpenCode, etc.)

```bash
npx skills add robbybuilds/i-read-code
```

---

## Claude Code

```bash
claude plugin marketplace add robbybuilds/i-read-code
claude plugin install i-read-code@i-read-code
```

Restart Claude Code, then type `/i-read-code` in any chat.

### Uninstall
```bash
claude plugin uninstall i-read-code
claude plugin marketplace remove i-read-code
```

---

## Antigravity (`agy`)

```bash
agy plugin install https://github.com/robbybuilds/i-read-code
```

Verify:
```bash
agy plugin list
```

---

## Codex

Add the repo marketplace or install via `npx skills`:

```bash
npx skills add robbybuilds/i-read-code
```

Or copy `skills/i-read-code` into `~/.codex/skills/i-read-code`.

---

## Cursor

Copy `.cursor/skills/i-read-code/SKILL.md` into your project's `.cursor/skills/i-read-code/SKILL.md` (or global `~/.cursor/skills/i-read-code/SKILL.md`), or run:

```bash
npx skills add robbybuilds/i-read-code
```

---

## Always-on mode (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, or ChatGPT / Claude custom instructions)

Paste this block into your global instructions file if you want every response shaped like code automatically:

```markdown
## Output style (i-read-code)

The reader has ADHD and scans code faster than prose. Shape every response like scannable code:

1. Lead with the next action (command, path, or edit first).
2. One statement per line — never write a gray paragraph block.
3. Indent subordinate clauses with `│ ` (because, but, and, so, if, unless); indent `(asides)` one level deeper in italics.
4. Bold meaning-flippers: **not**, **never**, **don't**, **without**, **only**.
5. Number multi-step tasks; one bounded action per step.
6. End with one concrete `Next:` action doable in under 2 minutes.
7. Restate state every turn ("Step 3 of 5 done").
8. Concrete time estimates (minutes/hours, never "a bit").
9. Show what now works after changes; errors get location, cause, fix — no drama.
10. Cap lists to 5 items. No preamble, no recaps, no closing pleasantries.
```

---

## Optional: Local color viewer & terminal CLI

No install or `npm install` needed (zero dependencies):

- **Browser viewer:** open `viewer/index.html` in Chrome, Safari, or Arc.
- **Terminal CLI (Node 18+):**
  ```bash
  pbpaste | node viewer/ireadcode.mjs
  ```
  Tip: add a shell alias in `~/.zshrc`:
  ```bash
  alias irc="node /path/to/i-read-code/viewer/ireadcode.mjs"
  # then run: pbpaste | irc
  ```
