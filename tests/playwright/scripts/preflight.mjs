import { once } from 'node:events';
import { createServer } from 'node:net';

export const loopback = '127.0.0.1';

export async function checkLoopback() {
  const socket = createServer();
  try {
    await once(socket.listen(0, loopback), 'listening');
  } catch (error) {
    throw new Error(`Cannot bind a test service on ${loopback} (${error.code ?? error.message}). See the runner README for runtime permissions.`, { cause: error });
  } finally {
    if (socket.listening) await new Promise(resolve => socket.close(resolve));
  }
}

export async function checkBrowsers(browsers, launch) {
  const results = {};
  for (const browser of browsers) {
    try {
      results[browser] = { status: 'ready', version: await launch(browser) };
    } catch (error) {
      results[browser] = { status: 'blocked', error: error.message.split('\n')[0] };
    }
  }
  return results;
}

export function readinessChecks({ api, web, admin }) {
  const seed = name => ({
    url: `${api}/${name}`,
    expected: `non-empty seed ${name}`,
    accept: async response => {
      const rows = await response.json();
      return Array.isArray(rows) && rows.length > 0;
    },
  });
  const shell = (origin, path, title) => ({
    url: new URL(path, origin).href,
    expected: `${title} HTML shell`,
    accept: async response => {
      const html = await response.text();
      return html.includes(`<title>${title}</title>`) && html.includes('id="root"');
    },
  });
  return [
    seed('categories'), seed('products'),
    shell(web, '/login', 'frontend-web'), shell(web, '/cart', 'frontend-web'),
    shell(admin, '/', 'frontend-admin'),
  ];
}

export async function probeTarget({ url, expected, accept }, request = fetch, signal) {
  const response = await request(url, { signal, redirect: 'error' });
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`);
  if (!await accept(response)) throw new Error(`${url} did not return ${expected}`);
}
