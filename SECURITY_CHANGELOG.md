# Security Changelog

Branch `security/website-hardening-v1`, compared with production `c6f96c7e`.

## Commits

1. **d0fbd29** Bring the live `index.html` edits of 21 December into Git.
2. **6a4ab34** Patch vulnerable dependencies.
3. **d1234c9** Remove the public admin key, lock down uploads and APIs, stop tracking `.env`.
4. Reports.

## Security changes

- Admin key removed from code and documentation. The server now checks it, from `ADMIN_API_KEY`.
- Uploads require the admin key and check the file contents and size.
- PHP endpoints use prepared statements, validation, rate limits, restricted CORS and generic errors.
- `api/setup.php` runs from the command line only.
- `server.ts` serves the built site. The Vite development server runs only through `npm run dev`.
- `npm start` no longer crashes. The server also respects the `PORT` setting.
- Blog HTML is sanitised. The contact form no longer logs personal details to the console.
- `GEMINI_API_KEY` settings removed from the browser build.
- `.env` is ignored by Git. `.env.example` contains blank placeholders.

## Not changed

Design, content, navigation, form data and destination, analytics IDs, and the analytics environment variables introduced in `c6f96c7e`.

## Direct dependencies

| Package | Before | After |
| --- | --- | --- |
| @types/multer | 2.0.0 | 2.3.0 |
| cors | 2.8.5 | 2.8.6 |
| express | 4.22.1 | 4.22.3 |
| multer | 1.4.5-lts.2 | 2.5.0 |
| react-router-dom | 7.13.1 | 7.18.8 |
| tsx | 4.21.0 | 4.23.16 |
| vite | 6.4.1 | 6.4.6 |
| dompurify | Not installed | 3.5.2 |

## Indirect dependencies updated (74)

| Package | Before | After |
| --- | --- | --- |
| @babel/code-frame | 7.29.0 | 7.29.20 |
| @babel/compat-data | 7.29.0 | 7.29.17 |
| @babel/core | 7.29.0 | 7.29.21 |
| @babel/generator | 7.29.1 | 7.29.21 |
| @babel/helper-compilation-targets | 7.28.6 | 7.29.17 |
| @babel/helper-globals | 7.28.0 | 7.29.17 |
| @babel/helper-module-imports | 7.28.6 | 7.29.17 |
| @babel/helper-module-transforms | 7.28.6 | 7.29.20 |
| @babel/helper-string-parser | 7.27.1 | 7.29.20 |
| @babel/helper-validator-identifier | 7.28.5 | 7.29.20 |
| @babel/helper-validator-option | 7.27.1 | 7.29.17 |
| @babel/helpers | 7.28.6 | 7.29.20 |
| @babel/parser | 7.29.0 | 7.29.21 |
| @babel/template | 7.28.6 | 7.29.17 |
| @babel/traverse | 7.29.0 | 7.29.20 |
| @babel/types | 7.29.0 | 7.29.20 |
| @protobufjs/codegen | 2.0.4 | 2.0.5 |
| @protobufjs/eventemitter | 1.1.0 | 1.1.1 |
| @protobufjs/fetch | 1.1.0 | 1.1.1 |
| @protobufjs/utf8 | 1.1.0 | 1.1.2 |
| baseline-browser-mapping | 2.10.0 | 2.11.46 |
| body-parser | 1.20.4 | 1.20.9 |
| browserslist | 4.28.1 | 4.30.0 |
| caniuse-lite | 1.0.30001776 | 1.0.30001835 |
| electron-to-chromium | 1.5.307 | 1.5.514 |
| es-object-atoms | 1.1.1 | 1.1.2 |
| es-toolkit | 1.45.0 | 1.54.0 |
| gaxios | 7.1.3 | 7.3.1 |
| google-auth-library | 10.6.1 | 10.9.1 |
| hasown | 2.0.2 | 2.0.4 |
| nanoid | 3.3.11 | 3.3.20 |
| node-releases | 2.0.27 | 2.0.70 |
| object-inspect | 1.13.4 | 1.14.0 |
| path-to-regexp | 0.1.12 | 0.1.13 |
| picomatch | 4.0.3 | 4.0.7 |
| postcss | 8.5.8 | 8.5.35 |
| protobufjs | 7.5.4 | 7.6.6 |
| proxy-addr | 2.0.7 | 2.0.8 |
| qs | 6.14.2 | 6.16.3 |
| react-router | 7.13.1 | 7.18.8 |
| semver | 6.3.1 | 6.3.2 |
| set-cookie-parser | 2.7.2 | 2.7.3 |
| side-channel | 1.1.0 | 1.1.1 |
| side-channel-list | 1.0.0 | 1.0.1 |
| source-map-js | 1.2.1 | 1.3.0 |
| tsx > @esbuild/aix-ppc64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/android-arm | 0.27.3 | 0.28.2 |
| tsx > @esbuild/android-arm64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/android-x64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/darwin-arm64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/darwin-x64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/freebsd-arm64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/freebsd-x64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/linux-arm | 0.27.3 | 0.28.2 |
| tsx > @esbuild/linux-arm64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/linux-ia32 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/linux-loong64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/linux-mips64el | 0.27.3 | 0.28.2 |
| tsx > @esbuild/linux-ppc64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/linux-riscv64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/linux-s390x | 0.27.3 | 0.28.2 |
| tsx > @esbuild/linux-x64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/netbsd-arm64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/netbsd-x64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/openbsd-arm64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/openbsd-x64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/openharmony-arm64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/sunos-x64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/win32-arm64 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/win32-ia32 | 0.27.3 | 0.28.2 |
| tsx > @esbuild/win32-x64 | 0.27.3 | 0.28.2 |
| tsx > esbuild | 0.27.3 | 0.28.2 |
| update-browserslist-db | 1.2.3 | 1.4.0 |
| ws | 8.19.0 | 8.23.4 |

## Indirect dependencies added (1)

@types/trusted-types 2.0.7

## Indirect dependencies no longer needed (59)

@isaacs/cliui, @pkgjs/parseargs, @protobufjs/inquire, ansi-regex, ansi-styles, balanced-match, brace-expansion, buffer-from, color-convert, color-name, concat-stream, core-util-is, cross-spawn, eastasianwidth, emoji-regex, foreground-child, get-tsconfig, glob, is-fullwidth-code-point, isarray, isexe, jackspeak, minimatch, minimist, minipass, mkdirp, package-json-from-dist, path-key, path-scurry, path-scurry > lru-cache, process-nextick-args, readable-stream, readable-stream > safe-buffer, resolve-pkg-maps, rimraf, shebang-command, shebang-regex, signal-exit, string_decoder, string_decoder > safe-buffer, string-width, string-width-cjs, string-width-cjs > ansi-regex, string-width-cjs > emoji-regex, string-width-cjs > strip-ansi, strip-ansi, strip-ansi-cjs, strip-ansi-cjs > ansi-regex, typedarray, util-deprecate, which, wrap-ansi, wrap-ansi-cjs, wrap-ansi-cjs > ansi-regex, wrap-ansi-cjs > ansi-styles, wrap-ansi-cjs > emoji-regex, wrap-ansi-cjs > string-width, wrap-ansi-cjs > strip-ansi, xtend
