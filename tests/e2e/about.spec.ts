import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { portfolio } from "../../src/data/portfolio";
import { isTodo, visibleItems } from "../../src/lib/content";

const visibleTechnical = visibleItems(portfolio.technicalSkills, (s) => s.name);
const visibleSoft = visibleItems(portfolio.softSkills, (s) => s.principle);
const hasSkills = visibleTechnical.length > 0 || visibleSoft.length > 0;
const aboutText = isTodo(portfolio.hero.about) ? null : portfolio.hero.about;

test.describe("skills and dedicated /about page", () => {
  test("renders visible skills/principles and hides incomplete TODO items", async ({
    page,
  }) => {
    await page.goto("/about");

    const skillsSection = page.locator("#skills");
    if (hasSkills) {
      await expect(skillsSection).toBeVisible();
      if (visibleTechnical[0]) {
        await expect(skillsSection.getByText(visibleTechnical[0].name)).toBeVisible();
        await expect(
          skillsSection.getByText(visibleTechnical[0].level, { exact: true }),
        ).toBeVisible();
      }
      const hiddenBars = skillsSection.locator('[aria-hidden="true"]');
      await expect(hiddenBars).toHaveCount(visibleTechnical.length);
      for (const skill of portfolio.technicalSkills.filter((s) => isTodo(s.name))) {
        await expect(skillsSection.getByText(skill.name)).toHaveCount(0);
      }
      for (const item of portfolio.softSkills.filter((s) => isTodo(s.principle))) {
        await expect(skillsSection.getByText(item.principle)).toHaveCount(0);
      }
    } else {
      await expect(skillsSection).toHaveCount(0);
    }
  });

  test("navigates to /about, shows bio/contents, and passes axe and reflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "about" })
      .click();
    await expect(page).toHaveURL("/about");

    if (aboutText) {
      await expect(page.getByText(aboutText)).toBeVisible();
    } else {
      await expect(page.getByText(portfolio.hero.about)).toHaveCount(0);
      await expect(page.getByText(portfolio.hero.intro)).toBeVisible();
    }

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
