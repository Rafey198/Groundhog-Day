import { expect, test } from "@playwright/test";

test("dashboard renders seeded run operations", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Repair operations dashboard" })).toBeVisible();
  await expect(page.getByText("Extract prices from changed catalog table")).toBeVisible();
});

test("trace viewer shows replay evidence", async ({ page }) => {
  await page.goto("/runs/run-price-001");
  await expect(page.getByRole("heading", { name: "Extract prices from changed catalog table" })).toBeVisible();
  await expect(page.getByText("Trace-slice replay passed")).toBeVisible();
  await expect(page.getByText("Replay passed", { exact: true })).toBeVisible();
});
