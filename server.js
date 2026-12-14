const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { findRestaurants } = require('./places');

// .env 간이 로더 (의존성 없음)
try {
  for (const l of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split('\n')) {
    const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
} catch {}

const { KAKAO_REST_KEY, KAKAO_JS_KEY, PORT = 3000 } = process.env;
const send = (res, code, body, type = 'application/json; charset=utf-8') => {
  res.writeHead(code, { 'Content-Type': type });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
};

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/api/config') return send(res, 200, { jsKey: KAKAO_JS_KEY || '' });
  if (u.pathname === '/api/places') {
    const q = (u.searchParams.get('q') || '').trim();
    if (!q) return send(res, 400, { error: '검색어(q)가 필요합니다.' });
    if (!KAKAO_REST_KEY) return send(res, 500, { error: 'KAKAO_REST_KEY가 설정되지 않았습니다.' });
    try {
      const data = await findRestaurants({
        q, radius: u.searchParams.get('radius'), key: KAKAO_REST_KEY,
      });
      return send(res, 200, data);
    } catch (e) {
      return send(res, e.status === 429 ? 429 : 502, {
        error: e.status === 429 ? '카카오 무료 쿼터를 초과했습니다.' : `검색 실패: ${e.message}`,
      });
    }
  }
  const file = u.pathname === '/' ? 'index.html' : u.pathname.slice(1);
  const full = path.join(__dirname, 'public', path.normalize(file));
  if (!full.startsWith(path.join(__dirname, 'public'))) return send(res, 403, 'forbidden', 'text/plain');
  fs.readFile(full, (err, buf) => err ? send(res, 404, 'not found', 'text/plain') : send(res, 200, buf, 'text/html; charset=utf-8'));
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
