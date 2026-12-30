import { createApp } from './server.js';

const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

const localUrl = `http://localhost:${port}`;
const app = createApp({ baseUrl: process.env.BASE_URL || localUrl });
app.listen(port, error => {
  if (error) {
    console.error(`Could not start LinkForge API on port ${port}. ${error.message}`);
    process.exitCode = 1;
    return;
  }
  console.log(`LinkForge API listening on ${localUrl}`);
});
