import { describe, it, expect } from "vitest";
import { softmax, mse, classMetrics, bce, sigmoid } from "@/lib/mlmath";
describe("mlmath", () => {
  it("softmax sums to 1", () => expect(softmax([1, 2, 3]).reduce((a, b) => a + b)).toBeCloseTo(1));
  it("mse", () => expect(mse([1, 2], [1, 4])).toBe(2));
  it("sigmoid(0)=0.5", () => expect(sigmoid(0)).toBe(0.5));
  it("f1", () => expect(classMetrics(8, 2, 2, 8).f1).toBeCloseTo(0.8));
  it("bce perfect ~0", () => expect(bce([1, 0], [1, 0])).toBeCloseTo(0));
});
