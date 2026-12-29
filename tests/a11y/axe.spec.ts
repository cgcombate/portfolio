import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { portfolio } from "../../src/data/portfolio";

test.describe("accessibility (axe)", () => {
  test("passes axe in charcoal (dark) and paper (light) themes", async ({
    page,
  }) => {
    await page.goto("/");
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

  test("reports zero axe violations on every route, including /about and 404", async ({
    page,
  }) => {
    test.slow();
    const routes = [
      "/",
      "/about",
      `/work/${portfolio.projects[0]!.slug}`,
      "/does-not-exist",
    ];

    for (const route of routes) {
      await page.goto(route);
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations, route).toEqual([]);
    }
  });
});
