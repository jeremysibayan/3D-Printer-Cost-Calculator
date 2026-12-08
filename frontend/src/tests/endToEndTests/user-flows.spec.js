import { test, expect } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3000";

test.describe("user flows", () => {
  test("registration page submits a new account", async ({ page }) => {
    await page.goto(`${baseURL}/register`);
    await page.getByLabel("Username").fill("playwright-user");
    await page.getByLabel("Email").fill("playwright@example.com");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Register" }).click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("login leads to a protected page", async ({ page }) => {
    await page.goto(`${baseURL}/login`);
    await page.getByLabel("Username or Email").fill(process.env.TEST_USERNAME || "testuser");
    await page.getByLabel("Password").fill(process.env.TEST_PASSWORD || "password123");
    await page.getByRole("button", { name: "Log In" }).click();
    await expect(page).toHaveURL(/\/build-cost$/);
  });
});
