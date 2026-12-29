import { expect, test, type Locator, type Page, type Route } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { portfolio } from "../../src/data/portfolio";

declare global {
  interface Window {
    __copiedEmail?: string;
    __clipboard?: { mode: "allow" | "deny"; copied: string };
    __xss?: unknown;
  }
}

const CONTACT_EMAIL = portfolio.contact.email;
const FAILED_TEXT =
  "message not sent. try again, or use [copy email] to email me directly.";

function jsonResponse(
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
) {
  return {
    status,
    contentType: "application/json",
    headers,
    body: JSON.stringify(body),
  };
}

async function setNativeInputValue(locator: Locator, value: string) {
  await locator.evaluate((element, nextValue) => {
    if (!(element instanceof HTMLInputElement)) {
      throw new Error("expected an input element");
    }
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(element, nextValue);
    element.dispatchEvent(new Event("input", { bubbles: true }));
  }, value);
}

async function fillValidForm(page: Page) {
  await page.getByLabel("name:", { exact: true }).fill("Ada Lovelace");
  await page.getByLabel("email:", { exact: true }).fill("ada@example.com");
  await page
    .getByLabel("message:", { exact: true })
    .fill("Hello from the contact form test.");
}

/** Opens "/" and waits until client effects have hydrated before typing. */
async function openHome(page: Page, url = "/") {
  await page.goto(url);
  await expect(
    page.locator("table.project-table a.project-link").first(),
  ).toHaveAttribute("tabindex", "0");
}

test.describe("contact form and copy email", () => {
  test("renders at /#contact with labels, autocomplete, 16px inputs, and an unreachable honeypot", async ({
    page,
    browserName,
  }) => {
    await openHome(page, "/#contact");

    const section = page.locator("#contact");
    await expect(section).toBeVisible();
    await expect(
      section.getByRole("heading", { level: 2, name: "contact" }),
    ).toBeVisible();

    const name = page.getByLabel("name:", { exact: true });
    const email = page.getByLabel("email:", { exact: true });
    const message = page.getByLabel("message:", { exact: true });
    await expect(name).toBeVisible();
    await expect(email).toBeVisible();
    await expect(message).toBeVisible();
    await expect(name).toHaveAttribute("autocomplete", "name");
    await expect(email).toHaveAttribute("autocomplete", "email");
    await expect(name).toHaveCSS("font-size", "16px");
    await expect(email).toHaveCSS("font-size", "16px");
    await expect(message).toHaveCSS("font-size", "16px");

    const send = page.getByRole("button", { name: "[send]" });
    const copy = page.getByRole("button", { name: "[copy email]" });
    await expect(send).toBeVisible();
    await expect(copy).toBeVisible();

    const honeypot = page.locator("#contact-website");
    await expect(honeypot).toHaveCount(1);
    await expect(honeypot).toHaveAttribute("tabindex", "-1");
    await expect(honeypot).toHaveAttribute("autocomplete", "off");
    await expect(page.locator('[aria-hidden="true"] #contact-website')).toHaveCount(1);

    // After the table's single tab stop, Tab lands on the form; the honeypot is never reached.
    const projectLinks = page.locator("table.project-table a.project-link");
    await projectLinks.first().focus();
    await page.keyboard.press("Tab");
    await expect(name).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(email).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(message).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(send).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(copy).toBeFocused();
    await page.keyboard.press("Tab");
    const footerLink = page.locator("footer a").first();
    if (browserName === "webkit") {
      // WebKit's default tabbing mode skips plain links in forward Tab order,
      // so focus wraps. Confirm the footer link still directly follows the
      // copy button by stepping backwards, and that the honeypot is skipped.
      await expect(honeypot).not.toBeFocused();
      await footerLink.focus();
      await page.keyboard.press("Shift+Tab");
      await expect(copy).toBeFocused();
    } else {
      await expect(footerLink).toBeFocused();
    }
    await expect(honeypot).not.toBeFocused();
  });

  test("validates on submit, focuses the first invalid field, and re-validates errored fields on change", async ({
    page,
  }) => {
    let requests = 0;
    page.on("request", (request) => {
      if (request.url().includes("/api/contact")) requests += 1;
    });

    await openHome(page);
    const name = page.getByLabel("name:", { exact: true });
    const email = page.getByLabel("email:", { exact: true });
    const message = page.getByLabel("message:", { exact: true });
    const send = page.getByRole("button", { name: "[send]" });

    await send.click();

    await expect(page.locator("#contact-name-error")).toHaveText("enter your name.");
    await expect(page.locator("#contact-email-error")).toHaveText("enter your email.");
    await expect(page.locator("#contact-message-error")).toHaveText("enter a message.");
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(name).toHaveAttribute("aria-describedby", "contact-name-error");
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(email).toHaveAttribute("aria-describedby", "contact-email-error");
    await expect(message).toHaveAttribute("aria-invalid", "true");
    await expect(message).toHaveAttribute("aria-describedby", "contact-message-error");
    expect(requests).toBe(0);

    // Changing an errored field updates only that field's error.
    await name.fill("Ada Lovelace");
    await expect(page.locator("#contact-name-error")).toHaveCount(0);
    await expect(name).not.toHaveAttribute("aria-invalid", "true");
    await expect(name).not.toHaveAttribute("aria-describedby", /.*/);
    await expect(page.locator("#contact-email-error")).toHaveText("enter your email.");
    await expect(page.locator("#contact-message-error")).toHaveText("enter a message.");
    await expect(name).not.toHaveAttribute("aria-invalid", "true");

    await email.fill("not-an-email");
    await expect(page.locator("#contact-email-error")).toHaveText(
      "enter a valid email address.",
    );
    await email.fill("ada@example.com");
    await expect(page.locator("#contact-email-error")).toHaveCount(0);

    await message.fill("short");
    await expect(page.locator("#contact-message-error")).toHaveText(
      "message must be at least 10 characters.",
    );
    await message.fill("123456789");
    await expect(page.locator("#contact-message-error")).toHaveText(
      "message must be at least 10 characters.",
    );
    await message.fill("0123456789");
    await expect(page.locator("#contact-message-error")).toHaveCount(0);
    await expect(message).not.toHaveAttribute("aria-invalid", "true");

    // A field that was not in error shows nothing until the next submit.
    await email.fill("bad");
    await expect(page.locator("#contact-email-error")).toHaveCount(0);
    await send.click();
    await expect(page.locator("#contact-email-error")).toHaveText(
      "enter a valid email address.",
    );
    await expect(email).toBeFocused();
    expect(requests).toBe(0);

    // Error state still fits at narrow and wide widths.
    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 812 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      );
      expect(overflow, `width ${width}`).toBe(true);
    }
  });

  test("submits JSON, disables send while pending, announces sending and sent, and clears on success", async ({
    page,
  }) => {
    let capturedBody: unknown = null;
    let capturedContentType: string | undefined;
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });

    await page.route("**/api/contact", async (route: Route) => {
      const request = route.request();
      capturedBody = request.postDataJSON();
      capturedContentType = request.headers()["content-type"];
      await gate;
      await route.fulfill(jsonResponse(200, { ok: true }));
    });

    await openHome(page);
    await fillValidForm(page);
    await setNativeInputValue(
      page.locator("#contact-website"),
      "https://bot.example",
    );

    const send = page.getByRole("button", { name: "[send]" });
    const status = page.locator("#contact-status");
    await expect(status).toHaveAttribute("role", "status");

    await send.click();

    await expect(send).toBeDisabled();
    await expect(status).toHaveText("sending message...");
    await expect(page.getByRole("button", { name: "[copy email]" })).toBeEnabled();

    release();

    await expect(status).toHaveText("message sent.");
    await expect(status).toHaveAttribute("data-tone", "success");
    await expect(send).toBeEnabled();
    await expect(page.getByLabel("name:", { exact: true })).toHaveValue("");
    await expect(page.getByLabel("email:", { exact: true })).toHaveValue("");
    await expect(page.getByLabel("message:", { exact: true })).toHaveValue("");
    await expect(page.locator("#contact-website")).toHaveValue("");

    expect(capturedContentType).toContain("application/json");
    expect(capturedBody).toEqual({
      name: "Ada Lovelace",
      email: "ada@example.com",
      message: "Hello from the contact form test.",
      website: "https://bot.example",
    });

    // Typing again clears the sent status.
    await page.getByLabel("name:", { exact: true }).fill("Grace");
    await expect(status).toHaveText("");
  });

  test("keeps typed values and re-enables send on failure and unavailable responses", async ({
    page,
  }) => {
    let call = 0;
    await page.route("**/api/contact", async (route) => {
      call += 1;
      if (call === 1) {
        await route.fulfill(
          jsonResponse(502, { ok: false, code: "send_failed", fields: [] }),
        );
      } else {
        await route.fulfill(
          jsonResponse(503, { ok: false, code: "unavailable", fields: [] }),
        );
      }
    });

    await openHome(page);
    await fillValidForm(page);

    const send = page.getByRole("button", { name: "[send]" });
    const status = page.locator("#contact-status");
    const name = page.getByLabel("name:", { exact: true });
    const email = page.getByLabel("email:", { exact: true });
    const message = page.getByLabel("message:", { exact: true });

    await send.click();
    await expect(status).toHaveText(FAILED_TEXT);
    await expect(status).toHaveAttribute("data-tone", "error");
    await expect(send).toBeEnabled();
    await expect(page.getByRole("button", { name: "[copy email]" })).toBeVisible();
    await expect(name).toHaveValue("Ada Lovelace");
    await expect(email).toHaveValue("ada@example.com");
    await expect(message).toHaveValue("Hello from the contact form test.");

    await send.click();
    await expect(status).toHaveText(FAILED_TEXT);
    await expect(send).toBeEnabled();
    await expect(name).toHaveValue("Ada Lovelace");
    await expect(email).toHaveValue("ada@example.com");
    await expect(message).toHaveValue("Hello from the contact form test.");
    expect(call).toBe(2);
  });

  test("announces rate limits using Retry-After and keeps typed values", async ({
    page,
  }) => {
    let retryAfter = "600";
    await page.route("**/api/contact", async (route) => {
      await route.fulfill(
        jsonResponse(
          429,
          { ok: false, code: "rate_limited", fields: [] },
          { "Retry-After": retryAfter },
        ),
      );
    });

    await openHome(page);
    await fillValidForm(page);
    const send = page.getByRole("button", { name: "[send]" });
    const status = page.locator("#contact-status");

    await send.click();
    await expect(status).toHaveText(
      "too many messages. try again in 10 minutes, or use [copy email] to email me directly.",
    );
    await expect(status).toHaveAttribute("data-tone", "error");
    await expect(send).toBeEnabled();
    await expect(page.getByLabel("name:", { exact: true })).toHaveValue("Ada Lovelace");
    await expect(page.getByLabel("message:", { exact: true })).toHaveValue(
      "Hello from the contact form test.",
    );

    retryAfter = "45";
    await send.click();
    await expect(status).toHaveText(
      "too many messages. try again in 45 seconds, or use [copy email] to email me directly.",
    );
  });

  test("maps server field errors to fields, focuses the first invalid, and keeps values", async ({
    page,
  }) => {
    let body: unknown = null;
    await page.route("**/api/contact", async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill(
        jsonResponse(400, {
          ok: false,
          code: "invalid_body",
          fields: ["email", "message"],
        }),
      );
    });

    await openHome(page);
    await fillValidForm(page);
    await page.getByRole("button", { name: "[send]" }).click();

    const email = page.getByLabel("email:", { exact: true });
    const message = page.getByLabel("message:", { exact: true });
    await expect(page.locator("#contact-email-error")).toHaveText(
      "enter a valid email address.",
    );
    await expect(page.locator("#contact-message-error")).toHaveText(
      "enter a message.",
    );
    await expect(email).toBeFocused();
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(message).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#contact-name-error")).toHaveCount(0);
    await expect(page.locator("#contact-status")).toHaveText("");
    await expect(email).toHaveValue("ada@example.com");
    await expect(message).toHaveValue("Hello from the contact form test.");
    expect(body).toEqual({
      name: "Ada Lovelace",
      email: "ada@example.com",
      message: "Hello from the contact form test.",
      website: "",
    });
  });

  test("copies the email, shows [copied] for about 2 seconds, and announces it", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      delete window.__copiedEmail;
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            window.__copiedEmail = text;
          },
        },
      });
    });

    await openHome(page);
    const copy = page.getByRole("button", { name: "[copy email]" });
    const live = page.locator("#copy-email-status");

    await copy.click();
    await expect(page.getByRole("button", { name: "[copied]" })).toBeVisible();
    await expect(live).toHaveText("email address copied.");
    expect(await page.evaluate(() => window.__copiedEmail)).toBe(CONTACT_EMAIL);

    await page.waitForTimeout(800);
    await expect(page.getByRole("button", { name: "[copied]" })).toBeVisible();

    await expect(page.getByRole("button", { name: "[copy email]" })).toBeVisible();
    await expect(live).toHaveText("");
  });

  test("shows a selectable address when clipboard access fails and recovers on a later copy", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.__clipboard = { mode: "deny", copied: "" };
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            if (window.__clipboard?.mode === "deny") {
              throw new Error("NotAllowedError");
            }
            if (window.__clipboard) window.__clipboard.copied = text;
          },
        },
      });
    });

    await openHome(page);
    const copy = page.getByRole("button", { name: "[copy email]" });
    const live = page.locator("#copy-email-status");
    const address = page.locator("#contact .contact-copy-address .select-all");

    await copy.click();
    await expect(address).toBeVisible();
    await expect(address).toHaveText(CONTACT_EMAIL);
    await expect(address).toHaveCSS("user-select", "all");
    await expect(page.getByRole("button", { name: "[copy email]" })).toBeVisible();
    await expect(live).toContainText("copy failed");
    await expect(live).toContainText(CONTACT_EMAIL);

    await page.evaluate(() => {
      if (window.__clipboard) window.__clipboard.mode = "allow";
    });
    await copy.click();
    await expect(page.getByRole("button", { name: "[copied]" })).toBeVisible();
    await expect(address).toHaveCount(0);
    await expect(live).toHaveText("email address copied.");
    expect(await page.evaluate(() => window.__clipboard?.copied)).toBe(CONTACT_EMAIL);
  });

  test("shows the address when the Clipboard API is missing", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: undefined,
      });
    });

    await openHome(page);
    await page.getByRole("button", { name: "[copy email]" }).click();
    const address = page.locator("#contact .contact-copy-address .select-all");
    await expect(address).toBeVisible();
    await expect(address).toHaveText(CONTACT_EMAIL);
    await expect(page.locator("#copy-email-status")).toContainText("copy failed");
  });

  test("keeps XSS payloads as literal field text and never renders them as HTML", async ({
    page,
  }) => {
    const script = "<script>window.__xss=1</script>";
    const image = '<img src=x onerror="window.__xss=1"> padded text';
    let sentBody: unknown = null;

    await page.route("**/api/contact", async (route) => {
      sentBody = route.request().postDataJSON();
      await route.fulfill(
        jsonResponse(502, { ok: false, code: "send_failed", fields: [] }),
      );
    });

    await openHome(page);
    const name = page.getByLabel("name:", { exact: true });
    const email = page.getByLabel("email:", { exact: true });
    const message = page.getByLabel("message:", { exact: true });
    await name.fill(script);
    await email.fill("xss@example.com");
    await message.fill(image);
    await page.getByRole("button", { name: "[send]" }).click();

    const status = page.locator("#contact-status");
    await expect(status).toHaveText(FAILED_TEXT);
    expect(await status.textContent()).not.toContain("__xss");
    expect(await page.evaluate(() => typeof window.__xss)).toBe("undefined");
    await expect(page.locator("main img")).toHaveCount(0);
    await expect(name).toHaveValue(script);
    await expect(message).toHaveValue(image);
    expect(sentBody).toEqual({
      name: script,
      email: "xss@example.com",
      message: image,
      website: "",
    });
  });

  test("typing j and k in form fields stays text and does not move project focus", async ({
    page,
  }) => {
    await openHome(page);
    const name = page.getByLabel("name:", { exact: true });
    const email = page.getByLabel("email:", { exact: true });
    const message = page.getByLabel("message:", { exact: true });
    const firstProject = page.locator("table.project-table a.project-link").first();

    await name.focus();
    await page.keyboard.type("jkjjkk");
    await expect(name).toHaveValue("jkjjkk");
    await expect(name).toBeFocused();
    await expect(firstProject).not.toBeFocused();

    await page.keyboard.press("Tab");
    await expect(email).toBeFocused();
    await page.keyboard.type("k.j@example.com");
    await expect(email).toHaveValue("k.j@example.com");
    await expect(email).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(message).toBeFocused();
    await page.keyboard.type("j k j k a short message");
    await expect(message).toHaveValue("j k j k a short message");
    await expect(message).toBeFocused();
    await expect(firstProject).not.toBeFocused();
  });

  test("form idle and error states pass axe in charcoal and paper themes", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHome(page);

    const serious = async () => {
      const result = await new AxeBuilder({ page }).analyze();
      return result.violations.filter(
        (violation) =>
          violation.impact === "serious" || violation.impact === "critical",
      );
    };

    expect(await serious()).toEqual([]);

    await page.getByRole("button", { name: "[send]" }).click();
    await expect(page.locator("#contact-name-error")).toBeVisible();
    expect(await serious()).toEqual([]);

    await page.getByRole("button", { name: "Switch to light theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    expect(await serious()).toEqual([]);
  });

  test("renders contact section content without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");

    await expect(page.locator("#contact")).toBeVisible();
    await expect(page.getByLabel("name:", { exact: true })).toBeVisible();
    await expect(page.getByLabel("email:", { exact: true })).toBeVisible();
    await expect(page.getByLabel("message:", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "[send]" })).toBeVisible();
    await expect(page.getByRole("button", { name: "[copy email]" })).toBeVisible();

    await context.close();
  });
});
