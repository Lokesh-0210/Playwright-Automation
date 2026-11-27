import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('https://www.saucedemo.com/');
  await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
  await page.getByRole('textbox', { name: 'Password' }).fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.getByText('Products', { exact: true })).toBeVisible();
});

test('PROD-001: Verify all six products are displayed', async ({ page }) => {
  await expect(page.locator('.inventory_item')).toHaveCount(6);
});

test('PROD-002: Verify all product names and prices', async ({ page }) => {
  const products = [
    { name: 'Sauce Labs Backpack', price: '$29.99' },
    { name: 'Sauce Labs Bike Light', price: '$9.99' },
    { name: 'Sauce Labs Bolt T-Shirt', price: '$15.99' },
    { name: 'Sauce Labs Fleece Jacket', price: '$49.99' },
    { name: 'Sauce Labs Onesie', price: '$7.99' },
    { name: 'Test.allTheThings() T-Shirt (Red)', price: '$15.99' },
  ];

  for (const product of products) {
    const productCard = page
      .locator('.inventory_item')
      .filter({ hasText: product.name });

    await expect(productCard).toHaveCount(1);
    await expect(productCard.getByText(product.name, { exact: true })).toBeVisible();
    await expect(productCard.getByText(product.price, { exact: true })).toBeVisible();
  }
});

test('PROD-003: Verify that a user can add Sauce Labs Backpack to the cart', async ({
  page,
}) => {
  const backpackCard = page
    .locator('.inventory_item')
    .filter({ hasText: 'Sauce Labs Backpack' });

  await expect(backpackCard).toHaveCount(1);
  await backpackCard.getByRole('button', { name: 'Add to cart' }).click();

  await expect(backpackCard.getByRole('button', { name: 'Remove' })).toBeVisible();
  await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
});

test('PROD-004: Verify the cart badge updates when adding multiple products', async ({
  page,
}) => {
  const backpackCard = page
    .locator('.inventory_item')
    .filter({ hasText: 'Sauce Labs Backpack' });
  const bikeLightCard = page
    .locator('.inventory_item')
    .filter({ hasText: 'Sauce Labs Bike Light' });
  const cartBadge = page.locator('.shopping_cart_badge');

  await backpackCard.getByRole('button', { name: 'Add to cart' }).click();
  await expect(cartBadge).toHaveText('1');

  await bikeLightCard.getByRole('button', { name: 'Add to cart' }).click();
  await expect(cartBadge).toHaveText('2');
});

test('PROD-005: Verify a user can remove a product from the cart', async ({ page }) => {
  const backpackCard = page
    .locator('.inventory_item')
    .filter({ hasText: 'Sauce Labs Backpack' });
  const cartBadge = page.locator('.shopping_cart_badge');

  await backpackCard.getByRole('button', { name: 'Add to cart' }).click();
  await expect(cartBadge).toHaveText('1');

  await backpackCard.getByRole('button', { name: 'Remove' }).click();

  await expect(
    backpackCard.getByRole('button', { name: 'Add to cart' }),
  ).toBeVisible();
  await expect(cartBadge).toBeHidden();
});

test('PROD-006: Verify product sorting by Name (A to Z)', async ({ page }) => {
  await page.getByRole('combobox', { name: 'Sort products' }).selectOption({
    label: 'Name (A to Z)',
  });

  const productNames = await page.locator('.inventory_item_name').allTextContents();
  const sortedProductNames = [...productNames].sort((first, second) =>
    first.localeCompare(second),
  );

  expect(productNames).toEqual(sortedProductNames);
});

test('PROD-007: Verify product sorting by Name (Z to A)', async ({ page }) => {
  await page.getByRole('combobox', { name: 'Sort products' }).selectOption({
    label: 'Name (Z to A)',
  });

  const productNames = await page.locator('.inventory_item_name').allTextContents();
  const sortedProductNames = [...productNames].sort((first, second) =>
    second.localeCompare(first),
  );

  expect(productNames).toEqual(sortedProductNames);
});

test('PROD-008: Verify sorting products by Price (low to high)', async ({ page }) => {
  await page.getByRole('combobox', { name: 'Sort products' }).selectOption({
    label: 'Price (low to high)',
  });

  const displayedPrices = await page.locator('.inventory_item_price').allTextContents();
  const prices = displayedPrices.map((price) => Number(price.replace('$', '')));
  const sortedPrices = [...prices].sort((first, second) => first - second);

  expect(prices).toEqual(sortedPrices);
});

test('PROD-009: Verify sorting products by Price (high to low)', async ({ page }) => {
  await page.getByRole('combobox', { name: 'Sort products' }).selectOption({
    label: 'Price (high to low)',
  });

  const displayedPrices = await page.locator('.inventory_item_price').allTextContents();
  const prices = displayedPrices.map((price) => Number(price.replace('$', '')));
  const sortedPrices = [...prices].sort((first, second) => second - first);

  expect(prices).toEqual(sortedPrices);
});

test('PROD-010: Verify clicking a product opens its details page', async ({ page }) => {
  const backpackCard = page
    .locator('.inventory_item')
    .filter({ hasText: 'Sauce Labs Backpack' });

  await expect(backpackCard).toHaveCount(1);
  await backpackCard.locator('.inventory_item_name').click();

  await expect(page.locator('div.inventory_details')).toBeVisible();
  await expect(page.getByText('Sauce Labs Backpack', { exact: true })).toBeVisible();
  await expect(page.getByText('$29.99', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add to cart' })).toBeVisible();
});

test('PROD-011: Verify the navigation menu opens and displays menu options', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Open Menu' }).click();

  await expect(
    page.getByRole('navigation').getByRole('button', { name: 'All Items', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('navigation').getByRole('link', { name: 'About', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('navigation').getByRole('button', { name: 'Logout', exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('navigation')
      .getByRole('button', { name: 'Reset App State', exact: true }),
  ).toBeVisible();
});

test('PROD-012: Verify the cart page displays the selected product correctly', async ({
  page,
}) => {
  const backpackCard = page
    .locator('.inventory_item')
    .filter({ hasText: 'Sauce Labs Backpack' });

  await backpackCard.getByRole('button', { name: 'Add to cart' }).click();
  await page.locator('.shopping_cart_link').click();

  await expect(page.getByText('Your Cart', { exact: true })).toBeVisible();
  const cartItem = page.locator('.cart_item').filter({
    hasText: 'Sauce Labs Backpack',
  });
  await expect(cartItem).toHaveCount(1);
  await expect(
    cartItem.getByText('Sauce Labs Backpack', { exact: true }),
  ).toBeVisible();
  await expect(cartItem.getByText('$29.99', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Checkout' })).toBeVisible();
});
