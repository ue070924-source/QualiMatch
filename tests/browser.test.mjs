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

async function open(options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  return { context, page, errors };
}

const heading = (page, name) => page.getByRole('heading', { name }).waitFor();
const choice = (page, index) => page.locator('.choice').nth(index);
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

/** 回答を選び、次の質問番号が表示されるまで待つ */
async function answer(page, number, index) {
  await page.getByText(`質問 ${number} / 8`).waitFor();
  await choice(page, index).click();
}

test('スマホ: トップから診断して、共有・比較・保存・行動チェックまで使える', async () => {
  const { context, page, errors } = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    await page.goto(url);
    await heading(page, /あなたに合う資格が/);
    assert.ok(await page.evaluate(async () => (await document.fonts.load('700 24px "BIZ UDPGothic"', '資格')).length > 0));
    assert.ok(await fits(page));
    await page.screenshot({ path: 'test-results/mobile-home.png', fullPage: true });

    // お金 > 会社やお店のお金 > 簿記
    await choice(page, 2).click();
    await heading(page, 'その中で学んでみたいのは？');
    await answer(page, 2, 0);
    await page.getByText('質問 3 / 8').waitFor();
    await page.reload();
    await heading(page, 'お金の何が分かるようになりたい？');
    await page.getByRole('button', { name: '前の質問に戻る' }).click();
    await heading(page, 'その中で学んでみたいのは？');
    assert.equal(await choice(page, 0).getAttribute('aria-pressed'), 'true');
    await page.getByRole('button', { name: '回答を変えずに次へ' }).click();
    await page.screenshot({ path: 'test-results/mobile-quiz.png', fullPage: true });
    for (const [offset, index] of [0, 0, 0, 0, 0, 0].entries()) await answer(page, offset + 3, index);

    await heading(page, /に合わせた3件/);
    assert.equal(await page.locator('.pick').count(), 3);
    assert.match(page.url(), /#\/results\/20000000$/);
    assert.match(await page.locator('.pick').first().innerText(), /日商簿記/);
    assert.ok(await fits(page));
    await page.screenshot({ path: 'test-results/mobile-results.png', fullPage: true });

    // 回答を1つ変えると、残りを答え直さずに結果へ戻る
    await page.getByText('回答を見直す').click();
    await page.getByRole('button', { name: '質問8の回答を変える' }).click();
    await answer(page, 8, 2);
    await heading(page, /に合わせた3件/);
    assert.match(page.url(), /#\/results\/20000002$/);

    // 共有リンクは別の人にも同じ3件を表示し、その人の回答は上書きしない
    const names = await page.locator('.pick h2').allInnerTexts();
    const other = await open({ viewport: { width: 390, height: 844 } });
    await other.page.goto(page.url());
    await other.page.getByText('これは共有された診断結果です。').waitFor();
    assert.deepEqual(await other.page.locator('.pick h2').allInnerTexts(), names);
    assert.equal(await other.page.getByText('回答を見直す').count(), 0);
    await other.page.goto(url + '#/results/99999999');
    await heading(other.page, '表示できる診断結果がありません');
    assert.deepEqual(other.errors, []);
    await other.context.close();

    await page.locator('.pick').first().getByRole('button', { name: '保存する' }).click();
    await page.getByRole('button', { name: 'この3件を表で比べる' }).click();
    await page.getByRole('table').waitFor();
    assert.equal(await page.locator('.compare thead th').count(), 3);
    assert.ok(await fits(page));
    await page.getByRole('checkbox', { name: '申込み前に必要な項目だけ' }).check();
    assert.equal(await page.getByText('向いている人', { exact: true }).count(), 0);
    await page.screenshot({ path: 'test-results/mobile-compare.png', fullPage: true });
    await page.reload();
    assert.equal(await page.locator('.compare thead th').count(), 3);
    await page.getByRole('button', { name: /を比較から外す/ }).last().click();
    assert.equal(await page.locator('.compare thead th').count(), 2);

    await page.getByRole('navigation', { name: 'メインメニュー' }).getByRole('link', { name: /保存/ }).click();
    await heading(page, '保存した資格');
    await page.locator('tbody th a').first().click();
    await heading(page, '受験の条件と方式');
    // 受験条件は、行動チェックより先に表示する
    const conditionTop = (await page.getByRole('heading', { name: '受験の条件と方式' }).boundingBox()).y;
    const startTop = (await page.getByRole('heading', { name: '始めるための3つ' }).boundingBox()).y;
    assert.ok(conditionTop < startTop);
    await page.getByRole('checkbox').nth(1).check();
    await page.getByText('1 / 3 完了').waitFor();
    await page.reload();
    assert.ok(await page.getByRole('checkbox').nth(1).isChecked());
    assert.ok(await fits(page));
    await page.screenshot({ path: 'test-results/mobile-detail.png', fullPage: true });

    await page.goto(url + '#/about');
    await page.getByRole('button', { name: 'このブラウザの保存内容をすべて消す' }).click();
    await page.goto(url + '#/saved');
    await page.getByText('まだ保存した資格はありません。').waitFor();
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
});

test('PCと狭い画面: 検索、絞り込み、比較の上限、はみ出し', async () => {
  const { context, page, errors } = await open({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await heading(page, /あなたに合う資格が/);
    await page.screenshot({ path: 'test-results/desktop-home.png', fullPage: true });
    await page.getByRole('button', { name: 'この2つを表で比べる' }).first().click();
    assert.equal(await page.locator('.compare thead th').count(), 2);
    await page.getByRole('button', { name: /を比較から外す/ }).first().click();
    await page.getByRole('button', { name: /を比較から外す/ }).first().click();

    await page.goto(url + '#/catalog');
    const rows = page.locator('tbody tr');
    assert.equal(await rows.count(), 41);
    const search = page.getByRole('searchbox', { name: 'キーワード' });
    await search.fill('簿記');
    assert.ok(await rows.count() >= 3);
    await search.fill('ぱわぽ');
    assert.equal(await rows.count(), 1);
    await search.fill('存在しない言葉');
    await page.getByRole('button', { name: 'すべての資格を表示' }).click();
    assert.equal(await rows.count(), 41);
    await page.getByRole('combobox', { name: '受験料' }).selectOption('5000');
    for (const text of await page.locator('td[data-label="受験料"] .fee > span').allInnerTexts()) {
      assert.ok(Number(text.replace(/\D/g, '')) <= 5000, text);
    }
    await page.getByRole('button', { name: '条件をすべて解除' }).click();
    await page.getByRole('combobox', { name: '並び順' }).selectOption('fee');
    assert.match(await rows.first().innerText(), /初級/);
    await page.screenshot({ path: 'test-results/desktop-catalog.png', fullPage: true });

    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: '比較に追加', exact: true }).first().click();
    assert.ok(await page.getByRole('button', { name: '比較は3件まで' }).first().isDisabled());
    await search.fill('宅建 契約');
    assert.equal(await rows.count(), 1);
    await page.getByRole('link', { name: '宅地建物取引士（宅建士）' }).click();
    await heading(page, '合格した後');
    assert.equal(await page.getByRole('link', { name: '申込みと日程を確認する' }).getAttribute('target'), '_blank');

    await page.setViewportSize({ width: 320, height: 680 });
    for (const route of ['', 'diagnosis', 'results/20000002', 'catalog', 'compare', 'saved', 'about', 'qualification/denken3']) {
      await page.goto(url + '#/' + route);
      await page.locator('h1').first().waitFor();
      assert.ok(await fits(page), route);
    }
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
});
