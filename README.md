# LinkForge

Create short URLs, choose memorable aliases, and see how often each link is opened. LinkForge uses [React](https://react.dev/) for the web app and [Express](https://expressjs.com/) on [Node.js](https://nodejs.org/) for the API and redirects.

**Local use only.** Everyone who can reach the API can see all destinations and click counts. Avoid sensitive URLs. Restarting the API clears the in-memory store and invalidates existing short links.

## Local development

Use Node.js 22.12 or later and npm. Run these commands from the repository root. In PowerShell, use `npm.cmd` if script execution is blocked.

```sh
npm install --prefix server
npm install --prefix web
npm run dev
```

Open the Vite URL printed in the terminal, normally [http://localhost:5173](http://localhost:5173). Paste a full URL such as `https://example.org/guide`, optionally choose an alias, then select **Shorten link**. Copy the result and open it in a new tab. Return to **Recent links** to check the click count.

Vite proxies `/api` requests to Express. Short URLs point directly to Express, which must stay running for redirects to work. The default `localhost` URLs work only on the machine running LinkForge.

| Root command | Purpose |
| --- | --- |
| `npm run dev` | Start the API and Vite development server. |
| `npm start` | Start only the API and redirects. |
| `npm run build` | Build the React app into `web/dist/`. |
| `npm test` | Run isolated API tests. The live integration test is opt-in. |

## Configuration

Set environment variables in the shell before starting LinkForge.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Express listening port and Vite proxy target. |
| `BASE_URL` | `http://localhost:<PORT>` | Base for generated short URLs. It must route to Express and use HTTP or HTTPS without credentials, a query, or a fragment. |

## API

With the API running, try creating and opening a link. The second command shows the redirect headers without visiting the destination.

```sh
curl -H 'Content-Type: application/json' \
  -d '{"url":"https://example.org/guide","alias":"guide"}' \
  http://localhost:3000/api/shorten
curl -i http://localhost:3000/guide
```

The first request returns HTTP 201 with a record like this one.

```json
{
  "data": {
    "code": "guide",
    "url": "https://example.org/guide",
    "shortUrl": "http://localhost:3000/guide",
    "clicks": 0,
    "createdAt": "2026-01-01T12:00:00.000Z"
  }
}
```

| Request | Result |
| --- | --- |
| `POST /api/shorten` | Create a link from a JSON object with `url` and an optional `alias`. |
| `GET /api/links` | List all records, newest first, in `data`. |
| `GET /api/links/:code` | Retrieve one record without changing its click count. |
| `GET /:code` | Increment clicks and return a non-cacheable HTTP 302 redirect. `HEAD` redirects without incrementing. |
| `GET /api/health` | Return `{"data":{"status":"ok"}}`. |

Use an absolute HTTP or HTTPS destination without embedded credentials. Omit `alias` for a fresh seven-character alphanumeric code. Aliases are case-sensitive and accept 3–32 ASCII letters, digits, hyphens, or underscores. The names `api` and `health` are reserved in every capitalization.

Errors have the form `{"error":"message"}`. Invalid input returns HTTP 400, an unknown link or route returns 404, an alias conflict returns 409, and JSON bodies over 100 KiB return 413.

## Project layout

- `web/src/` contains the React interface.
- `server/src/` contains the startup script, Express routes, and in-memory store.
- `server/test/` contains route tests using Node's built-in test runner.
- `tests/integration/` exercises a running server. See the [test plan](docs/test-plan.md) for live and browser checks.
