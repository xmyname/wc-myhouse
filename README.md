# 우리집놀자 v2.0 (Neon SQL + 보안/후기/관리자 업그레이드)

## 업데이트 내역
- **보안 강화 (`api/db.js`, `api/auth.js`)**: `scrypt` 솔트 해싱 및 `timingSafeEqual` 적용. 기존 평문 계정은 첫 로그인 시 자동 해시 업그레이드.
- **후기 & 별점 DB 연동 (`api/reviews.js`)**: 객실 상세 모달에서 별점/후기 작성 가능, 평균 평점 자동 집계.
- **예약/티켓 업그레이드 (`api/bookings.js`)**: 메모 입력, 상태(`CONFIRMED`, `CHECKED_IN`, `CANCELLED`) 변경, 티켓 복사.
- **관리자 콘솔 강화 (`api/users.js`, `index.html`)**: KPI 카드, 관리자 권한 부여/해제, CLI `reviews` 명령 추가.
- **UI 리디자인 (`index.html`)**: 메쉬 히어로, 검색·인원·카테고리 필터, 글래스 헤더, 토스트 알림.

## 적용 방법
1. `wc-myhouse` 저장소에 파일 덮어쓰기 후 `git add . && git commit -m "upgrade v2" && git push`
2. Vercel 배포 완료 후 `/api/init-db` 한 번 접속해 `reviews` 테이블 및 컬럼 반영.
