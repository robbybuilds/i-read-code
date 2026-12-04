# Install `i-read-code`

## 1. Paseo Plugin (live colored words inside agent chat)

Requires Paseo `>=0.19.0` with plugins enabled in Paseo (**Settings -> Plugins**).

### From GitHub
```bash
paseo plugin add git:robbybuilds/i-read-code
```

### From a local checkout
```bash
git clone https://github.com/robbybuilds/i-read-code.git
paseo plugin install /absolute/path/to/i-read-code
```

Once enabled:
- Every assistant message in Paseo renders in codeshape format automatically (0 extra LLM tokens).
- Use the **I Read Code** toggle in the composer bar to turn it on/off in 1 click.
- Click **Original** under any message to view Paseo's raw Markdown.
- Open **Settings -> I Read Code** to toggle line numbers, syntax colors, wrap width (`Narrow` / `Normal` / `Wide`), or streaming formatting.

---

## 2. Optional 22-Line Skill (`~310 tokens`)

Install the skill if you also want agents to write in short, active-voice ASD-STE100 + `i-have-adhd` lines:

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

### Cursor
Copy `.cursor/skills/i-read-code/SKILL.md` into your project or `~/.cursor/skills/i-read-code/SKILL.md`.

---

## 3. Standalone Viewer & Terminal CLI (zero dependencies)

- **Browser viewer:** open `viewer/index.html` in Chrome, Safari, or Arc.
- **Terminal truecolor CLI (Node 18+):**
  ```bash
  pbpaste | node viewer/ireadcode.mjs
  node viewer/ireadcode.mjs --shape raw-notes.txt
  ```
