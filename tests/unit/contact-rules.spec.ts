import { expect, test } from "@playwright/test";
import {
  CONTACT_LIMITS,
  CONTACT_MESSAGES,
  asContactField,
  validateContactFields,
} from "../../src/lib/contact-rules";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  message: "Hello from the shared rules.",
};

test("accepts a valid draft and documented boundary lengths", () => {
  expect(validateContactFields(valid)).toEqual({});

  const maxEmailLocal = "a".repeat(CONTACT_LIMITS.email.max - "@example.com".length);
  expect(
    validateContactFields({
      name: "n".repeat(CONTACT_LIMITS.name.max),
      email: `${maxEmailLocal}@example.com`,
      message: "m".repeat(CONTACT_LIMITS.message.max),
    }),
  ).toEqual({});

  expect(
    validateContactFields({
      name: "  Ada  ",
      email: "  ada@example.com  ",
      message: "  0123456789  ",
    }),
  ).toEqual({});
});

test("reports empty, short, long, and malformed fields with shared messages", () => {
  expect(validateContactFields({ name: "   ", email: "", message: " " })).toEqual({
    name: CONTACT_MESSAGES.nameRequired,
    email: CONTACT_MESSAGES.emailRequired,
    message: CONTACT_MESSAGES.messageRequired,
  });

  expect(
    validateContactFields({
      name: "n".repeat(CONTACT_LIMITS.name.max + 1),
      email: `${"a".repeat(CONTACT_LIMITS.email.max)}@example.com`,
      message: "012345678",
    }),
  ).toEqual({
    name: CONTACT_MESSAGES.nameTooLong,
    email: CONTACT_MESSAGES.emailTooLong,
    message: CONTACT_MESSAGES.messageTooShort,
  });

  expect(
    validateContactFields({
      ...valid,
      email: "not-an-email",
      message: "m".repeat(CONTACT_LIMITS.message.max + 1),
    }),
  ).toEqual({
    email: CONTACT_MESSAGES.emailInvalid,
    message: CONTACT_MESSAGES.messageTooLong,
  });

  for (const email of [
    "ada@example.com\r\nBcc: attacker@example.com",
    "ada@example",
    "ada example@example.com",
    "@example.com",
  ]) {
    expect(validateContactFields({ ...valid, email }).email).toBe(
      CONTACT_MESSAGES.emailInvalid,
    );
  }
});

test("asContactField keeps only known contact field names", () => {
  expect(asContactField("name")).toBe("name");
  expect(asContactField("website")).toBe("website");
  expect(asContactField("extra")).toBeNull();
  expect(asContactField(0)).toBeNull();
});
