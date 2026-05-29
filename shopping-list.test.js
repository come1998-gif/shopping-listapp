const { chromium } = require('playwright');
const path = require('path');

const FILE_URL = 'file:///' + path.resolve(__dirname, 'shopping-list.html').replace(/\\/g, '/');

let passed = 0;
let failed = 0;

function assert(condition, label) {
  if (condition) {
    console.log(`  ✅ ${label}`);
    passed++;
  } else {
    console.error(`  ❌ ${label}`);
    failed++;
  }
}

(async () => {
  const browser = await chromium.launch({ headless: false, slowMo: 400 });
  const page = await browser.newPage();

  // localStorage 초기화 후 페이지 로드
  await page.goto(FILE_URL);
  await page.evaluate(() => localStorage.removeItem('shopping'));
  await page.reload();

  console.log('\n🧪 쇼핑 리스트 앱 자동 테스트 시작\n');

  // ─────────────────────────────────────────
  console.log('📌 [1] 초기 상태 확인');
  // ─────────────────────────────────────────
  const summary = await page.textContent('#summary');
  assert(summary === '항목 없음', `초기 summary: "${summary}"`);

  const emptyMsg = await page.textContent('.empty');
  assert(emptyMsg === '항목이 없습니다', `빈 상태 메시지 표시`);

  const clearDisabled = await page.$eval('#clear-btn', el => el.disabled);
  assert(clearDisabled === true, '완료 항목 삭제 버튼 비활성화');

  // ─────────────────────────────────────────
  console.log('\n📌 [2] 아이템 추가');
  // ─────────────────────────────────────────

  // Enter 키로 추가
  await page.fill('#input', '사과');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);

  let items = await page.$$('.item');
  assert(items.length === 1, '사과 추가 후 항목 1개');
  assert(await page.textContent('.item-name') === '사과', '항목 이름: 사과');

  // 추가 버튼으로 추가
  await page.fill('#input', '바나나');
  await page.click('.input-area button');
  await page.waitForTimeout(100);

  items = await page.$$('.item');
  assert(items.length === 2, '바나나 추가 후 항목 2개');

  // 세 번째 아이템
  await page.fill('#input', '우유');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);

  items = await page.$$('.item');
  assert(items.length === 3, '우유 추가 후 항목 3개');

  // summary 확인
  const summaryAfterAdd = await page.textContent('#summary');
  assert(summaryAfterAdd === '0 / 3 완료', `3개 추가 후 summary: "${summaryAfterAdd}"`);

  // 빈 입력 무시
  await page.fill('#input', '   ');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);
  items = await page.$$('.item');
  assert(items.length === 3, '공백 입력은 추가되지 않음');

  // ─────────────────────────────────────────
  console.log('\n📌 [3] 아이템 체크 (완료 처리)');
  // ─────────────────────────────────────────

  // 첫 번째 항목(사과) 체크
  await page.click('.item:first-child input[type="checkbox"]');
  await page.waitForTimeout(100);

  const firstItemChecked = await page.$eval('.item:first-child', el => el.classList.contains('checked'));
  assert(firstItemChecked, '사과 체크 후 .checked 클래스 적용');

  const lineThrough = await page.$eval('.item:first-child .item-name', el => getComputedStyle(el).textDecorationLine);
  assert(lineThrough.includes('line-through'), '체크된 항목에 취소선 적용');

  const summaryChecked = await page.textContent('#summary');
  assert(summaryChecked === '1 / 3 완료', `1개 체크 후 summary: "${summaryChecked}"`);

  // 체크 해제
  await page.click('.item:first-child input[type="checkbox"]');
  await page.waitForTimeout(100);
  const unchecked = await page.$eval('.item:first-child', el => el.classList.contains('checked'));
  assert(!unchecked, '체크 해제 후 .checked 클래스 제거');

  // ─────────────────────────────────────────
  console.log('\n📌 [4] 필터 기능');
  // ─────────────────────────────────────────

  // 사과, 바나나 체크
  await page.click('.item:nth-child(1) input[type="checkbox"]'); // 사과 체크
  await page.click('.item:nth-child(2) input[type="checkbox"]'); // 바나나 체크
  await page.waitForTimeout(100);

  // '완료' 필터
  await page.click('.filter-bar button:nth-child(3)');
  await page.waitForTimeout(100);
  let visibleItems = await page.$$('.item');
  assert(visibleItems.length === 2, '완료 필터: 체크된 2개만 표시');

  // '미완료' 필터
  await page.click('.filter-bar button:nth-child(2)');
  await page.waitForTimeout(100);
  visibleItems = await page.$$('.item');
  assert(visibleItems.length === 1, '미완료 필터: 체크 안 된 1개(우유)만 표시');

  // '전체' 필터
  await page.click('.filter-bar button:nth-child(1)');
  await page.waitForTimeout(100);
  visibleItems = await page.$$('.item');
  assert(visibleItems.length === 3, '전체 필터: 3개 모두 표시');

  // ─────────────────────────────────────────
  console.log('\n📌 [5] 아이템 삭제');
  // ─────────────────────────────────────────

  // 세 번째 항목(우유) 삭제
  const deleteButtons = await page.$$('.delete-btn');
  await deleteButtons[2].click();
  await page.waitForTimeout(100);

  items = await page.$$('.item');
  assert(items.length === 2, '우유 삭제 후 항목 2개');

  const names = await page.$$eval('.item-name', els => els.map(el => el.textContent));
  assert(!names.includes('우유'), '우유가 목록에서 제거됨');

  // ─────────────────────────────────────────
  console.log('\n📌 [6] 완료 항목 일괄 삭제');
  // ─────────────────────────────────────────

  const clearBtnEnabled = await page.$eval('#clear-btn', el => el.disabled);
  assert(!clearBtnEnabled, '완료 항목 있을 때 삭제 버튼 활성화');

  await page.click('#clear-btn');
  await page.waitForTimeout(100);

  items = await page.$$('.item');
  assert(items.length === 0, '완료 항목 일괄 삭제 후 0개');

  const summaryFinal = await page.textContent('#summary');
  assert(summaryFinal === '항목 없음', `최종 summary: "${summaryFinal}"`);

  // ─────────────────────────────────────────
  console.log('\n📌 [7] localStorage 저장 확인');
  // ─────────────────────────────────────────

  await page.fill('#input', '지속성 테스트');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);

  await page.reload();
  await page.waitForTimeout(300);

  const reloadedItems = await page.$$('.item');
  assert(reloadedItems.length === 1, '새로고침 후 localStorage 복원');
  const reloadedName = await page.textContent('.item-name');
  assert(reloadedName === '지속성 테스트', `복원된 항목 이름: "${reloadedName}"`);

  // ─────────────────────────────────────────
  console.log(`\n${'─'.repeat(40)}`);
  console.log(`📊 테스트 결과: ${passed + failed}개 중 ✅ ${passed}개 통과, ❌ ${failed}개 실패`);
  if (failed === 0) {
    console.log('🎉 모든 테스트 통과!\n');
  } else {
    console.log('⚠️  일부 테스트 실패\n');
  }

  await page.waitForTimeout(1500);
  await browser.close();
  process.exit(failed > 0 ? 1 : 0);
})();
