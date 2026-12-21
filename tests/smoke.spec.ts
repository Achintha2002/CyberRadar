import { test, expect } from "@playwright/test";

test("homepage opens directly into the threat monitor", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /Live Cyber Attack Map/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Threat monitor" })).toBeVisible();
  await page.getByText("Stream controls & filters").click();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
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
