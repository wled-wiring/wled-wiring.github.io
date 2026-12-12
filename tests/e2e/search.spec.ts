import { expect, test, type Page } from '@playwright/test';

import { collectPageProblems, isolate } from './helpers';

// Sidebar component search (TODO 88, TODO 89): spaces, hyphens and words written together count as equal,
// in German and English. The components panel is open at start.

const cardTitles = (page: Page) => page.locator('#componentPageDiv .ant-card-head-title');

const search = async (page: Page, placeholder: string, query: string) => {
  const input = page.getByPlaceholder(placeholder);
  await input.waitFor({ state: 'visible', timeout: 30_000 });
  await input.fill(query);
};

test('German search treats spaces, hyphens and words written together alike', async ({ page, context }) => {
  await isolate(context);
  const problems = collectPageProblems(page);
  await page.goto('/?lng=de');

  await search(page, 'Komponenten suchen...', 'Relaisboard');
  for (const name of ['5V-Relais-Board', '12V-Relais-Board', '24V-Relais-Board']) {
    await expect(cardTitles(page).filter({ hasText: name }), name).toHaveCount(1);
  }

  await search(page, 'Komponenten suchen...', 'DC Verbinder');
  await expect(cardTitles(page).filter({ hasText: 'DC-Verbinder' })).not.toHaveCount(0);

  await search(page, 'Komponenten suchen...', 'xyzxyz');
  await expect(page.getByText('Keine Komponente gefunden')).toBeVisible();
  await expect(cardTitles(page)).toHaveCount(0);

  // Clearing the search shows the group pills again.
  await search(page, 'Komponenten suchen...', '');
  await expect(page.locator('.component-pills')).toBeVisible();
  expect(problems).toEqual([]);
});

test('English search finds hyphen-free names with a hyphenated query', async ({ page, context }) => {
  await isolate(context);
  const problems = collectPageProblems(page);
  await page.goto('/?lng=en');

  await search(page, 'Search components...', 'relay-board');
  for (const name of ['5V Relay Board', '12V Relay Board', '24V Relay Board']) {
    await expect(cardTitles(page).filter({ hasText: name }), name).toHaveCount(1);
  }
  await search(page, 'Search components...', 'dcconnector');
  await expect(cardTitles(page).filter({ hasText: 'DC Connector' })).not.toHaveCount(0);
  expect(problems).toEqual([]);
});
