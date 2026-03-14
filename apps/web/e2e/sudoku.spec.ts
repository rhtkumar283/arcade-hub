import { test, expect } from "@playwright/test";

test.describe("Sudoku", () => {
  test("loads the default medium puzzle", async ({ page }) => {
    await page.goto("/sudoku");
    await expect(page.getByRole("heading", { name: "Sudoku" })).toBeVisible();
    await expect(page.getByRole("grid", { name: "Sudoku grid" })).toBeVisible();
  });

  test("difficulty tabs are present", async ({ page }) => {
    await page.goto("/sudoku");
    await expect(page.getByRole("link", { name: "easy" })).toBeVisible();
    await expect(page.getByRole("link", { name: "medium" })).toBeVisible();
    await expect(page.getByRole("link", { name: "hard" })).toBeVisible();
  });

  test("selecting easy difficulty navigates correctly", async ({ page }) => {
    await page.goto("/sudoku");
    await page.click("a[href='/sudoku?difficulty=easy']");
    await expect(page).toHaveURL(/difficulty=easy/);
    await expect(page.getByRole("heading", { name: "Sudoku" })).toBeVisible();
  });

  test("number pad is visible", async ({ page }) => {
    await page.goto("/sudoku");
    await expect(page.getByLabel("Number 1")).toBeVisible();
    await expect(page.getByLabel("Number 9")).toBeVisible();
  });
});
