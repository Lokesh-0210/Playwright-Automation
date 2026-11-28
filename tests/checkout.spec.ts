
import { expect, test, type Page } from '@playwright/test';

async function addBackpackAndOpenCart(page: Page) {
  await page.goto('https://www.saucedemo.com/');

  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.getByText('Products', { exact: true })).toBeVisible();

  const backpackCard = page
    .locator('.inventory_item')
    .filter({ hasText: 'Sauce Labs Backpack' });

  await backpackCard.getByRole('button', { name: 'Add to cart' }).click();

  await page.locator('.shopping_cart_link').click();

  const cartItem = page
    .locator('.cart_item')
    .filter({ hasText: 'Sauce Labs Backpack' });

  await expect(cartItem).toBeVisible();
}

async function openCheckoutOverview(page: Page) {
  await addBackpackAndOpenCart(page);

  await page.getByRole('button', { name: 'Checkout' }).click();

  await page.getByPlaceholder('First Name').fill('Jane');
  await page.getByPlaceholder('Last Name').fill('Doe');
  await page.getByPlaceholder('Zip/Postal Code').fill('12345');

  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(
    page.getByText('Checkout: Overview', { exact: true }),
  ).toBeVisible();
}

test.describe('SauceDemo checkout', () => {
  test('CHECKOUT-001: Add backpack and verify it is in the cart', async ({
    page,
  }) => {
    await addBackpackAndOpenCart(page);

    const cartItem = page
      .locator('.cart_item')
      .filter({ hasText: 'Sauce Labs Backpack' });

    await expect(cartItem).toHaveCount(1);
    await expect(
      cartItem.getByText('Sauce Labs Backpack', { exact: true }),
    ).toBeVisible();
    await expect(cartItem.locator('.inventory_item_price')).toHaveText('$29.99');
  });

  test('CHECKOUT-002: Continue to checkout information', async ({ page }) => {
    await addBackpackAndOpenCart(page);

    await page.getByRole('button', { name: 'Checkout' }).click();

    await expect(
      page.getByText('Checkout: Your Information', { exact: true }),
    ).toBeVisible();

    await expect(page.getByPlaceholder('First Name')).toBeVisible();
    await expect(page.getByPlaceholder('Last Name')).toBeVisible();
    await expect(page.getByPlaceholder('Zip/Postal Code')).toBeVisible();
  });

  test('CHECKOUT-003: Submit customer information and open overview', async ({
    page,
  }) => {
    await addBackpackAndOpenCart(page);

    await page.getByRole('button', { name: 'Checkout' }).click();

    await page.getByPlaceholder('First Name').fill('Jane');
    await page.getByPlaceholder('Last Name').fill('Doe');
    await page.getByPlaceholder('Zip/Postal Code').fill('12345');

    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(
      page.getByText('Checkout: Overview', { exact: true }),
    ).toBeVisible();
  });

  test('CHECKOUT-004: Verify item details and totals', async ({ page }) => {
    await openCheckoutOverview(page);

    const cartItem = page
      .locator('.cart_item')
      .filter({ hasText: 'Sauce Labs Backpack' });

    await expect(cartItem).toHaveCount(1);
    await expect(
      cartItem.getByText('Sauce Labs Backpack', { exact: true }),
    ).toBeVisible();

    await expect(cartItem.locator('.inventory_item_price')).toHaveText('$29.99');
    await expect(cartItem.locator('.cart_quantity')).toHaveText('1');

    await expect(page.locator('.summary_subtotal_label')).toHaveText(
      'Item total: $29.99',
    );

    await expect(page.locator('.summary_tax_label')).toHaveText('Tax: $2.40');

    await expect(page.locator('.summary_total_label')).toHaveText(
      'Total: $32.39',
    );
  });

  test('CHECKOUT-005: Finish checkout and verify order confirmation', async ({
    page,
  }) => {
    await openCheckoutOverview(page);

    await page.getByRole('button', { name: 'Finish' }).click();

    await expect(
      page.getByText('Thank you for your order!', { exact: true }),
    ).toBeVisible();

    await expect(
      page.getByText('Your order has been dispatched', { exact: false }),
    ).toBeVisible();
  });

  test('CHECKOUT-006: Empty customer information displays an error', async ({
    page,
  }) => {
    await addBackpackAndOpenCart(page);

    await page.getByRole('button', { name: 'Checkout' }).click();

    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(
      page.locator('[data-test="error"]'),
    ).toContainText('First Name is required');
  });
});
