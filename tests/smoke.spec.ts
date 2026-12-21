import { test, expect } from "@playwright/test";

test("homepage opens directly into the threat monitor", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /Live Cyber Attack Map/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Threat monitor" })).toBeVisible();
  await page.getByRole("button", { name: "Switch to 360-degree globe view" }).click();
  await expect(page.getByRole("button", { name: "Switch to 2D map view" })).toBeVisible();
  await page.getByRole("button", { name: "Switch to 2D map view" }).click();
  await expect(page.getByRole("button", { name: "Switch to 360-degree globe view" })).toBeVisible();
  await expect(page.getByText("All events", { exact: true })).toBeVisible();
  await page.getByText("Stream controls & filters").click();
  await expect(page.getByRole("group", { name: "Playback speed" })).toBeVisible();
  await page.getByRole("combobox", { name: "Filter by attack type" }).click();
  await page.getByRole("option", { name: "Phishing" }).click();
  await expect(page.getByText("1 filter active", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters (1 active)" }).click();
  await expect(page.getByText("All events", { exact: true })).toBeVisible();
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
  await page.getByRole("link", { name: "Analytics", exact: true }).click();
  await expect.poll(() =>
    page.locator(".console-header").evaluate((header) => Math.round(header.getBoundingClientRect().top))
  ).toBe(0);
});

test("map selection resolves country aliases and explains historical gaps", async ({ page }) => {
  const now = Date.now();
  const events = Array.from({ length: 5 }, (_, i) => ({
    id: String(i), timestamp: new Date(now - i * 2000).toISOString(),
    source: { code: "US", country: "United States", city: i ? "Washington, D.C." : undefined, lat: 38.9, lng: -77 },
    target: { code: "DE", country: "Germany", lat: 52.5, lng: 13.4 },
    type: "Phishing", severity: "High", protocol: "HTTPS", port: 443,
    scenarioObjective: i ? "Credential theft" : undefined,
  }));
  await page.route("**/api/history?*", route => route.fulfill({ json: { events, totalToday: 5 } }));
  await page.route("**/api/stream?*", route => route.abort());
  await page.goto("/");
  const us = page.getByRole("button", { name: "United States of America", exact: true });
  await us.focus();
  await page.keyboard.press("Enter");
  const profile = page.getByRole("region", { name: "Selected country activity" });
  await expect(profile.getByText("5 outbound")).toBeVisible();
  for (const label of ["Washington, D.C.", "City unreported", "Germany", "Phishing", "No motive recorded", "Credential theft"]) {
    await expect(profile.getByText(label, { exact: true })).toBeVisible();
  }
  await expect(profile.getByText(/4 recent gaps \(2.0 s\)/)).toBeVisible();
  await expect(page.locator(".map-selection strong")).toHaveText("United States of America");
  await page.getByRole("button", { name: "Clear selected country" }).click();
  await expect(profile).toHaveCount(0);
});
