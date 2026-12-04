import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';

let server;
let browser;
let url;
before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  url = server.resolvedUrls.local[0];
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  await mkdir('test-results', { recursive: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

test('mobile diagnosis, comparison, shortlist and first action survive the intended navigation', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.setDefaultTimeout(8000);
  try {
    await page.goto(url);
    await page.getByRole('heading', { name: /自分に合う資格を/ }).waitFor();
    await page.locator('.hero-media img').evaluate((image) => image.decode());
    const hero = page.locator('.hero');
    assert.ok(await hero.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return bounds.left === 0 && Math.round(bounds.right) === document.documentElement.clientWidth;
    }));
    assert.ok(await page.evaluate(async () => {
      const fonts = await document.fonts.load('700 24px "QualiMatch Noto Serif JP"', '自分に合う資格');
      return fonts.some((font) => font.status === 'loaded');
    }));
    await page.screenshot({ path: 'test-results/mobile-home.png', fullPage: true });
    await page.getByRole('link', { name: '無料で資格診断' }).click();
    const next = page.getByRole('button', { name: '次の質問へ' });
    await next.waitFor();
    assert.ok(await next.isDisabled());
    await page.screenshot({ path: 'test-results/mobile-quiz.png', fullPage: true });
    await page.getByRole('radio').first().check();
    await next.click();
    await page.reload();
    await page.getByRole('heading', { name: 'その中で、いちばん学んでみたいのは？' }).waitFor();
    await page.getByRole('button', { name: '戻る' }).click();
    assert.ok(await page.getByRole('radio').first().isChecked());
    await page.getByRole('radio').nth(1).check();
    await next.click();
    await page.getByRole('radio', { name: '英語', exact: true }).check();
    await next.click();
    await page.getByRole('heading', { name: '英語で、今いちばん伸ばしたい力は？' }).waitFor();
    await page.getByRole('button', { name: '戻る' }).click();
    await page.getByRole('button', { name: '戻る' }).click();
    await page.getByRole('radio').first().check();
    await next.click();
    assert.ok(await next.isDisabled());
    for (let i = 1; i < 10; i++) {
      assert.ok(await page.getByRole('radio').count() <= 4);
      await page.getByRole('radio').nth(i === 9 ? 2 : 0).check();
      await page.getByRole('button', { name: i === 9 ? '結果を見る' : '次の質問へ' }).click();
    }
    await page.getByRole('heading', { name: 'あなたに合いそうな資格' }).waitFor();
    assert.equal(await page.locator('article').count(), 3);
    await page.getByRole('heading', { name: /あなたには、.*ITパスポート.*がお似合いです/ }).waitFor();
    await page.reload();
    await page.getByRole('link', { name: '学べることと始め方を見る' }).waitFor();
    await page.screenshot({ path: 'test-results/mobile-results.png', fullPage: true });
    await page.getByText('回答を見直す', { exact: true }).click();
    await page.getByRole('button', { name: '質問1の回答を変更', exact: true }).click();
    await page.getByRole('heading', { name: 'まずは、どんなことが気になる？' }).waitFor();
    assert.ok(await page.getByRole('heading', { name: 'まずは、どんなことが気になる？' }).evaluate((element) => element === document.activeElement));
    await page.getByRole('button', { name: '結果を見る' }).click();
    await page.getByRole('heading', { name: 'あなたに合いそうな資格' }).waitFor();
    const first = page.locator('article').first();
    assert.match(await first.innerText(), /ITパスポート/);
    await first.getByRole('button', { name: '保存', exact: true }).click();
    for (let i = 0; i < 3; i++) {
      await page.getByRole('button', { name: '比較に追加' }).first().click();
    }
    await page.getByRole('link', { name: '選んだ資格を比較' }).click();
    await page.getByRole('table').waitFor();
    assert.equal(await page.getByRole('table').getByRole('link', { name: /の公式サイト/ }).count(), 3);
    assert.equal(await page.getByRole('columnheader').count(), 4);
    assert.ok(await page.getByRole('table').evaluate((table) => {
      const viewport = table.parentElement.getBoundingClientRect();
      const secondQualification = table.rows[0].cells[2].getBoundingClientRect();
      return secondQualification.right <= viewport.right + 2;
    }));
    const brief = page.getByRole('checkbox', { name: '申込みに関わる項目だけ表示' });
    await brief.check();
    assert.equal(await page.getByRole('rowheader', { name: '活用場面' }).count(), 0);
    assert.equal(await page.getByRole('rowheader', { name: '費用' }).count(), 1);
    await brief.uncheck();
    const shared = page.getByRole('checkbox', { name: '同じ内容の行を隠す' });
    await shared.check();
    assert.equal(await page.getByRole('rowheader', { name: '費用' }).count(), 1);
    await shared.uncheck();
    await page.screenshot({ path: 'test-results/mobile-compare.png', fullPage: true });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByRole('button', { name: /を比較から外す/ }).last().click();
    assert.equal(await page.getByRole('columnheader').count(), 3);
    await page.getByRole('link', { name: 'お気に入り' }).click();
    await page.getByRole('link', { name: 'ITパスポート', exact: true }).click();
    await page.getByRole('heading', { name: '今日からの行動プラン' }).waitFor();
    await page.getByRole('button', { name: '受験情報', exact: true }).click();
    assert.ok(await page.getByRole('heading', { name: '受験情報', exact: true }).evaluate((element) => element === document.activeElement));
    await page.screenshot({ path: 'test-results/mobile-detail.png', fullPage: true });
    await page.getByRole('checkbox').first().check();
    await page.getByRole('checkbox', { name: /知らなかった用語/ }).check();
    assert.match(await page.getByRole('status').innerText(), /1 \/ 3/);
    await page.reload();
    assert.ok(await page.getByRole('checkbox', { name: /知らなかった用語/ }).isChecked());
    assert.ok(await page.getByRole('checkbox').first().isChecked());
    assert.ok(await page.getByRole('button', { name: '保存済み' }).isVisible());
    assert.ok(await page.getByRole('link', { name: '経済産業省・受験資格' }).isVisible());
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test('desktop and narrow layout, catalog filters and comparison limit', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(8000);
  try {
    await page.goto(url);
    await page.getByRole('heading', { name: /自分に合う資格を/ }).waitFor();
    await page.screenshot({ path: 'test-results/desktop-home.png', fullPage: true });
    const guide = page.locator('summary').filter({ hasText: '英検とTOEIC L&R、どちらを受ける？' });
    await guide.focus();
    await page.keyboard.press('Enter');
    await guide.locator('..').getByRole('link', { name: 'TOEIC L&R 公開テスト' }).waitFor();
    await page.getByRole('searchbox', { name: '資格名・キーワード' }).fill('簿記');
    await page.getByRole('button', { name: '資格を検索' }).click();
    await page.getByRole('heading', { name: '資格を探す' }).waitFor();
    assert.equal(await page.locator('article').count(), 3);
    await page.getByRole('button', { name: '検索「簿記」を解除' }).click();
    assert.equal(await page.locator('article').count(), 32);
    await page.getByRole('link', { name: 'QualiMatch トップ' }).click();
    await page.getByRole('link', { name: /会計・金融/ }).click();
    await page.getByRole('heading', { name: '資格を探す' }).waitFor();
    assert.equal(await page.locator('article').count(), 4);
    await page.getByRole('button', { name: '絞り込みを解除' }).click();
    assert.equal(await page.locator('article').count(), 32);
    const search = page.getByRole('searchbox');
    await search.fill('簿記');
    assert.equal(await page.locator('article').count(), 3);
    await page.getByRole('button', { name: '語学', exact: true }).click();
    await page.getByText(/条件に合う資格が見つかりませんでした/).waitFor();
    await search.fill('');
    assert.equal(await page.locator('article').count(), 6);
    await page.getByRole('combobox', { name: '資格・試験の区分' }).selectOption('スコア試験');
    assert.equal(await page.locator('article').count(), 1);
    await page.getByRole('combobox', { name: '資格・試験の区分' }).selectOption('');
    await page.getByRole('button', { name: 'すべて', exact: true }).click();
    assert.equal(await page.getByRole('link', { name: /の公式サイト/ }).count(), 32);
    await page.screenshot({ path: 'test-results/desktop-catalog.png', fullPage: true });
    await page.getByRole('combobox', { name: '並び替え' }).selectOption('fee');
    assert.match(await page.locator('article').first().innerText(), /日商簿記 初級/);
    await page.getByRole('combobox', { name: '並び替え' }).selectOption('featured');
    await search.fill('宅建 契約');
    assert.equal(await page.locator('article').count(), 1);
    await page.getByRole('link', { name: '宅地建物取引士（宅建士）', exact: true }).click();
    await page.getByText('今日の15分', { exact: true }).waitFor();
    assert.ok(await page.getByText('今日の15分', { exact: true }).isVisible());
    await page.getByRole('heading', { name: '合格後・受験後' }).waitFor();
    assert.equal(await page.getByRole('link', { name: '申込・日程を確認' }).getAttribute('href'), 'https://www.retio.or.jp/exam/');
    assert.equal(await page.getByRole('link', { name: '宅建試験の過去問題と正解を見る' }).getAttribute('target'), '_blank');
    await page.getByRole('link', { name: '資格一覧へ' }).click();
    await search.fill('');
    const add = page.getByRole('button', { name: '比較に追加' });
    for (let i = 0; i < 3; i++) await add.first().click();
    assert.ok(await add.first().isDisabled());
    await page.setViewportSize({ width: 320, height: 680 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  } finally {
    await page.close();
  }
});
