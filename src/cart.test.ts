import { calculateCartTotal } from "./cart";

describe("cart", () => {
  test("calculates basic cart total with tax", () => {
    expect(calculateCartTotal([{ price: 100, qty: 2 }])).toBe(220);
  });
});
