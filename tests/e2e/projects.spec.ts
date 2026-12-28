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

  test("opens case study split-pane, highlights active row, supports Escape and 404", async ({
    page,
  }) => {
    const first = portfolio.projects[0]!;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await page.getByRole("link", { name: first.title }).click();
    await expect(page).toHaveURL(`/work/${first.slug}`);

    await page.getByRole("link", { name: first.title }).click();
    await expect(page).toHaveURL(`/work/${first.slug}`);
    await expect(
      page.getByRole("heading", { level: 1, name: portfolio.hero.name }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: first.title }),
    ).toBeVisible();

    await page.getByRole("link", { name: first.title }).dblclick();
    await expect(page).toHaveURL(`/work/${first.slug}`);
    await expect(
      page.getByRole("heading", { level: 1, name: portfolio.hero.name }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: first.title }),
    ).toBeVisible();

    await expect(
      page.getByRole("heading", { level: 1, name: first.title }),
    ).toBeVisible();
    await expect(page.getByText(first.problem)).toBeVisible();
    await expect(page.getByText(first.solution)).toBeVisible();
    await expect(page.getByText(first.impact)).toBeVisible();
    await expect(
      page.getByRole("link", { name: first.title }),
    ).toHaveAttribute("aria-current", "page");
    await expect(
      page.getByRole("heading", { level: 1, name: portfolio.hero.name }),
    ).toBeVisible();

    if (first.repoUrl) {
      await expect(page.getByRole("link", { name: "repo" })).toHaveAttribute(
        "href",
        first.repoUrl,
      );
    }
    if (!first.liveUrl) {
      await expect(page.getByRole("link", { name: "live" })).toHaveCount(0);
    }

    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 812 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      );
      expect(overflow).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(page).toHaveURL("/");

    const notFoundResponse = await page.goto("/work/does-not-exist");
    expect(notFoundResponse?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "404" })).toBeVisible();
  });
});
