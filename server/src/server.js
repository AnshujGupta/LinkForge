import express from 'express';
import { createStore } from './store.js';

function parseUrl(value) {
  if (typeof value !== 'string') return null;

  const input = value.trim();
  if (!/^https?:\/\/[^/\\\s]/i.test(input) || /[\\\x00-\x1f\x7f]/.test(input)) {
    return null;
  }

  try {
    const url = new URL(input);
    return url.username || url.password ? null : url;
  } catch {
    return null;
  }
}

function isValidAlias(alias) {
  return typeof alias === 'string'
    && /^[a-zA-Z0-9_-]{3,32}$/.test(alias)
    && !/^(api|health)$/i.test(alias);
}

export function createApp({ baseUrl = 'http://localhost:3000' } = {}) {
  const base = parseUrl(baseUrl);
  if (!base || /[?#]/.test(base.href)) {
    throw new Error('BASE_URL must be an HTTP(S) URL without credentials, query or fragment.');
  }

  const store = createStore(base.href.replace(/\/+$/, ''));
  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/health', (req, res) => {
    res.json({ data: { status: 'ok' } });
  });

  app.post('/api/shorten', express.json(), (req, res) => {
    const url = parseUrl(req.body?.url);
    if (!url) {
      return res.status(400).json({ error: 'Enter an HTTP or HTTPS URL without credentials.' });
    }

    const { alias } = req.body;
    if (alias !== undefined && !isValidAlias(alias)) {
      return res.status(400).json({
        error: 'Use 3–32 letters, numbers, hyphens or underscores. “api” and “health” are reserved.'
      });
    }

    const link = store.create(url.href, alias);
    if (!link) {
      return res.status(409).json({ error: 'That alias is already taken. Try another one.' });
    }
    res.status(201).json({ data: link });
  });

  app.get('/api/links', (req, res) => {
    res.json({ data: store.list() });
  });

  app.get('/api/links/:code', (req, res, next) => {
    const link = store.get(req.params.code);
    if (!link) return next();
    res.json({ data: link });
  });

  app.get('/:code', (req, res, next) => {
    const link = store.get(req.params.code);
    if (!link) return next();
    if (req.method === 'GET') link.clicks += 1;
    res.status(302).location(link.url).end();
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Link or route not found.' });
  });

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Send valid JSON.' });
    }
    if (error.status >= 400 && error.status < 500) {
      return res.status(error.status).json({ error: 'Invalid request.' });
    }
    console.error(error);
    res.status(500).json({ error: 'Unable to process your request.' });
  });

  return app;
}
