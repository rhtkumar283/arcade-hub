import { test, expect } from "@playwright/test";

test.describe("Auth", () => {
  test("login page renders", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
    await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
  });

  test("register page renders", async ({ page }) => {
    await page.goto("/register");
    await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
  });

  test("admin redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);
  });

  test("home page renders with game cards", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Arcade Hub" })).toBeVisible();
    await expect(page.getByText("Wordle")).toBeVisible();
    await expect(page.getByText("Sudoku")).toBeVisible();
    await expect(page.getByText("Battleship")).toBeVisible();
  });
});
