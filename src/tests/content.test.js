import fs from "fs";
import path from "path";
import { SOCIETIES } from "../data/societies";
import { ADVISORS, EXECUTIVE } from "../data/team";
import {
  formatDate,
  hostSociety,
  isHostedBy,
  photosOf,
  shorten,
} from "../features/events/eventUtils";
import { isAllowedEmail, mailtoLink } from "../features/contact/contact";

const society = (abbr) => SOCIETIES.find((s) => s.abbr === abbr);
const isFile = (url) => fs.existsSync(path.join(process.cwd(), "public", url));

test("every society has a full board and unique address", () => {
  expect(SOCIETIES).toHaveLength(11);
  expect(new Set(SOCIETIES.map((s) => s.slug)).size).toBe(11);
  SOCIETIES.forEach((s) => {
    expect(s.leadership).toHaveLength(2);
    expect(s.juniorEB.length).toBeGreaterThan(8);
    expect(s.description).toBeTruthy();
  });
});

test("societies are in alphabetical order", () => {
  const names = SOCIETIES.map((s) => s.name);
  expect(names).toEqual([...names].sort());
});

test("every photo named in the data exists", () => {
  const people = [...EXECUTIVE, ...ADVISORS, ...SOCIETIES.flatMap((s) => s.leadership)];
  const missing = [...people.map((p) => p.image), ...SOCIETIES.map((s) => s.poster)].filter(
    (url) => !isFile(url)
  );
  expect(missing).toEqual([]);
});

test("events are matched to their societies", () => {
  expect(isHostedBy({ conductedBy: "Computer Society,Education Society" }, society("ES"))).toBe(
    true
  );
  expect(isHostedBy({ conductedBy: "Signal processing society" }, society("SPS"))).toBe(true);
  expect(isHostedBy({ conductedBy: "CAS x SPS" }, society("CAS"))).toBe(true);
  expect(isHostedBy({ conductedBy: "CAS x SPS" }, society("CS"))).toBe(false);
  expect(hostSociety({ conductedBy: "IEEE_CBIT SB" })).toBeUndefined();
});

test("event fields are formatted", () => {
  expect(photosOf({ image: "a.jpg--b.jpg" })).toEqual(["a.jpg", "b.jpg"]);
  expect(photosOf({ image: null })).toEqual([]);
  expect(formatDate("2026-08-07")).toMatch(/7 Aug 2026/);
  expect(formatDate("soon")).toBe("soon");
  expect(shorten("one two three", 2)).toBe("one two...");
  expect(shorten("one two", 2)).toBe("one two");
  expect(shorten("one two, three", 2)).toBe("one two...");
});

test("contact form accepts only the allowed domains", () => {
  expect(isAllowedEmail("a@gmail.com")).toBe(true);
  expect(isAllowedEmail("a@CBIT.org.in ")).toBe(true);
  expect(isAllowedEmail("a@cbit.ac.in")).toBe(true);
  expect(isAllowedEmail("a@gmail.com.evil.io")).toBe(false);
  expect(isAllowedEmail("gmail.com")).toBe(false);
  expect(mailtoLink({ name: "A&B", email: "a@gmail.com", message: "hi" })).toContain("A%26B");
});
