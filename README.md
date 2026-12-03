<p align="center">
  <img src="./assets/logo.svg" alt="i-read-code" width="96" />
</p>

<h1 align="center">i-read-code</h1>

<p align="center">
  <strong>Stop reading gray walls of AI prose. Read output shaped like code.</strong>
</p>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-a78bfa?style=flat-square" alt="MIT License" /></a>
  <a href="./INSTALL.md"><img src="https://img.shields.io/badge/works_with-Claude_Code_%7C_Codex_%7C_Cursor_%7C_Antigravity-141720?style=flat-square" alt="Supported agents" /></a>
</p>

<p align="center">
  <img src="./assets/hero-comparison.png" alt="Before and after comparison: 114-word gray prose block vs i-read-code action-first syntax-shaped output" width="100%" />
</p>

---

## The idea

Most ADHD reading advice only fixes half the problem:

- **[`ayghri/i-have-adhd`](https://github.com/ayghri/i-have-adhd)** fixes **what** your AI writes — action first, numbered steps, concrete time estimates, visible progress, zero fluff.
- **codeshape** fixes **how** your eyes scan it — one statement per line, indented clauses with vertical guide rails, and semantic colors so words like **`not`** and **`never`** jump off the screen.

**`i-read-code`** combines both into one drop-in skill + zero-dependency viewer.

<p align="center">
  <img src="./assets/manifesto-codeshape.png" alt="Why code is easier to read — codeshape dark editor example" width="760" />
</p>

---

## Install (30 seconds)

### Universal (`npx skills`)

```bash
npx skills add robbybuilds/i-read-code
```

### Claude Code

```bash
claude plugin marketplace add robbybuilds/i-read-code
claude plugin install i-read-code@i-read-code
```

### Antigravity (`agy`)

```bash
agy plugin install https://github.com/robbybuilds/i-read-code
```

### Codex / Cursor / Always-on

See **[INSTALL.md](./INSTALL.md)** for Codex, Cursor, Claude Desktop, and always-on `CLAUDE.md` / `GEMINI.md` snippets.

Once installed, invoke `/i-read-code` in any session. It stays on until you say `"stop code mode"` or `"normal mode"`.

---

## What changes in plain chat Markdown

Even without the color viewer (inside Claude Code, Codex, Cursor, or ChatGPT), the skill enforces code-shaped geometry and explicit negation flags:

```markdown
# Fix token validation

Edit `src/auth.ts:42`
│ replace `verifyToken` (lines 42-58)
│ because it uses the deprecated `jsonwebtoken` API
│   *(takes about 3 min)*

1. Open `src/auth.ts`
2. Replace lines 42-58 with the snippet below
   │ do **not** touch `parseCookie` above it
   │   *(sessions depend on that exact format)*
3. Run `npm test -- auth.spec.ts`

Next: run `npm test -- auth.spec.ts` and paste the first failing line.
```

---

## The 10 rules

Full canonical prompt in [`skills/i-read-code/SKILL.md`](./skills/i-read-code/SKILL.md).

**Visual shape**
1. **One statement per line** — never write a 120-word gray block.
2. **Indent clauses with `│` rails** — step in for `because`, `but`, `and`, `so`, `if`, `unless`; dim `(asides)` one level deeper.
3. **Flag words that flip meaning** — highlight **`not`**, **`never`**, **`don't`**, **`without`**, **`only`** so you never misread a sentence.
4. **Keep anchors scannable** — `#` headings, `` `paths/commands` ``, `"quoted strings"`, and numerals (`3 min`, not `three minutes`).

**Action-first behavior** *(adapted from [`i-have-adhd`](https://github.com/ayghri/i-have-adhd))*
5. **Lead with the next action** — line 1 is what to do, run, or edit.
6. **Number multi-step tasks** — one bounded action per step, fewest steps that work.
7. **End with one concrete next step** — doable in under 2 minutes.
8. **Restate state every turn** — `Step 3 of 5 done: ...` so nothing relies on working memory.
9. **Concrete times, visible wins, matter-of-fact errors** — minutes/hours (never "a bit"); location + cause + fix (never "Uh oh").
10. **Cap lists to 5 items. Suppress tangents. Zero preamble, recaps, or closers.**

---

## Zero-dependency color viewer & terminal CLI

Plain Markdown gives you structure. Want the exact dark-mode syntax colors (pink `not`/`never`, lavender `and`/`but`/`so`, amber numbers, mint `"quotes"` & `` `code` ``, dimmed italic `(asides)`)?

Zero packages. Zero API keys. Two single files included in [`viewer/`](./viewer/):

### 1. Browser viewer (`viewer/index.html`)

Open `viewer/index.html` directly in any browser — paste an AI reply or toggle **Auto-shape prose** to convert any dense article, doc, or email on the fly.

<p align="center">
  <img src="./assets/viewer-live.png" alt="i-read-code live browser viewer" width="100%" />
</p>

### 2. Terminal truecolor CLI (`viewer/ireadcode.mjs`)

Pipe your clipboard or any file straight into your terminal with 24-bit ANSI colors:

```bash
# Render clipboard in dark-mode codeshape colors
pbpaste | node viewer/ireadcode.mjs

# Render a file
node viewer/ireadcode.mjs examples/03-why-code-is-easier.md

# Auto-shape a raw prose wall of text
node viewer/ireadcode.mjs --shape raw-notes.txt
```

---

## Examples

- [01 — Auth bug fix (Before vs After)](./examples/01-auth-bug-fix.md)
- [02 — Stripe webhook timeout](./examples/02-stripe-webhook-timeout.md)
- [03 — Why code is easier to read](./examples/03-why-code-is-easier.md)
- [04 — Matter-of-fact test failure](./examples/04-test-failure-debug.md)

---

## Credits

- Behavioral output rules adapted from **[`ayghri/i-have-adhd`](https://github.com/ayghri/i-have-adhd)** (MIT License), loosely based on *The Adult ADHD Tool Kit* by J. Russell Ramsay and Anthony L. Rostain.
- Visual prose syntax concept inspired by **codeshape** reading format.

## License

[MIT](./LICENSE) — built by [Robby Houston](https://github.com/robbybuilds).
