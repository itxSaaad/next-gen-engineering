import { createServer } from 'node:http';
import { hostname } from 'node:os';
import { readFile } from 'node:fs/promises';

const reports = [
  { id: 5, title: 'Weekly activity', category: 'activity' },
  { id: 4, title: 'Monthly activity', category: 'activity' },
  { id: 3, title: 'Capacity summary', category: 'capacity' },
  { id: 2, title: 'Daily activity', category: 'activity' },
  { id: 1, title: 'Capacity baseline', category: 'capacity' }
];

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(body);
}

export function createApp({ version = 'development', instance = hostname() } = {}) {
  let draining = false;
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
      if (url.pathname === '/health/live') return sendJson(res, 200, { status: 'alive' });
      if (draining) return sendJson(res, 503, { status: 'draining' });
      if (url.pathname === '/health/ready') return sendJson(res, 200, { status: 'ready', version });
      if (url.pathname === '/api/meta') return sendJson(res, 200, { version, instance });
      if (url.pathname === '/api/reports') {
        const rawLimit = url.searchParams.get('limit') ?? '3';
        const rawAfter = url.searchParams.get('after');
        const category = url.searchParams.get('category');
        if (!/^\d+$/.test(rawLimit) || Number(rawLimit) < 1 || Number(rawLimit) > 50 ||
            (rawAfter !== null && (!/^\d+$/.test(rawAfter) || !Number.isSafeInteger(Number(rawAfter)))) ||
            (category !== null && !['activity', 'capacity'].includes(category))) {
          return sendJson(res, 400, { error: 'Invalid pagination or category' });
        }
        const filtered = reports.filter(report =>
          (category === null || report.category === category) &&
          (rawAfter === null || report.id < Number(rawAfter))
        );
        const page = filtered.slice(0, Number(rawLimit));
        const next = filtered.length > page.length ? String(page.at(-1).id) : null;
        return sendJson(res, 200, { items: page, next });
      }
      if (url.pathname === '/') {
        const page = await readFile(new URL('./index.html', import.meta.url), 'utf8');
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        return res.end(page);
      }
      return sendJson(res, 404, { error: 'Not found' });
    } catch {
      if (!res.headersSent) return sendJson(res, 500, { error: 'Request failed' });
      res.end();
    }
  });
  return { server, beginDrain: () => { draining = true; } };
}
