import { describe, expect, it } from "vitest";
import { currentPeriodStart, PLANS } from "./plans";

describe("plan limits", () => {
  it("keeps the free allowance centralized", () => {
    expect(PLANS.free.monthlyRequests).toBe(10);
  });

  it("uses the first day of the UTC month", () => {
    expect(currentPeriodStart(new Date("2026-12-28T23:59:59Z"))).toBe("2026-12-01");
  });
});
