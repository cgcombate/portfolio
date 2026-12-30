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

  for (const vp of [
    { width: 1920, height: 1080 },
    { width: 1366, height: 768 },
    { width: 1024, height: 768 },
  ]) {
    test(`About portrait fills from the text column right edge to the viewport right edge at ${vp.width}x${vp.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(vp);
      await page.goto("/about");
      await page.waitForLoadState("networkidle");

      const measure = () =>
        page.evaluate(() => {
          const main = document.querySelector("#main")!.getBoundingClientRect();
          const header = document.querySelector("header")!.getBoundingClientRect();
          const footer = document.querySelector("footer")!.getBoundingClientRect();
          const scroll = document.getElementById("about-scroll")!.getBoundingClientRect();
          const portrait = document.querySelector(".desktop-about-portrait")!.getBoundingClientRect();
          const canvas = document.querySelector("figure canvas")?.getBoundingClientRect() ?? null;
          const overlaps = [...document.querySelectorAll("a, button")].filter((el) => {
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) return false;
            return !(
              r.right <= portrait.left ||
              r.left >= portrait.right ||
              r.bottom <= portrait.top ||
              r.top >= portrait.bottom
            );
          }).length;
          return {
            leftGap: portrait.left - scroll.right,
            rightGap: window.innerWidth - portrait.right,
            topGap: portrait.top - main.top,
            bottomGap: main.bottom - portrait.bottom,
            scrollOverlap: portrait.left < scroll.right - 0.5,
            scrollLeft: scroll.left,
            scrollWidth: scroll.width,
            overlaps,
            canvasFills:
              !canvas ||
              (Math.abs(canvas.left - portrait.left) < 1 &&
                Math.abs(canvas.right - portrait.right) < 1 &&
                Math.abs(canvas.top - portrait.top) < 1 &&
                Math.abs(canvas.bottom - portrait.bottom) < 1),
            headerPct: header.width / window.innerWidth,
            footerPct: footer.width / window.innerWidth,
            overflow: document.documentElement.scrollWidth > window.innerWidth,
          };
        });

      const initial = await measure();
      await expect
        .poll(async () => {
          const m = await measure();
          return Math.abs(m.leftGap) < 1 && Math.abs(m.rightGap) < 1;
        })
        .toBe(true);
      const m = await measure();
      expect(Math.abs(m.leftGap)).toBeLessThan(1);
      expect(Math.abs(m.rightGap)).toBeLessThan(1);
      expect(Math.abs(m.topGap)).toBeLessThan(1);
      expect(Math.abs(m.bottomGap)).toBeLessThan(1);
      expect(m.scrollOverlap).toBe(false);
      expect(m.scrollLeft).toBe(initial.scrollLeft);
      expect(m.scrollWidth).toBe(initial.scrollWidth);
      expect(m.scrollWidth).toBeLessThanOrEqual(508.5);
      expect(m.overlaps).toBe(0);
      expect(m.canvasFills).toBe(true);
      expect(Math.abs(m.headerPct - 0.6)).toBeLessThan(0.01);
      expect(Math.abs(m.footerPct - 0.6)).toBeLessThan(0.01);
      expect(m.overflow).toBe(false);

      // Portrait follows the window when resized without reloading.
      const resized = {
        width: vp.width === 1024 ? 1366 : 1024,
        height: vp.height,
      };
      await page.setViewportSize(resized);
      await expect
        .poll(async () => {
          const r = await measure();
          return (
            Math.abs(r.leftGap) < 1 &&
            Math.abs(r.rightGap) < 1 &&
            Math.abs(r.topGap) < 1 &&
            Math.abs(r.bottomGap) < 1 &&
            Math.abs(r.headerPct - 0.6) < 0.01 &&
            r.overlaps === 0 &&
            r.canvasFills
          );
        })
        .toBe(true);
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
    await page.waitForLoadState("networkidle");

    // Ensure AboutContents is hydrated before injecting test #skills section
    await page
      .getByRole("navigation", { name: "About sections" })
      .getByRole("link", { name: "Bio" })
      .click();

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

      // Scroll container width matches Bio text + 24px gap; Skills aligns within same width
      const widths = await page.evaluate(() => {
        const scroll = document.querySelector("#about-scroll")?.getBoundingClientRect();
        const bioP = document.querySelector("#bio p")?.getBoundingClientRect();
        const skills = document.querySelector("#skills")?.getBoundingClientRect();
        return {
          scrollWidth: scroll?.width ?? 0,
          bioWidth: bioP?.width ?? 0,
          skillsWidth: skills?.width ?? 0,
        };
      });
      expect(widths.scrollWidth).toBeLessThanOrEqual(widths.bioWidth + 40);
      expect(widths.skillsWidth).toBeLessThanOrEqual(widths.bioWidth + 4);

      // Manual scroll updates Contents highlight (ensure #principles exists if hidden by TODOs)
      await page.evaluate(() => {
        const container = document.getElementById("about-scroll");
        if (!container) return;
        if (!document.getElementById("skills")) {
          const s = document.createElement("section");
          s.id = "skills";
          s.style.height = "300px";
          container.appendChild(s);
        }
        if (!document.getElementById("principles")) {
          const p = document.createElement("section");
          p.id = "principles";
          p.style.height = "300px";
          container.appendChild(p);
        }
      });
      await scrollRegion.evaluate((el) => {
        el.scrollTop = el.scrollHeight;
      });
      const principlesLink = page
        .getByRole("navigation", { name: "About sections" })
        .getByRole("link", { name: "Principles" });
      await expect(principlesLink).toHaveAttribute("aria-current", "location");
    }
  });

  test("visiting /about#skills from navbar or URL scrolls container and highlights Skills", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/about");
    await page.waitForLoadState("networkidle");

    // Ensure AboutContents is hydrated before injecting test #skills section
    await page
      .getByRole("navigation", { name: "About sections" })
      .getByRole("link", { name: "Bio" })
      .click();

    await page.evaluate(() => {
      const container = document.getElementById("about-scroll");
      if (!container) return;
      if (!document.getElementById("skills")) {
        const s = document.createElement("section");
        s.id = "skills";
        s.style.height = "400px";
        container.appendChild(s);
      }
    });

    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "skills" })
      .click();
    await expect(page).toHaveURL(/\/about#skills$/);

    const scrollRegion = page.locator("#about-scroll");
    await expect
      .poll(() => scrollRegion.evaluate((el) => el.scrollTop))
      .toBeGreaterThan(0);

    const skillsLink = page
      .getByRole("navigation", { name: "About sections" })
      .getByRole("link", { name: "Skills" });
    await expect(skillsLink).toHaveAttribute("aria-current", "location");
  });
});
