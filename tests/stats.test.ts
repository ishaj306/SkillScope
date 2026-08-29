import { describe, it, expect } from "vitest";
import { median, quantile, mean, pct, describe as describeStats } from "@/lib/utils/stats";

describe("statistics helpers", () => {
  it("computes median for odd and even counts", () => {
    expect(median([1, 2, 3])).toBe(2);
    expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(median([])).toBe(0);
  });

  it("computes quantiles with interpolation", () => {
    const data = [1, 2, 3, 4, 5];
    expect(quantile(data, 0)).toBe(1);
    expect(quantile(data, 1)).toBe(5);
    expect(quantile(data, 0.5)).toBe(3);
  });

  it("computes mean and percentage", () => {
    expect(mean([2, 4, 6])).toBe(4);
    expect(pct(1, 4)).toBe(25);
    expect(pct(1, 0)).toBe(0);
  });

  it("describe() returns a five-number summary", () => {
    const d = describeStats([10, 20, 30, 40, 50]);
    expect(d.count).toBe(5);
    expect(d.min).toBe(10);
    expect(d.max).toBe(50);
    expect(d.median).toBe(30);
  });

  it("does not mutate the input array", () => {
    const input = [3, 1, 2];
    median(input);
    expect(input).toEqual([3, 1, 2]);
  });
});
