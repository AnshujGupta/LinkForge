import { randomInt } from 'node:crypto';

const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function randomCode() {
  return Array.from({ length: 7 }, () => alphabet[randomInt(alphabet.length)]).join('');
}

export function createStore(baseUrl) {
  const links = new Map();

  return {
    create(url, alias) {
      if (alias !== undefined && links.has(alias)) {
        return null;
      }

      let code = alias ?? randomCode();
      while (links.has(code)) {
        code = randomCode();
      }

      const link = {
        code,
        url,
        shortUrl: `${baseUrl}/${code}`,
        clicks: 0,
        createdAt: new Date().toISOString()
      };
      links.set(code, link);
      return link;
    },

    get(code) {
      return links.get(code);
    },

    list() {
      return [...links.values()].reverse();
    }
  };
}
