import { expect, test } from '@playwright/test';

test.describe('SauceDemo login', () => {
  test('LOGIN-001: Successful login with standard_user', async ({ page }) => {
    await page.goto('https://www.saucedemo.com/');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/inventory\.html$/);
    await expect(page.getByText('Products', { exact: true })).toBeVisible();
  });

  test('LOGIN-002: Invalid username and password display an error', async ({ page }) => {
    await page.goto('https://www.saucedemo.com/');
    await page.getByPlaceholder('Username').fill('invalid_user');
    await page.getByPlaceholder('Password').fill('invalid_password');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(
      page.getByText(
        'Epic sadface: Username and password do not match any user in this service',
        { exact: true },
      ),
    ).toBeVisible();
  });

  test('LOGIN-003: Empty username displays the username-required error', async ({
    page,
  }) => {
    await page.goto('https://www.saucedemo.com/');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(
      page.getByText('Epic sadface: Username is required', { exact: true }),
    ).toBeVisible();
  });

  test('LOGIN-004: Empty password displays the password-required error', async ({
    page,
  }) => {
    await page.goto('https://www.saucedemo.com/');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(
      page.getByText('Epic sadface: Password is required', { exact: true }),
    ).toBeVisible();
  });

  test('LOGIN-005: locked_out_user displays the locked-out error', async ({
    page,
  }) => {
    await page.goto('https://www.saucedemo.com/');
    await page.getByPlaceholder('Username').fill('locked_out_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(
      page.getByText('Epic sadface: Sorry, this user has been locked out.', {
        exact: true,
      }),
    ).toBeVisible();
  });

  test('LOGIN-006: Valid username with incorrect password displays an error', async ({
    page,
  }) => {
    await page.goto('https://www.saucedemo.com/');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('incorrect_password');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(
      page.getByText(
        'Epic sadface: Username and password do not match any user in this service',
        { exact: true },
      ),
    ).toBeVisible();
  });
});
