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

test("inspect an event and explore activity on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator(".event-row").first().click();
  const details = page.getByRole("dialog", { name: "Event details" });
  await expect(details.getByText("Event ID")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(details).toBeHidden();
  await page.getByRole("searchbox", { name: "Search event feed" }).fill("no-such-country");
  await expect(page.getByText("Waiting for matching events…")).toBeVisible();
  const minute = page.getByRole("button", { name: "1 min", exact: true });
  await minute.click();
  await expect(minute).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
