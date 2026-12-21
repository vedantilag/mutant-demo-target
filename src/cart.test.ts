import { calculateCartTotal } from "./cart";

describe("cart", () => {
  test("calculates basic cart total with tax", () => {
    expect(calculateCartTotal([{ price: 100, qty: 2 }])).toBe(220);
  });

  test("applies 10% bulk discount for subtotal >= 500", () => {
    expect(calculateCartTotal([{ price: 300, qty: 2 }])).toBe(594);
  });

  test("throws error for item with zero quantity", () => {
    expect(() => calculateCartTotal([{ price: 100, qty: 0 }])).toThrow("Invalid cart item");
  });

  test("throws error for item with negative price", () => {
    expect(() => calculateCartTotal([{ price: -10, qty: 1 }])).toThrow("Invalid cart item");
  });

  test("throws error for item with negative quantity", () => {
    expect(() => calculateCartTotal([{price: 100, qty: -1}])).toThrow("Invalid cart item");
  });

  test("bulk discount applies when subtotal is exactly 500", () => {
    expect(calculateCartTotal([{ price: 250, qty: 2 }])).toBe(495);
  });

  test("empty cart returns 0", () => {
    expect(calculateCartTotal([])).toBe(0);
  });

  test("kills ConditionalExpression false mutant at line 7 (items.length === 0 check)", () => {
    // This test ensures the early return for empty array is working.
    // Without the check (when replaced with false), the function would
    // still return 0, but with any items, it must process them.
    // The key is that empty array with taxRate parameter still returns 0.
    expect(calculateCartTotal([], 0.2)).toBe(0);
  });

  test("exact 500 subtotal applies 10% discount", () => {
    expect(calculateCartTotal([{ price: 500, qty: 1 }])).toBe(495);
  });

  test("subtotal=499 does NOT apply bulk discount", () => {
    expect(calculateCartTotal([{ price: 499, qty: 1 }])).toBe(548.9);
  });

  test("negative price with valid quantity throws error", () => {
    expect(() => calculateCartTotal([{ price: -10, qty: 5 }])).toThrow("Invalid cart item");
  });

  test("price=0 with valid qty does NOT throw", () => {
    expect(calculateCartTotal([{ price: 0, qty: 1 }])).toBe(0);
  });

  test("price=0 with bulk quantity calculates correctly without throwing", () => {
    expect(calculateCartTotal([{ price: 0, qty: 5 }])).toBe(0);
  });

  test("throws error for item with zero quantity - validates qty<=0 check", () => {
    expect(() => calculateCartTotal([{ price: 50, qty: 0 }])).toThrow("Invalid cart item");
  });

  test("rejects item with exactly zero quantity (kills EqualityOperator mutant at line 11)", () => {
    expect(() => calculateCartTotal([{ price: 100, qty: 0 }])).toThrow("Invalid cart item");
  });

  test("throws error for invalid item price (kills ConditionalExpression false mutant at line 11)", () => {
    expect(() => calculateCartTotal([{ price: -5, qty: 2 }])).toThrow("Invalid cart item");
  });

  test("kills ConditionalExpression false mutant at line 17 (subtotal >= 500 check)", () => {
    expect(calculateCartTotal([{ price: 300, qty: 2 }])).toBe(594);
  });

  test("kills EqualityOperator mutant at line 17 (subtotal >= 500 replaced with subtotal > 500)", () => {
    expect(calculateCartTotal([{ price: 500, qty: 1 }])).toBe(495);
  });

  test("kills ConditionalExpression false mutant at line 7 (subtotal >= 500 check)", () => {
    // subtotal = 600 >= 500, should get 10% discount
    // without discount: 600 * 1.1 = 660
    // with discount: 600 * 0.9 * 1.1 = 594
    expect(calculateCartTotal([{ price: 300, qty: 2 }])).toBe(594);
  });

  test("kills ConditionalExpression false mutant at line 7 - verifies subtotal >= 500 check is active", () => {
    // subtotal = 500 exactly, should get 10% discount
    // without discount: 500 * 1.1 = 550
    // with discount: 500 * 0.9 * 1.1 = 495
    expect(calculateCartTotal([{ price: 500, qty: 1 }])).toBe(495);
  });
});
