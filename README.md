<p align="center">
  <img src="./assets/logo.svg" alt="i-read-code" width="96" />
</p>

<h1 align="center">i-read-code</h1>

<p align="center">
  <strong>Read AI replies like code — live inside Paseo, plus a 22-line ADHD/STE100 skill.</strong>
  <br />
  <a href="#use-i-read-code-in-hermes-agent-or-opencode">Set up the skill in Hermes Agent or OpenCode</a>
</p>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-a78bfa?style=flat-square" alt="MIT License" /></a>
  <a href="./INSTALL.md"><img src="https://img.shields.io/badge/Paseo_plugin-%3E%3D0.19.0-141720?style=flat-square" alt="Paseo plugin" /></a>
  <a href="./skills/i-read-code/SKILL.md"><img src="https://img.shields.io/badge/SKILL.md-22_lines_%7C_~310_tokens-141720?style=flat-square" alt="Lean skill" /></a>
</p>

<p align="center">
  <img src="./assets/paseo-before-after.png" alt="Before and after inside Paseo chat: gray paragraph block vs I Read Code with indented rails and syntax colors" width="100%" />
</p>

<p align="center">
  <img src="./assets/paseo-dark-light.png" alt="Adaptive light mode and native Paseo settings for I Read Code" width="100%" />
</p>

---

## What it does

Two lightweight halves that solve the whole ADHD reading problem without token bloat:

1. **Paseo plugin (0 extra LLM tokens):** intercepts assistant replies live inside Paseo (Claude Code, Codex, Antigravity, OpenCode — every provider) and renders prose with line numbers, vertical indent guide rails, pink negations (`not`, `never`, `cannot`, `without`), lavender connectors (`and`, `but`, `so`, `because`, `if`), amber numbers, green code & `"quotes"`, and dimmed italic `(asides)`. Fenced code blocks and tables pass through natively. Includes a 1-click composer toggle and per-message `Original` / `Code view` switch.
2. **22-line skill (`~310 tokens`):** combines [`ayghri/i-have-adhd`](https://github.com/ayghri/i-have-adhd) (action first, numbered steps, visible wins, one next step) with **ASD-STE100** writing rules (active voice, max 20-word lines, plain verbs, no contractions) and Markdown hard breaks.

<p align="center">
  <img src="./assets/manifesto-codeshape.png" alt="Why code is easier to read — codeshape dark editor example" width="760" />
</p>

---

## Install

### 1. Paseo plugin (live colored replies in agent chat)

```bash
paseo plugin add git:robbybuilds/i-read-code
```

*(Enable plugins in Paseo Settings -> Plugins if not already enabled.)*

### 2. Optional 22-line skill (works in Claude Code, Codex, Cursor, Antigravity)

```bash
npx skills add robbybuilds/i-read-code
```

See **[INSTALL.md](./INSTALL.md)** for Claude Code marketplace, Antigravity (`agy`), Cursor, and local development installs.

---

## Use I Read Code in Hermes Agent or OpenCode

Want shorter replies without changing your chat app? The [22-line skill](https://github.com/robbybuilds/i-read-code/blob/main/skills/i-read-code/SKILL.md) asks your agent to lead with the action, break up long paragraphs and highlight words that change the meaning of an instruction. The colors and line numbers in the screenshots come from the Paseo plugin.

### Set up the skill

Read the [plain text file](https://raw.githubusercontent.com/robbybuilds/i-read-code/main/skills/i-read-code/SKILL.md) and save it as `SKILL.md` in the folder for your agent. Create the folder if needed.

| Agent | Where to save the file |
| --- | --- |
| [Hermes Agent](https://hermesagent.com/docs/user-guide/features/skills) with the default profile | `~/.hermes/skills/i-read-code/SKILL.md` |
| [OpenCode](https://opencode.ai/docs/skills/) for one project | `.opencode/skills/i-read-code/SKILL.md` inside that project |

Start a new chat. In OpenCode, open the project where you saved the file.

### Try it

> Use the i-read-code skill. I opened my first GitHub pull request. Three checks passed and another says it needs maintainer approval. What should I do?

An example of the format to expect

> **Wait for maintainer approval.**
>
> 1. Open the pull request and select **Checks**.
> 2. Select the check that needs approval.
> 3. If GitHub says a maintainer must approve it, you do **not** need to push another commit.

Say `normal mode` to ask the agent to switch back.

### If the skill is missing

In Hermes, run `hermes skills list --source local --enabled-only` and look for `i-read-code`. In OpenCode, a [known startup issue](https://github.com/anomalyco/opencode/issues/63221) can leave the first skills list empty. Check again in the same running session after startup.

---

## The 22-line skill (`skills/i-read-code/SKILL.md`)

1. **Action first** — command, path, or edit on line 1. Zero preamble.
2. **ASD-STE100 style** — active voice, 1 idea per line (max 20 words), plain verbs (`use`, `open`, `stop`).
3. **No contractions** — write `do not`, `will not`, `cannot`. Keep `a`/`the`. Max 3-word noun stacks.
4. **Hard line breaks** — two trailing spaces so Markdown never collapses lines into a block.
5. **Bold meaning-flippers** — bold **not**, **never**, **without**, **only**, **except**.
6. **Number steps** — one bounded action per step.
7. **One next step** — end with one `Next:` action doable in under 2 minutes.
8. **Restate state** — open follow-ups with progress (`Step 3 of 5 done: ...`).
9. **Concrete numbers, plain tone** — times in minutes/hours; show what works; errors get location, cause, fix.
10. **Cap lists at 5. No tangents or fluff.**

---

## Standalone viewer & terminal CLI (zero dependencies)

Not using Paseo? The repo also includes two single-file local tools in [`viewer/`](./viewer/):

- **Browser viewer:** open `viewer/index.html` locally (paste any text or toggle **Auto-shape prose**).
- **Terminal truecolor CLI:** `pbpaste | node viewer/ireadcode.mjs` (or `--shape` for raw prose).

<p align="center">
  <img src="./assets/viewer-live.png" alt="i-read-code standalone browser viewer" width="100%" />
</p>

---

## Examples

- [01 — Auth bug fix (Before vs After)](./examples/01-auth-bug-fix.md)
- [02 — Stripe webhook timeout](./examples/02-stripe-webhook-timeout.md)
- [03 — Why code is easier to read](./examples/03-why-code-is-easier.md)
- [04 — Matter-of-fact test failure](./examples/04-test-failure-debug.md)

---

## Credits

- Action-first ADHD rules adapted from **[`ayghri/i-have-adhd`](https://github.com/ayghri/i-have-adhd)** (MIT License).
- Visual prose syntax format inspired by **[codeshape.vercel.app](https://codeshape.vercel.app)** ("read prose like code").
- Sentence-trimming discipline adapted from **ASD-STE100** (Simplified Technical English).

## License

[MIT](./LICENSE) — built by [Robby Houston](https://github.com/robbybuilds).
