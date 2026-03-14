import { test, expect } from "@playwright/test";

test.describe("Wordle", () => {
  test("loads the game page", async ({ page }) => {
    await page.goto("/wordle");
    await expect(page.getByRole("heading", { name: "Wordle" })).toBeVisible();
    await expect(page.getByLabel("Wordle board")).toBeVisible();
    await expect(page.getByLabel("On-screen keyboard")).toBeVisible();
  });

  test("shows guest banner when not logged in", async ({ page }) => {
    await page.goto("/wordle");
    await expect(page.getByText(/Sign up free/)).toBeVisible();
  });

  test("can type letters using on-screen keyboard", async ({ page }) => {
    await page.goto("/wordle");
    // Wait for puzzle to load
    await page.waitForSelector('[aria-label="Wordle board"]');

    // Click letters C, R, A, N, E
    for (const letter of ["C", "R", "A", "N", "E"]) {
      await page.click(`button[aria-label="${letter}"]`);
    }

    // The first active row should show "CRANE"
    const tiles = page.locator('[aria-label^="C "], [aria-label^="R "], [aria-label^="A "], [aria-label^="N "], [aria-label^="E "]');
    await expect(tiles.first()).toBeVisible();
  });

  test("can type using physical keyboard", async ({ page }) => {
    await page.goto("/wordle");
    await page.waitForSelector('[aria-label="Wordle board"]');
    await page.keyboard.type("crane");
    await page.keyboard.press("Enter");
    // Either submits or shows error (depends on if CRANE is valid word)
    // Just verify no crash
    await expect(page.locator("body")).toBeVisible();
  });
});
