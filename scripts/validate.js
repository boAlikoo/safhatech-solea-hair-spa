import { existsSync, readFileSync } from 'node:fs';

export function readConfig() {
  const data = {};
  for (const key of ['business', 'services', 'barbers', 'offers', 'gallery', 'hours', 'settings', 'theme', 'en', 'ar']) {
    const group = ['en', 'ar'].includes(key) ? 'locales' : 'data';
    const path = '../src/' + group + '/' + key + '.json';
    try {
      data[key] = JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
    } catch (error) {
      throw new Error(path + ': ' + error.message, { cause: error });
    }
  }
  return data;
}

export const assetExists = (path) => existsSync(new URL('../public' + path, import.meta.url));
