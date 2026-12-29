import { expect, test } from "@playwright/test";
import { portfolio } from "../../src/data/portfolio";

test.describe("status bar, navigation, and theme", () => {
  test("defaults to charcoal even with light system preference", async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme: "light" });
    const page = await context.newPage();
    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(
      page.getByRole("button", { name: "Switch to light theme" }),
    ).toBeVisible();

    await context.close();
  });

  test("toggles theme, persists across reload, and exposes skip link first", async ({
    page,
  }) => {
    await page.goto("/");

    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Skip to main content" });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toHaveAttribute("href", "#main");

    const toggle = page.getByRole("button", { name: "Switch to light theme" });
    await toggle.click();

    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(
      page.getByRole("button", { name: "Switch to dark theme" }),
    ).toBeVisible();

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });

  test("skip link targets and focuses the current page's main content on every route", async ({
    page,
  }) => {
    const routes = [
      { path: "/", status: 200 },
      { path: "/about", status: 200 },
      { path: `/work/${portfolio.projects[0]!.slug}`, status: 200 },
      { path: "/does-not-exist", status: 404 },
    ];

    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 375, height: 812 },
    ]) {
      await page.setViewportSize(viewport);

      for (const route of routes) {
        const response = await page.goto(route.path);
        if (route.status === 404) {
          expect(response?.status(), route.path).toBe(404);
        } else {
          expect([200, 304], route.path).toContain(response?.status());
        }

        const skipLink = page.getByRole("link", {
          name: "Skip to main content",
        });
        const main = page.locator("main#main");
        await expect(skipLink).toHaveAttribute("href", "#main");
        await expect(page.locator("main")).toHaveCount(1);
        await expect(main).toBeVisible();

        await page.keyboard.press("Tab");
        await expect(skipLink).toBeFocused();
        await page.keyboard.press("Enter");
        await expect(main).toBeFocused();
        await expect(page).toHaveURL(`${route.path}#main`);
      }
    }
  });

  test("continues to work when localStorage throws", async ({ browser }) => {
    const context = await browser.newContext();
    await context.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new Error("Storage blocked");
        },
      });
    });

    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.getByRole("button", { name: "Switch to light theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    expect(errors).toEqual([]);

    await context.close();
  });
});
