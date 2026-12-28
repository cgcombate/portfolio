import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("baseline smoke", () => {
  test("renders empty page without console errors or axe violations", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(msg.text());
      }
    });

    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page.locator("main")).toBeAttached();

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(overflow).toBe(true);

    const axe = await new AxeBuilder({ page }).analyze();
    const seriousOrCritical = axe.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(seriousOrCritical).toEqual([]);
    expect(errors).toEqual([]);
  });
});
