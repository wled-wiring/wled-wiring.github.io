import { expect, test, type Page } from '@playwright/test';

import { collectPageProblems, isolate } from './helpers';

// Sidebar component search (TODO 88, TODO 89): spaces, hyphens and words written together count as equal,
// in German and English. The components panel is open at start.

// A card title holds the component name followed by its long description; anchored patterns match the name.
const cardTitles = (page: Page) => page.locator('#componentPageDiv .ant-card-head-title');
const cardsNamed = (page: Page, name: RegExp) => cardTitles(page).filter({ hasText: name });

const search = async (page: Page, placeholder: string, query: string) => {
  const input = page.getByPlaceholder(placeholder);
  await input.waitFor({ state: 'visible', timeout: 30_000 });
  await input.fill(query);
};

// The filter must actually filter: a component that does not match is gone.
const expectFiltered = async (page: Page) => {
  await expect(cardsNamed(page, /^WAGO/), 'non-matching WAGO cards hidden').toHaveCount(0);
};

test('German search treats spaces, hyphens and words written together alike', async ({ page, context }) => {
  await isolate(context);
  const problems = collectPageProblems(page);
  await page.goto('/?lng=de');
  const placeholder = 'Komponenten suchen...';

  await search(page, placeholder, 'Relaisboard');
  for (const name of [/^5V-Relais-Board/, /^12V-Relais-Board/, /^24V-Relais-Board/]) {
    await expect(cardsNamed(page, name), String(name)).toHaveCount(1);
  }
  await expectFiltered(page);

  await search(page, placeholder, 'DC Verbinder');
  await expect(cardsNamed(page, /^DC-Verbinder/)).toHaveCount(1);
  await expectFiltered(page);

  await search(page, placeholder, 'xyzxyz');
  await expect(page.getByText('Keine Komponente gefunden')).toBeVisible();
  await expect(cardTitles(page)).toHaveCount(0);

  // A query of only separators counts as no search: the group pills are shown again.
  await search(page, placeholder, ' - ');
  await expect(page.locator('.component-pills')).toBeVisible();
  await expect(cardsNamed(page, /^WAGO/).first()).toBeVisible();
  expect(problems).toEqual([]);
});

test('English search finds names regardless of separators', async ({ page, context }) => {
  await isolate(context);
  const problems = collectPageProblems(page);
  await page.goto('/?lng=en');
  const placeholder = 'Search components...';

  await search(page, placeholder, 'relay-board');
  for (const name of [/^5V Relay Board/, /^12V Relay Board/, /^24V Relay Board/]) {
    await expect(cardsNamed(page, name), String(name)).toHaveCount(1);
  }
  await expectFiltered(page);

  await search(page, placeholder, 'dcconnector');
  await expect(cardsNamed(page, /^DC Connector/)).toHaveCount(1);
  await expectFiltered(page);

  await search(page, placeholder, 'xyzxyz');
  await expect(page.getByText('No components found')).toBeVisible();
  expect(problems).toEqual([]);
});
