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

test("agent lab renders the live command workbench", async ({ page }) => {
  await page.goto("/agent-lab");
  await expect(page.getByRole("heading", { name: "Give the system any command and watch every agent work" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Run live agent loop" })).toBeVisible();
});

test("agent lab streams a live agent loop", async ({ page }) => {
  await page.goto("/agent-lab");
  await page.getByRole("button", { name: "Run live agent loop" }).click();
  await expect(page.getByText("Worker plan for iteration 1")).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("heading", { name: "Best run is ready" }).first()).toBeVisible({ timeout: 20_000 });
});
