// 카카오 로컬 API 호출 로직. 약관상 결과를 저장/캐시하지 않고 매 요청마다 실시간 호출한다.
const BASE = 'https://dapi.kakao.com/v2/local/search';

async function kakao(path, params, key, fetchFn = fetch) {
  const url = `${BASE}/${path}?${new URLSearchParams(params)}`;
  const res = await fetchFn(url, { headers: { Authorization: `KakaoAK ${key}` } });
  if (!res.ok) {
    const err = new Error(`Kakao API ${res.status}`);
    err.status = res.status; // 429 = 쿼터 초과
    throw err;
  }
  return res.json();
}

const pick = (d) => ({
  id: d.id, name: d.place_name, category: d.category_name,
  address: d.road_address_name || d.address_name, phone: d.phone,
  lat: Number(d.y), lng: Number(d.x), distance: d.distance ? Number(d.distance) : null,
  url: d.place_url,
});

// 지역명 → 중심 좌표 → 반경 내 음식점(FD6)
async function findRestaurants({ q, radius = 1000, size = 15, key, fetchFn }) {
  const r = Math.min(Math.max(Number(radius) || 1000, 100), 20000);
  const center = await kakao('keyword.json', { query: q, size: 1 }, key, fetchFn);
  const c = center.documents[0];
  if (!c) return { center: null, places: [] };
  const list = await kakao('category.json', {
    category_group_code: 'FD6', x: c.x, y: c.y, radius: r, sort: 'distance',
    size: Math.min(Number(size) || 15, 15),
  }, key, fetchFn);
  return {
    center: { name: c.place_name, lat: Number(c.y), lng: Number(c.x) },
    places: list.documents.map(pick),
  };
}

module.exports = { findRestaurants };
