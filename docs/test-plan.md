# LinkForge test plan

Install both packages using the [setup instructions](../README.md#local-development). Run commands from the repository root.

## Automated checks

```sh
npm test
npm run build
```

Node's test runner starts a fresh Express app on a temporary loopback port for each route test. The suite checks creation, ordering, URL normalization, alias boundaries and conflicts, validation errors, redirects, and click accounting. A startup test verifies that the API reports a failure when its port is occupied. The live test is skipped by default. The build checks that Vite can bundle the frontend.

## Live integration test

Run `npm start` in one terminal. In a second terminal, set `RUN_INTEGRATION=1` for the test run.

```sh
RUN_INTEGRATION=1 npm test
```

In PowerShell, use the following commands.

```powershell
$env:RUN_INTEGRATION = '1'
try { npm.cmd test } finally { Remove-Item Env:RUN_INTEGRATION }
```

The test targets `http://localhost:3000` by default. Set `PORT` in both terminals to change the port or set `TEST_API_URL` in the second terminal to specify another API origin. The returned short URL must also be reachable. Use a disposable server because the test creates a link and records a click. It checks the redirect without following it to the destination.

## Browser checks

Stop the standalone API before running `npm run dev`. Open the Vite URL and repeat the main flow at desktop and mobile widths.

| Action | Expected result |
| --- | --- |
| Shorten `https://example.org/?ref=demo#top` without an alias. | A new link appears first with zero clicks. |
| Copy the link, open it in another tab, and return to the app. | The destination keeps its query and fragment. The click count increases by one. |
| Create `my-guide` and try the same alias with another destination. | The second attempt reports a conflict. The original link still works. |
| Submit an invalid URL or the reserved alias `api`. | The form explains the error and no link is added. |
| Navigate with Tab, submit with Enter, and close the help dialog with Escape. | Focus is visible and returns to the help button when the dialog closes. |
| Restart the API and reload the page. | History is empty and the old short URL returns HTTP 404. |
