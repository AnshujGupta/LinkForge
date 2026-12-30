# Repository Guidelines

## Project Structure & Module Organization

LinkWeb is a full-stack URL shortener. The Express backend lives in `server/`, with routes in `server/src/server.js`, in-memory storage in `server/src/store.js`, and backend tests in `server/test/`. The React frontend lives in `web/`, with app code in `web/src/`. Integration examples and test planning live in `tests/integration/` and `docs/`.

## Build, Test, and Development Commands

- `npm install --prefix server` - install backend dependencies.
- `npm install --prefix web` - install frontend dependencies.
- `npm run dev` - run the API and Vite frontend together.
- `npm start` - start the Express API only.
- `npm test` - run backend tests and skipped-by-default integration examples.
- `npm run build` - build the React frontend.

## Coding Style & Naming Conventions

Use ES modules and modern JavaScript. Keep indentation at 2 spaces. Use `camelCase` for variables and functions, `PascalCase` for React components, and descriptive file names such as `App.jsx`, `server.js`, or `store.js`. API responses should always be shaped as `{ "data": ... }` or `{ "error": ... }`.

## Testing Guidelines

Tests use Node's built-in runner with `node --test`. Add backend route tests in `server/test/` when behavior changes. Keep black-box integration examples in `tests/integration/`; they are skipped unless the related `RUN_*` environment variable is set.

## Commit & Pull Request Guidelines

The current history uses concise imperative commits, such as `Initial commit`. Continue with messages like `Add shorten endpoint` or `Build React shortener UI`. Pull requests should include a short summary, test results, setup notes, and screenshots for UI changes.

## Security & Configuration Tips

Do not commit `.env` files or secrets. Use `PORT` and `BASE_URL` for backend configuration. The current store is in-memory, so links reset when the server restarts.

<!-- # Repository Guidelines

## Project Structure

LinkForge currently contains only documentation. `README.md` describes the planned React interface and Express.js API running on Node.js. There are no source, test, or asset directories yet. When adding the first application files, document their locations and package boundaries in the README. Keep browser code separate from server routes and configuration.

## Build, Test, and Development Commands

No `package.json` exists yet, so there are no build, test, or development scripts to run. Use `node --version` and `npm --version` to check your local tools.

Once a package is available, run these commands from the directory containing its `package.json`.

- `npm install` installs dependencies.
- `npm run` lists the scripts defined by the package.
- Use `npm run dev` or `npm start` only if the corresponding script exists.

If PowerShell blocks `npm.ps1`, use `npm.cmd` instead. Document the actual build and test commands when adding scripts.

## Coding Style and Naming

Follow the README's Markdown style. Use sentence case for section headings, backticks for paths and commands, and fenced `sh` blocks for shell examples.

No formatter or linter is configured. For initial JavaScript contributions, prefer two-space indentation, PascalCase for React components such as `LinkForm`, and camelCase for functions such as `validateUrl`.

## Testing Guidelines

For documentation changes, preview the rendered Markdown, check links, and run `git diff --cached --check` after staging to catch whitespace errors.

No test framework or coverage threshold exists yet. When introducing automated tests, document the runner and prefer colocated files such as `validateUrl.test.js`. Cover valid input and error cases.

## Commits and Pull Requests

The sole commit, `Initial commit: add LinkForge README`, uses a short action phrase. Keep subjects specific, for example `Document Express startup steps`.

In each pull request, explain the change, link related issues, and list checks performed. Include screenshots for visible interface changes. -->