import { test, expect } from "@playwright/test";

test("homepage renders hero and dashboard entry", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /Live Cyber Attack Map/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /Enter Live Dashboard/i })).toBeVisible();
  await expect(page.getByText(/Simulated data/i)).toBeVisible();
});

test("history API returns valid shape", async ({ request }) => {
  const response = await request.get("/api/history?limit=20");
  expect(response.ok()).toBeTruthy();

  const payload = (await response.json()) as {
    events: unknown[];
    totalToday: number;
    totalStored: number;
  };

  expect(Array.isArray(payload.events)).toBeTruthy();
  expect(typeof payload.totalToday).toBe("number");
  expect(typeof payload.totalStored).toBe("number");
});
