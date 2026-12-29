import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const portfolioPath = resolve(process.cwd(), "src/data/portfolio.ts");

if (!existsSync(portfolioPath)) {
  console.log("check:content: src/data/portfolio.ts not yet created (task 1 baseline).");
  process.exit(0);
}

const source = readFileSync(portfolioPath, "utf8");
const todoMatches = source.match(/TODO\(owner\)/g) ?? [];

if (todoMatches.length > 0) {
  const message = `check:content: found ${todoMatches.length} TODO(owner) placeholder(s) in src/data/portfolio.ts`;
  if (process.env.VERCEL_ENV === "production") {
    console.warn(`WARN: ${message} (production build continues; incomplete items are hidden from the UI)`);
  } else {
    console.warn(`WARN: ${message}`);
  }
} else {
  console.log("check:content: ok (no TODO(owner) placeholders).");
}
