import { expect, test, type Page } from "@playwright/test";

async function expectCanvasHasPixels(page: Page) {
  const canvas = page.locator("canvas").first();
  await expect(canvas).toBeVisible();
  await page.waitForTimeout(900);

  const hasPixels = await canvas.evaluate((node) => {
    const canvasElement = node as HTMLCanvasElement;
    const gl = canvasElement.getContext("webgl2") ?? canvasElement.getContext("webgl");
    if (!gl || canvasElement.width === 0 || canvasElement.height === 0) {
      return false;
    }

    const points = [
      [Math.floor(canvasElement.width / 2), Math.floor(canvasElement.height / 2)],
      [Math.floor(canvasElement.width * 0.2), Math.floor(canvasElement.height * 0.7)],
      [Math.floor(canvasElement.width * 0.8), Math.floor(canvasElement.height * 0.65)]
    ];

    return points.some(([x, y]) => {
      const pixel = new Uint8Array(4);
      gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      return pixel[3] > 0 && pixel[0] + pixel[1] + pixel[2] > 12;
    });
  });

  expect(hasPixels).toBe(true);
}

test("desert WebGL scene renders nonblank on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/?forceWebGL=1");
  await expect(page.getByRole("heading", { name: /Governed self-correction/ })).toBeVisible();
  await expectCanvasHasPixels(page);
});

test("desert WebGL scene renders nonblank on mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?forceWebGL=1");
  await expect(page.getByRole("heading", { name: /Governed self-correction/ })).toBeVisible();
  await expectCanvasHasPixels(page);
});
