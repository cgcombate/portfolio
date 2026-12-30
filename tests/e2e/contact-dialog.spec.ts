import { expect, test, type Locator, type Page } from "@playwright/test";
import { portfolio } from "../../src/data/portfolio";

const EMAIL = portfolio.contact.email;
const SUBJECT = "Portfolio inquiry";
const MAILTO = `mailto:${EMAIL}?subject=${encodeURIComponent(SUBJECT)}`;
const GMAIL = `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", fs: "1", to: EMAIL, su: SUBJECT }).toString()}`;
const OUTLOOK = `https://outlook.office.com/mail/deeplink/compose?${new URLSearchParams({ to: EMAIL, subject: SUBJECT }).toString()}`;

async function contactLink(page: Page): Promise<Locator> {
  return page.getByRole("link", { name: "contact", exact: true });
}

test.describe("desktop contact dialog", () => {
  test("opens from navbar contact and shows email actions", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const link = await contactLink(page);
    await expect(link).toHaveAttribute("href", MAILTO);

    await link.click();

    const dialog = page.getByRole("dialog", { name: "Send me an email?" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Send me an email?")).toBeVisible();
    await expect(dialog.getByText(EMAIL)).toBeVisible();

    const defaultApp = dialog.getByRole("link", {
      name: "[default email app]",
      exact: true,
    });
    await expect(defaultApp).toHaveAttribute("href", MAILTO);

    const gmail = dialog.getByRole("link", { name: "[gmail]", exact: true });
    await expect(gmail).toHaveAttribute("href", GMAIL);
    await expect(gmail).toHaveAttribute("target", "_blank");
    await expect(gmail).toHaveAttribute("rel", "noopener noreferrer");

    const outlook = dialog.getByRole("link", { name: "[outlook]", exact: true });
    await expect(outlook).toHaveAttribute("href", OUTLOOK);
    await expect(outlook).toHaveAttribute("target", "_blank");
    await expect(outlook).toHaveAttribute("rel", "noopener noreferrer");

    await expect(
      dialog.getByRole("button", { name: "[copy email]", exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "[cancel]", exact: true }),
    ).toBeVisible();
  });

  test("Escape closes the dialog and returns focus to contact", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const link = await contactLink(page);
    await link.click();
    const dialog = page.getByRole("dialog", { name: "Send me an email?" });
    await expect(dialog).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(link).toBeFocused();
  });

  test("cancel button and backdrop click close the dialog", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const link = await contactLink(page);
    await link.click();
    const dialog = page.getByRole("dialog", { name: "Send me an email?" });
    await expect(dialog).toBeVisible();

    await dialog.getByRole("button", { name: "[cancel]", exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect(link).toBeFocused();

    // Backdrop click (outside the dialog box).
    await link.click();
    await expect(dialog).toBeVisible();
    await page.mouse.click(10, 10);
    await expect(dialog).toBeHidden();
    await expect(link).toBeFocused();
  });

  test("copy email copies the address and shows feedback", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Clipboard permissions are Chromium-only in Playwright.");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");

    const link = await contactLink(page);
    await link.click();
    const dialog = page.getByRole("dialog", { name: "Send me an email?" });
    await expect(dialog).toBeVisible();

    await dialog.getByRole("button", { name: "[copy email]", exact: true }).click();
    await expect(
      dialog.getByRole("button", { name: "[copied]", exact: true }),
    ).toBeVisible();

    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe(EMAIL);
  });

  test("Ctrl/Meta click keeps native mailto behavior (no dialog)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const link = await contactLink(page);
    await expect(link).toHaveAttribute("href", MAILTO);

    // Prevent actual mailto navigation but detect it was not prevented by our dialog logic.
    await page.evaluate(() => {
      document.addEventListener(
        "click",
        (event) => {
          const target = event.target;
          if (!(target instanceof Element)) return;
          const anchor = target.closest('a[href^="mailto:"]');
          if (anchor) event.preventDefault();
        },
        { capture: true },
      );
    });

    await link.click({ modifiers: ["ControlOrMeta"] });
    await expect(
      page.getByRole("dialog", { name: "Send me an email?" }),
    ).toBeHidden();
  });

  test("middle click keeps native behavior (no dialog)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const link = await contactLink(page);
    await link.click({ button: "middle" });
    await expect(
      page.getByRole("dialog", { name: "Send me an email?" }),
    ).toBeHidden();
  });

  test("mobile/short viewport keeps native mailto link without dialog", async ({
    page,
  }) => {
    for (const viewport of [
      { width: 375, height: 812 },
      { width: 1280, height: 500 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      // Prevent actual mailto navigation; assert our handler did not open dialog.
      await page.evaluate(() => {
        document.addEventListener(
          "click",
          (event) => {
            const target = event.target;
            if (!(target instanceof Element)) return;
            const anchor = target.closest('a[href^="mailto:"]');
            if (anchor) event.preventDefault();
          },
          { capture: true },
        );
      });

      const link = await contactLink(page);
      await expect(link).toHaveAttribute("href", MAILTO);
      await link.click();
      await expect(
        page.getByRole("dialog", { name: "Send me an email?" }),
      ).toBeHidden();
    }
  });
});
