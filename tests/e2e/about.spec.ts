import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { portfolio } from "../../src/data/portfolio";

test.describe("skills and dedicated /about page", () => {
  test("renders proficiency bars with aria-hidden blocks and level words on /about", async ({
    page,
  }) => {
    await page.goto("/about");

    const skillsSection = page.locator("#skills");
    await expect(skillsSection).toBeVisible();

    const firstSkill = portfolio.technicalSkills[0]!;
    await expect(skillsSection.getByText(firstSkill.name)).toBeVisible();
    await expect(
      skillsSection.getByText(firstSkill.level, { exact: true }),
    ).toBeVisible();

    const hiddenBars = skillsSection.locator('[aria-hidden="true"]');
    await expect(hiddenBars).toHaveCount(portfolio.technicalSkills.length);
  });

  test("navigates to /about, shows Contents sidebar, and passes axe and reflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "about" })
      .click();
    await expect(page).toHaveURL("/about");

    await expect(page.getByText(portfolio.hero.about)).toBeVisible();

    const bioLink = page
      .getByRole("navigation", { name: "About sections" })
      .getByRole("link", { name: "Bio" });
    await expect(bioLink).toHaveAttribute("aria-current", "location");

    const skillsLink = page
      .getByRole("navigation", { name: "About sections" })
      .getByRole("link", { name: "Skills" });
    await skillsLink.click();
    await expect(skillsLink).toHaveAttribute("aria-current", "location");

    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 812 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      );
      expect(overflow).toBe(true);
    }

    const darkAxe = await new AxeBuilder({ page }).analyze();
    expect(
      darkAxe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      ),
    ).toEqual([]);

    await page.getByRole("button", { name: "Switch to light theme" }).click();
    const lightAxe = await new AxeBuilder({ page }).analyze();
    expect(
      lightAxe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      ),
    ).toEqual([]);
  });
});
