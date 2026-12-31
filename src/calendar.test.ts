import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, addMonths, clampDate, formatDate, formatDateRange, isDate, today, weeksOf } from "./calendar.ts";

test("only real days are dates", () => {
  for (const date of ["2026-12-31", "2028-02-29"]) assert.ok(isDate(date), date);
  for (const date of ["", "2026-02-29", "2026-13-01", "2026-1-1", "31-12-2026", "0000-01-01"]) assert.ok(!isDate(date), date);
});

test("days and months cross the end of a year", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.equal(addMonths("2026-12-15", 1), "2027-01-15");
  assert.equal(addMonths("2026-01-15", -1), "2025-12-15");
});

test("a shorter month gives its last day", () => {
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonths("2028-02-29", 12), "2029-02-28");
});

test("weeks are full and start on the chosen day", () => {
  const monday = weeksOf("2026-12-10", 1);
  assert.deepEqual([monday[0]![0], monday.at(-1)!.at(-1)], ["2026-11-30", "2027-01-03"]);
  assert.equal(weeksOf("2026-12-10", 0)[0]![0], "2026-11-29");
  // February 2027 starts on a Monday and has 28 days.
  assert.equal(weeksOf("2027-02-01", 1).length, 4);
  for (const week of monday) assert.equal(week.length, 7);
});

test("today is the local day, and formatting keeps the day", () => {
  assert.equal(today(new Date(2026, 11, 31, 23, 59)), "2026-12-31");
  assert.equal(formatDate("2026-12-31", "en-US", { dateStyle: "long" }), "December 31, 2026");
  assert.match(formatDateRange("2027-03-08", "2027-03-26", "en-US"), /^Mar 8\s–\s26, 2027$/);
  assert.deepEqual([clampDate("2026-01-01", "2026-02-01"), clampDate("2026-05-01", undefined, "2026-04-01"), clampDate("2026-03-01", "2026-02-01", "2026-04-01")], ["2026-02-01", "2026-04-01", "2026-03-01"]);
});
