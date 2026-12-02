<p align="center">
  <img src="static/icon.png" width="96" alt="">
</p>

<h1 align="center">Telkom Pseudocode Web</h1>

<p align="center">
  An online editor for Telkom University pseudocode: write, check and run programs in your browser.
  <br>Nothing to install, no account, no server — the checker and runner run locally on the page.
</p>

<p align="center">
  <a href="https://pseudo.zidanbox.com"><img src="https://img.shields.io/badge/live-pseudo.zidanbox.com-c8102e" alt="Live at pseudo.zidanbox.com"></a>
  <a href="https://www.npmjs.com/package/telkom-pseudocode"><img src="https://img.shields.io/npm/v/telkom-pseudocode?color=cb3837" alt="telkom-pseudocode on npm"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://pseudo.zidanbox.com/editor">
    <img src=".github/screenshot.png" alt="Telkom Pseudocode Web editor running a recursive factorial and fibonacci program">
  </a>
</p>

Built on [`telkom-pseudocode`](https://github.com/idanfath/telkom-pseudocode), the same checker and runner behind the VS Code extension and the `tpseudo` command line. Updating the language here means bumping that dependency.

## What's inside

| | |
|---|---|
| **Live checking** | Syntax, name, type, and course-structure diagnostics appear as you type in CodeMirror, plus a collapsible Problems list. |
| **Interactive runner** | Runs in a Web Worker with an xterm.js terminal. `input()` waits for you to type; Stop (`Ctrl+C`) cancels even an infinite loop. |
| **Code intelligence** | Autocomplete (`Ctrl+Space`), hover signatures, go to definition (`F12` / `Ctrl`+click), highlighted references, and rename (`F2`). |
| **Samples & sharing** | Built-in sample gallery (`/samples`) and compressed `#code=...` share links (`lz-string`) with no backend storage. |
| **Files & autosave** | Autosaves your code in `localStorage`, opens `.pseudo` / `.tpseudo` / `.txt` files, and downloads your program. |
| **Themes** | Light and dark themes following the system setting or toggled manually in the header. |

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl` `Enter` / `Ctrl` `F5` | Run program |
| `Ctrl` `C` | Stop running program (in the run panel) |
| `Ctrl` `Space` | Suggest names and keywords |
| `F2` | Rename symbol everywhere |
| `F12` / `Ctrl`+click | Go to declaration |
| `Ctrl` `F` | Find and replace |
| `Ctrl` `/` | Toggle comment |

On macOS, use `Cmd` instead of `Ctrl`.

## Develop

```bash
npm install
npm run dev              # http://localhost:5173
npm run check            # svelte-check
npm test                 # unit tests (vitest)
npm run build            # static site in build/
npm run preview          # serve build/ with production headers
```

## How running works

```mermaid
sequenceDiagram
  participant Page as Main thread
  participant Worker as Web Worker
  Page->>Worker: start { text, opts, shared }
  Worker-->>Page: out "Siapa namamu?"
  Worker-->>Page: need-input
  Note over Worker: blocked in Atomics.wait
  Page->>Worker: line via SharedArrayBuffer + Atomics.notify
  Worker-->>Page: done { result }
```

A program executes on a Web Worker so an endless loop never freezes the UI and Stop always works. `input()` blocks the worker with `Atomics.wait` on a `SharedArrayBuffer` until you enter a line, which browsers only allow on a cross-origin isolated page. The dev and preview servers set these headers in [`vite.config.ts`](vite.config.ts), and Cloudflare Pages sets them via [`static/_headers`](static/_headers):

```text
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

Under those headers every script, font and image must come from the site itself, so all assets and fonts are bundled locally. When the page is not cross-origin isolated, the editor falls back to collecting all input before running.

## Deploy

Prerendered static site (`@sveltejs/adapter-static`) hosted on Cloudflare Pages at **[pseudo.zidanbox.com](https://pseudo.zidanbox.com)**:

- **Build command**: `npm run build`
- **Output directory**: `build`
- **Headers**: [`static/_headers`](static/_headers)

## Related

- [`telkom-pseudocode`](https://github.com/idanfath/telkom-pseudocode) — core checker/runner, VS Code extension, `tpseudo` CLI, and AI agent skill.

## License

[MIT](LICENSE)
