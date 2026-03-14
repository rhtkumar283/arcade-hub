import { test, expect } from "@playwright/test";

test.describe("Battleship", () => {
  test("loads the lobby", async ({ page }) => {
    await page.goto("/battleship");
    await expect(page.getByRole("heading", { name: "Battleship" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Create Room" })).toBeVisible();
  });

  test("shows join room input", async ({ page }) => {
    await page.goto("/battleship");
    await expect(page.getByPlaceholder("ENTER CODE")).toBeVisible();
  });

  test("join button disabled with incomplete code", async ({ page }) => {
    await page.goto("/battleship");
    const joinBtn = page.getByRole("button", { name: "Join" });
    await expect(joinBtn).toBeDisabled();

    await page.fill('[placeholder="ENTER CODE"]', "ABC");
    await expect(joinBtn).toBeDisabled();

    await page.fill('[placeholder="ENTER CODE"]', "ABCDEF");
    await expect(joinBtn).toBeEnabled();
  });
});
