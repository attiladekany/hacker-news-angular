import { expect, test } from '@playwright/test';

test('opens the Hacker News discussion from an Ask story title in grid layout', async ({ page }) => {
  const askItem = {
    id: 101,
    title: 'Ask HN: Example question',
    by: 'tester',
    score: 42,
    time: 1700000000,
    type: 'ask',
  };

  await page.route('**/topstories.json**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([askItem.id]),
    });
  });

  await page.route('**/item/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(askItem),
    });
  });

  await page.route('**/api/items/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        page: 1,
        size: 1,
        hasMore: false,
        entities: [askItem],
      }),
    });
  });

  await page.context().route('https://news.ycombinator.com/**', async (route) => {
    await route.fulfill({ status: 200, contentType: 'text/html', body: 'Ask story' });
  });

  await page.goto('/news/top');
  await page.getByRole('button', { name: 'Side nav' }).click();
  await page.getByRole('radio', { name: 'Grid' }).click();

  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    page.locator('.tile-title').first().click(),
  ]);

  await expect(popup).toHaveURL('https://news.ycombinator.com/item?id=101');
});

test('keeps a favorite title after navigating to a different feed', async ({ page }) => {
  const topItem = {
    id: 101,
    title: 'Top feed favorite title',
    by: 'tester',
    score: 42,
    time: 1700000000,
    type: 'story',
    url: 'https://example.com/top-story',
  };
  const askItem = {
    id: 202,
    title: 'Ask feed story',
    by: 'another-tester',
    score: 21,
    time: 1700000001,
    type: 'ask',
  };
  const items = new Map([
    [topItem.id, topItem],
    [askItem.id, askItem],
  ]);

  await page.route('**/topstories.json**', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([topItem.id]) });
  });
  await page.route('**/askstories.json**', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([askItem.id]) });
  });
  await page.route('**/item/**', async (route) => {
    const itemId = Number(new URL(route.request().url()).pathname.match(/\/item\/(\d+)\.json$/)?.[1]);
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(items.get(itemId)),
    });
  });

  await page.goto('/news/top');
  await page.getByRole('button', { name: 'Side nav' }).click();
  await page.getByRole('radio', { name: 'Grid' }).click();
  await page.locator('.favorite-icon').first().click();
  await expect(page.locator('.favorite-icon.active')).toHaveCount(1);

  await page.goto('/news/ask');
  await page.getByRole('button', { name: 'Side nav' }).click();
  await expect(page.locator('.favorite-list-item a')).toHaveText(topItem.title);
});
