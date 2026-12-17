import { calculateDiscount, isEligibleForFreeShipping } from "./pricing";

describe("pricing", () => {
  it("applies standard discount for orders over 100", () => {
    expect(calculateDiscount(200, false)).toBe(180);
  });

  it("gives free shipping for large orders", () => {
    expect(isEligibleForFreeShipping(100, 1)).toBe(true);
  });
});
