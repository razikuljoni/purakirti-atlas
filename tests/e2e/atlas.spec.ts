import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("atlas home", () => {
  test("hero stats and map/list render", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("পুরাকীর্তি");
    await expect(page.getByText("555").first()).toBeVisible();
    await expect(page.getByText("477 · 85.9%")).toBeVisible();
    await expect(page.getByTestId("site-list")).toBeAttached();
    await expect(page.getByTestId("atlas-map")).toBeVisible();
  });

  test("search in English and Bangla filters the list", async ({ page }) => {
    await page.goto("/");
    const search = page.getByLabel(/খুঁজুন|Search/);
    await search.fill("Panam");
    await expect(page.getByTestId("site-list")).toContainText("পানাম শহর");
    await search.fill("ষাট গম্বুজ");
    await expect(page.getByTestId("site-list")).toContainText("ষাট গম্বুজ");
    await expect(page).toHaveURL(/q=/);
  });

  test("division/district filter narrows to Bagerhat's 20 sites", async ({ page }) => {
    await page.goto("/?division=Khulna&district=Bagerhat");
    await expect(page.getByTestId("site-list")).toContainText("ষাট গম্বুজ");
    await expect(page.getByRole("status").last()).toContainText("20");
  });

  test("unmapped sites carry the GPS-not-published badge", async ({ page }) => {
    await page.goto("/?q=" + encodeURIComponent("ছোট কাটরা"));
    await expect(page.getByTestId("site-list")).toContainText("GPS প্রকাশিত হয়নি");
  });

  test("language toggle switches UI to English with Bangla fallback names", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "EN", exact: true }).click();
    await expect(page.getByRole("link", { name: "Registry" }).first()).toBeVisible();
    await page.getByLabel(/Search/).fill("Sixty Dome");
    await expect(page.getByTestId("site-list")).toContainText("Sixty Dome Mosque");
  });
});

test.describe("site detail", () => {
  test("mapped site shows provenance, credit and nearby sites", async ({ page }) => {
    await page.goto("/sites/khulna-bagerhat-01");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("ষাট গম্বুজ");
    await expect(page.getByText("Sixty Dome Mosque")).toBeVisible();
    await expect(page.getByText(/CC BY-SA/)).toBeVisible();
    await expect(page.getByText("কাছাকাছি গেজেটভুক্ত স্থাপনা")).toBeVisible();
    await expect(page.getByRole("link", { name: /উৎস PDF/ })).toBeVisible();
  });

  test("unmapped site states GPS not published and places no pin", async ({ page }) => {
    await page.goto("/sites/dhaka-dhaka-16");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("ছোট কাটরা");
    await expect(page.getByText("GPS প্রকাশিত হয়নি").first()).toBeVisible();
    await expect(page.getByTestId("atlas-map")).toHaveCount(0);
  });

  test("unknown site id is a 404", async ({ page }) => {
    const res = await page.goto("/sites/no-such-site");
    expect(res?.status()).toBe(404);
  });
});

test.describe("registry and trails", () => {
  test("registry lists all divisions and filters unmapped", async ({ page }) => {
    await page.goto("/registry");
    await expect(page.getByRole("heading", { name: /রাজশাহী বিভাগ/ })).toBeVisible();
    await page.getByRole("button", { name: "GPS নেই" }).click();
    await expect(page.getByRole("status")).toContainText("78 / 555");
  });

  test("trail page shows ordered stops and straight-line labelling", async ({ page }) => {
    await page.goto("/trails/bagerhat-sixty-dome");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("বাগেরহাট");
    await expect(page.getByText(/সরলরেখা/).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /ষাট গম্বুজ/ })).toBeVisible();
  });

  test("method page states 554 vs 555 honestly", async ({ page }) => {
    await page.goto("/method");
    await expect(page.getByText(/৫৫৪ না ৫৫৫/)).toBeVisible();
    await expect(page.getByText(/Bijoy/)).toBeVisible();
  });
});

test.describe("accessibility", () => {
  for (const path of ["/", "/registry", "/trails", "/method", "/sites/khulna-bagerhat-01"]) {
    test(`axe: ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.waitForTimeout(1500);
      const results = await new AxeBuilder({ page })
        .exclude(".maplibregl-map")
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }
});
