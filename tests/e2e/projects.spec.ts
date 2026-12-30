import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { portfolio } from "../../src/data/portfolio";
import { isProjectVisible } from "../../src/lib/content";

const visibleProjects = portfolio.projects.filter(isProjectVisible);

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

    for (const project of visibleProjects) {
      const link = page.getByRole("link", { name: project.title });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", `/work/${project.slug}`);
      await expect(link).not.toHaveAttribute("tabindex", /.*/);
    }
    // Projects with TODO(owner) fields are intentionally hidden from the UI.
    for (const project of portfolio.projects.filter((p) => !isProjectVisible(p))) {
      await expect(page.getByRole("link", { name: project.title })).toHaveCount(0);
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

  test("supports roving tabindex and arrow, j/k, Home/End, and Enter movement", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const links = page.locator("table.project-table a.project-link");
    const count = await links.count();
    expect(count).toBe(visibleProjects.length);

    const tabIndexes = () =>
      links.evaluateAll((elements) =>
        elements.map((element) => (element as HTMLElement).tabIndex),
      );

    await expect
      .poll(tabIndexes)
      .toEqual([0, ...Array.from({ length: count - 1 }, () => -1)]);

    // One tab stop: the first project link follows the sound toggle.
    await page.getByRole("button", { name: "[sound on]", exact: true }).focus();
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("region", { name: "Project list" }),
    ).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(links.nth(0)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(links.nth(1)).not.toBeFocused();

    await links.nth(0).focus();
    await page.keyboard.press("j");
    await expect(links.nth(1)).toBeFocused();
    expect(await links.nth(1).getAttribute("tabindex")).toBe("0");
    expect(await links.nth(0).getAttribute("tabindex")).toBe("-1");

    await page.keyboard.press("ArrowDown");
    await expect(links.nth(Math.min(2, count - 1))).toBeFocused();
    await page.keyboard.press("End");
    await expect(links.nth(count - 1)).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(links.nth(count - 1)).toBeFocused();
    await page.keyboard.press("j");
    await expect(links.nth(count - 1)).toBeFocused();

    await page.keyboard.press("ArrowUp");
    await expect(links.nth(count - 2)).toBeFocused();
    await page.keyboard.press("k");
    await expect(links.nth(Math.max(0, count - 3))).toBeFocused();
    await page.keyboard.press("Home");
    await expect(links.nth(0)).toBeFocused();
    await page.keyboard.press("k");
    await expect(links.nth(0)).toBeFocused();

    await page.keyboard.press("End");
    await expect(links.nth(count - 1)).toBeFocused();
    await page.keyboard.press("Home");
    await expect(links.nth(0)).toBeFocused();

    await page.keyboard.press("j");
    await expect(links.nth(1)).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(`/work/${visibleProjects[1]!.slug}`);
    await expect(
      page.getByRole("heading", { level: 1, name: visibleProjects[1]!.title }),
    ).toBeVisible();
  });

  test("ignores project shortcuts with modifiers or during IME composition", async ({
    page,
  }) => {
    await page.goto("/");
    const first = page.locator("table.project-table a.project-link").first();
    await first.focus();

    const results = await first.evaluate((element) => {
      const fire = (init: KeyboardEventInit) => {
        const event = new KeyboardEvent("keydown", {
          key: "j",
          bubbles: true,
          cancelable: true,
          ...init,
        });
        element.dispatchEvent(event);
        return event.defaultPrevented;
      };
      return [
        fire({ ctrlKey: true }),
        fire({ altKey: true }),
        fire({ metaKey: true }),
        fire({ isComposing: true }),
      ];
    });

    expect(results).toEqual([false, false, false, false]);
    await expect(first).toBeFocused();
  });

  test("shows the keyboard hint on pointer devices and hides it on touch", async ({
    page,
    browser,
  }) => {
    await page.goto("/");
    const hint = page.getByText("↑↓ or j k to move, enter to open");
    await expect(hint).toBeVisible();

    const touchContext = await browser.newContext({
      hasTouch: true,
      viewport: { width: 1440, height: 900 },
    });
    const touchPage = await touchContext.newPage();
    await touchPage.goto("/");
    await expect(
      touchPage.getByText("↑↓ or j k to move, enter to open"),
    ).toBeHidden();
    await touchContext.close();
  });

  test("opens case study split-pane, highlights active row, supports Escape and 404", async ({
    page,
  }) => {
    const first = visibleProjects[0]!;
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

  test("split-pane keeps active row in sync across links, Back/Forward, and refresh", async ({
    page,
  }) => {
    const first = visibleProjects[0]!;
    const second = visibleProjects[1]!;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await page.getByRole("link", { name: first.title }).click();
    await expect(page).toHaveURL(`/work/${first.slug}`);
    await page.getByRole("link", { name: second.title }).click();
    await expect(page).toHaveURL(`/work/${second.slug}`);

    const activeRows = () =>
      page
        .locator("tr.project-row[data-active='true']")
        .evaluateAll((rows) => rows.map((row) => row.getAttribute("data-slug")));

    await expect.poll(activeRows).toEqual([second.slug]);
    await expect(
      page.getByRole("link", { name: second.title }),
    ).toHaveAttribute("aria-current", "page");
    await expect(
      page.getByRole("link", { name: first.title }),
    ).not.toHaveAttribute("aria-current", "page");

    await page.goBack();
    await expect(page).toHaveURL(`/work/${first.slug}`);
    await expect.poll(activeRows).toEqual([first.slug]);
    await expect(
      page.getByRole("link", { name: first.title }),
    ).toHaveAttribute("aria-current", "page");

    await page.goForward();
    await expect(page).toHaveURL(`/work/${second.slug}`);
    await expect.poll(activeRows).toEqual([second.slug]);

    await page.reload();
    await expect(page).toHaveURL(`/work/${second.slug}`);
    await expect.poll(activeRows).toEqual([second.slug]);
    await expect(
      page.getByRole("heading", { level: 1, name: second.title }),
    ).toBeVisible();
  });

  test("case study route passes axe in charcoal and paper themes", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/work/${visibleProjects[0]!.slug}`);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    const darkAxe = await new AxeBuilder({ page }).analyze();
    expect(
      darkAxe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      ),
    ).toEqual([]);

    await page.getByRole("button", { name: "Switch to light theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    const lightAxe = await new AxeBuilder({ page }).analyze();
    expect(
      lightAxe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      ),
    ).toEqual([]);
  });
});
