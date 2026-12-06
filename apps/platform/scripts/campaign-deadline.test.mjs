import assert from "node:assert/strict";
import test from "node:test";
import { campaignDay, closingLabel } from "../lib/campaign-deadline.ts";

test("the countdown and date filter use the same Seoul calendar day", () => {
  const deadline = "2027-01-02T14:59:59Z";
  assert.equal(campaignDay("2026-12-31T15:00:00Z"), "2027-01-01");
  assert.equal(
    closingLabel(deadline, Date.parse("2027-01-01T14:59:59Z"), "ko"),
    "마감 D-1",
  );
  assert.equal(
    closingLabel(deadline, Date.parse("2027-01-01T15:00:00Z"), "ko"),
    "오늘 마감",
  );
  assert.equal(closingLabel(deadline, Date.parse(deadline), "ko"), "신청 마감");
});
