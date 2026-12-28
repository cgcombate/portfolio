import { expect, test } from "@playwright/test";
import { portfolio } from "../../src/data/portfolio";

test.describe("intro and project table", () => {
  test("renders intro and project table without JavaScript", async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");

    await expect(
      page.getByRole("heading", { level: 1, name: portfolio.hero.name }),
    ).toBeVisible();
    await expect(page.getByText(portfolio.hero.intro)).toBeVisible();
    await expect(
      page.getByText(`status: ${portfolio.hero.availability.note}`),
    ).toBeVisible();

    const table = page.getByRole("table");
    await expect(table).toBeVisible();

    for (const project of portfolio.projects) {
      const link = page.getByRole("link", { name: project.title });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", `/work/${project.slug}`);
    }

    await context.close();
  });

  test("has zero horizontal overflow at 320px, 375px, 768px, and 1440px", async ({
    page,
  }) => {
    await page.goto("/");

    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 812 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      );
      expect(overflow).toBe(true);
    }
  });
});
