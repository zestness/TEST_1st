# 주변 맛집 지도 (프로토타입)

지역명(예: 센텀시티역)을 입력하면 반경 내 음식점을 카카오 지도에 마커로 보여줍니다.

## 실행
1. https://developers.kakao.com 에서 앱 생성 → **REST API 키**, **JavaScript 키** 확인
2. 앱 설정의 플랫폼(Web)에 `http://localhost:3000` 등록, 카카오맵 API 활성화
3. `cp .env.example .env` 후 키 입력
4. `npm start` → http://localhost:3000

## 구조
- `places.js`: 지역명 → 좌표(keyword.json) → 반경 내 음식점(category.json, FD6)
- `server.js`: REST 키를 서버에만 두는 프록시 + 정적 서빙 (의존성 없음, Node 20+)
- `public/index.html`: 검색창, 지도, 목록

## 주의
카카오 약관상 로컬 API 결과를 저장/캐시하지 않고 매 요청마다 실시간 호출합니다. 무료 쿼터 초과 시 429를 안내 메시지로 표시합니다.
