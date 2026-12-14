const test = require('node:test');
const assert = require('node:assert');
const { findRestaurants } = require('./places');

const mk = (calls) => async (url) => {
  calls.push(url);
  const body = url.includes('keyword.json')
    ? { documents: [{ place_name: '센텀시티역', x: '129.131', y: '35.169' }] }
    : { documents: [{ id: '1', place_name: '맛집', category_name: '음식점 > 한식', road_address_name: '부산 해운대구',
        phone: '051-1', x: '129.13', y: '35.17', distance: '120', place_url: 'http://p' }] };
  return { ok: true, json: async () => body };
};

test('지역명 → 중심좌표 → FD6 반경검색', async () => {
  const calls = [];
  const r = await findRestaurants({ q: '센텀시티역', radius: 500, key: 'k', fetchFn: mk(calls) });
  assert.equal(r.center.name, '센텀시티역');
  assert.equal(r.places[0].lat, 35.17);
  assert.match(calls[1], /category_group_code=FD6/);
  assert.match(calls[1], /radius=500/);
});

test('쿼터 초과(429)는 status를 유지', async () => {
  await assert.rejects(
    findRestaurants({ q: 'a', key: 'k', fetchFn: async () => ({ ok: false, status: 429 }) }),
    (e) => e.status === 429);
});
