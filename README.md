# 🛒 쇼핑 리스트 앱

바닐라 HTML/CSS/JS로 만든 간단한 쇼핑 리스트 웹앱입니다.

## 🌐 라이브 데모

**https://shopping-list-supabase-bay.vercel.app**

## 기능

- 아이템 추가 (Enter 키 또는 추가 버튼)
- 아이템 삭제
- 완료 체크 / 체크 해제
- 전체 / 미완료 / 완료 필터
- 완료 항목 일괄 삭제
- Supabase 데이터베이스에 자동 저장 (새로고침해도 유지)

## 실행 방법

`index.html` 파일을 브라우저에서 바로 열면 됩니다. 별도 서버나 설치 불필요.

## 테스트

[Playwright](https://playwright.dev/) 기반 자동화 테스트 포함.

```bash
npm install
npx playwright install chromium
node shopping-list.test.js
```

## 기술 스택

- HTML5 / CSS3 / Vanilla JavaScript (ES6+)
- [Supabase](https://supabase.com/) — 데이터베이스 (PostgreSQL)
- [Vercel](https://vercel.com/) — 배포
- `crypto.randomUUID()` — 고유 ID 생성
- `accent-color` CSS — 체크박스 스타일링
