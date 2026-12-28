import { expect, test } from "@playwright/test";
import { Portfolio } from "../../src/data/schema";
import { portfolio } from "../../src/data/portfolio";

test.describe("portfolio content schema", () => {
  test("parses repository portfolio data", () => {
    expect(portfolio.projects.length).toBeGreaterThanOrEqual(1);
    expect(portfolio.softSkills.length).toBeGreaterThanOrEqual(3);
  });

  test("rejects duplicate project slugs", () => {
    const invalid = structuredClone(portfolio);
    invalid.projects.push({ ...invalid.projects[0]! });
    expect(() => Portfolio.parse(invalid)).toThrow(/Duplicate slug/);
  });

  test("rejects non-https URLs", () => {
    const invalid = structuredClone(portfolio);
    invalid.projects[0]!.liveUrl = "http://example.com";
    expect(() => Portfolio.parse(invalid)).toThrow();
  });

  test("rejects unknown keys on strict objects", () => {
    const invalid = { ...portfolio, extra: "nope" };
    expect(() => Portfolio.parse(invalid)).toThrow();
  });
});
