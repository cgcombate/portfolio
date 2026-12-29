import { expect, test } from "@playwright/test";
import { portfolio } from "../../src/data/portfolio";
import { isProjectVisible } from "../../src/lib/content";

const visibleProjects = portfolio.projects.filter(isProjectVisible);

test.describe("desktop fixed 60/40 layout (>= 1024x600)", () => {
  for (const vp of [
    { width: 1920, height: 1080 },
    { width: 1366, height: 768 },
    { width: 1024, height: 768 },
  ]) {
    test(`locks page scroll, keeps left column fixed, and avoids table overflow at ${vp.width}x${vp.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(vp);
      await page.goto("/");

      const homeMetrics = await page.evaluate(() => {
        const doc = document.documentElement;
        const header = document.querySelector("header")?.getBoundingClientRect();
        const main = document.querySelector("#main")?.getBoundingClientRect();
        const footer = document.querySelector("footer")?.getBoundingClientRect();
        const table = document.querySelector("table.project-table")?.getBoundingClientRect();
        const rowsRegion = document.querySelector(".desktop-scroll-rows")?.getBoundingClientRect();
        return {
          pageScrollable: doc.scrollHeight > window.innerHeight,
          overflow: doc.scrollWidth > window.innerWidth,
          headerWidth: header?.width ?? 0,
          mainWidth: main?.width ?? 0,
          footerWidth: footer?.width ?? 0,
          tableOverflow: (table?.width ?? 0) > (rowsRegion?.width ?? 0) + 1,
        };
      });

      expect(homeMetrics.pageScrollable).toBe(false);
      expect(homeMetrics.overflow).toBe(false);
      expect(homeMetrics.tableOverflow).toBe(false);
      expect(Math.abs(homeMetrics.headerWidth - vp.width * 0.6)).toBeLessThan(4);
      expect(Math.abs(homeMetrics.mainWidth - vp.width * 0.6)).toBeLessThan(4);
      expect(Math.abs(homeMetrics.footerWidth - vp.width * 0.6)).toBeLessThan(4);

      const first = visibleProjects[0]!;
      await page.getByRole("link", { name: first.title }).click();
      await expect(page).toHaveURL(`/work/${first.slug}`);

      const workMetrics = await page.evaluate(() => {
        const doc = document.documentElement;
        const left = document.querySelector(".desktop-work-left")?.getBoundingClientRect();
        const right = document.querySelector(".desktop-work-right")?.getBoundingClientRect();
        return {
          pageScrollable: doc.scrollHeight > window.innerHeight,
          overflow: doc.scrollWidth > window.innerWidth,
          leftWidth: left?.width ?? 0,
          leftX: left?.x ?? -1,
          rightWidth: right?.width ?? 0,
        };
      });

      expect(workMetrics.pageScrollable).toBe(false);
      expect(workMetrics.overflow).toBe(false);
      expect(Math.abs(workMetrics.leftWidth - homeMetrics.mainWidth)).toBeLessThan(2);
      expect(workMetrics.leftX).toBe(0);
      expect(Math.abs(workMetrics.rightWidth - vp.width * 0.4)).toBeLessThan(4);

      await expect(
        page.getByRole("region", { name: "Project list" }),
      ).toHaveAttribute("tabindex", "0");
      await expect(
        page.locator(".desktop-work-right"),
      ).toHaveAttribute("tabindex", "0");
    });
  }

  test("falls back to normal page scroll on shorter screens (1280x500)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 500 });
    await page.goto("/about");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);

    const bodyOverflowY = await page.evaluate(
      () => getComputedStyle(document.body).overflowY,
    );
    expect(bodyOverflowY).not.toBe("hidden");
  });

  test("About Contents scrolls only the About container and Bio always returns to top", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/about");

    const scrollRegion = page.locator("#about-scroll");
    await expect(scrollRegion).toHaveAttribute("tabindex", "0");

    const isScrollable = await scrollRegion.evaluate(
      (el) => el.scrollHeight > el.clientHeight,
    );
    expect(isScrollable).toBe(true);

    // Mouse wheel over #about-scroll must scroll the container, not the page
    const box = await scrollRegion.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.wheel(0, 240);
    await expect
      .poll(() => scrollRegion.evaluate((el) => el.scrollTop))
      .toBeGreaterThan(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    if (isScrollable) {
      const skillsLink = page
        .getByRole("navigation", { name: "About sections" })
        .getByRole("link", { name: "Skills" });
      await skillsLink.click();
      await expect
        .poll(() => scrollRegion.evaluate((el) => el.scrollTop))
        .toBeGreaterThan(0);

      const bioLink = page
        .getByRole("navigation", { name: "About sections" })
        .getByRole("link", { name: "Bio" });
      await bioLink.click();
      await expect
        .poll(() => scrollRegion.evaluate((el) => el.scrollTop))
        .toBe(0);

      // Repeated click on Bio must keep scrollTop at 0 (never scroll partway down)
      await bioLink.click();
      await expect
        .poll(() => scrollRegion.evaluate((el) => el.scrollTop))
        .toBe(0);

      const windowScrollY = await page.evaluate(() => window.scrollY);
      expect(windowScrollY).toBe(0);
    }
  });
});
