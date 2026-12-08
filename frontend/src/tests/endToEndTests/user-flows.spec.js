import { test, expect } from "@playwright/test";

test.describe("user flows", () => {
  test("registration page submits a new account", async ({
    page,
  }, testInfo) => {
    const uniqueUser =
      `playwright-${Date.now()}-${testInfo.project.name}`;

    await page.goto("/register");

    await page
      .getByLabel("Username")
      .fill(uniqueUser);

    await page
      .getByLabel("Email")
      .fill(`${uniqueUser}@example.com`);

    await page
      .getByLabel("Password")
      .fill("password123");

    await page
      .getByRole("button", { name: "Register" })
      .click();

    await expect(page).toHaveURL(/\/login$/);
  });

  test("login leads to a protected page", async ({ page }) => {
    const username = process.env.TEST_USERNAME;
    const password = process.env.TEST_PASSWORD;

    test.skip(
      !username || !password,
      "Set TEST_USERNAME and TEST_PASSWORD before running login tests"
    );

    await page.goto("/login");

    await page
      .getByLabel("Username or Email")
      .fill(username);

    await page
      .getByLabel("Password")
      .fill(password);

    await page
      .getByRole("button", { name: "Log In" })
      .click();

    await expect(page).toHaveURL(/\/build-cost$/);
  });
});