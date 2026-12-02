# Telkom Pseudocode Web

An online editor for Telkom University pseudocode: write, check and run programs in the browser. Nothing to install, no account, no server: the checker and the runner run on your machine, in the page.

It is built on [`telkom-pseudocode`](https://github.com/idanfath/telkom-pseudocode), the same checker and runner as the VS Code extension and the `tpseudo` command line. Updating the language here means bumping that dependency.

## Develop

```bash
npm install
npm run dev              # http://localhost:5173
npm run check            # svelte-check
npm test                 # unit tests
npm run build            # static site in build/
npm run preview          # serve build/ with the production headers
```

## How running works

A program runs on a Web Worker, so an endless loop never freezes the page and Stop always works. `input()` blocks the worker with `Atomics.wait` on a `SharedArrayBuffer` until you type a line, which browsers only allow on a cross-origin isolated page. The dev and preview servers send the headers (`vite.config.ts`), and so does Cloudflare Pages (`static/_headers`):

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

Under these headers every script, font and image must come from the site itself, so nothing is loaded from a CDN. When the page is not isolated anyway, the editor asks for all input before the run instead.

## Deploy

Cloudflare Pages, static: build command `npm run build`, output directory `build`.

## License

MIT, see [LICENSE](LICENSE).
