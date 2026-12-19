import { calculateDiscount, isEligibleForFreeShipping } from './pricing';

describe('calculateDiscount', () => {
  test('throws error for non-positive price', () => {
    expect(() => calculateDiscount(0, false)).toThrow('Price must be positive');
    expect(() => calculateDiscount(-10, false)).toThrow('Price must be positive');
  });

  test('returns original price for orders under 100', () => {
    expect(calculateDiscount(50, false)).toBe(50);
    expect(calculateDiscount(99.99, false)).toBe(99.99);
  });

  test('applies 10% discount for orders over 100', () => {
    expect(calculateDiscount(100, false)).toBe(90);
    expect(calculateDiscount(150, false)).toBe(135);
    expect(calculateDiscount(200, false)).toBe(180);
  });

  test('applies 15% VIP discount for non-qualifying orders', () => {
    expect(calculateDiscount(50, true)).toBe(42.5);
    expect(calculateDiscount(99.99, true)).toBe(84.99);
  });

  test('applies 25% combined discount and caps at 20% for VIP orders over 100', () => {
    expect(calculateDiscount(100, true)).toBe(80);
    expect(calculateDiscount(150, true)).toBe(120);
    expect(calculateDiscount(200, true)).toBe(160);
  });
});

describe('isEligibleForFreeShipping', () => {
  test('returns true for orders over 50', () => {
    expect(isEligibleForFreeShipping(50.01, 1)).toBe(true);
    expect(isEligibleForFreeShipping(100, 1)).toBe(true);
  });

  test('returns true for orders with 5 or more items', () => {
    expect(isEligibleForFreeShipping(49.99, 5)).toBe(true);
    expect(isEligibleForFreeShipping(25, 10)).toBe(true);
  });

  test('returns false for orders under 50 with less than 5 items', () => {
    expect(isEligibleForFreeShipping(49.99, 4)).toBe(false);
    expect(isEligibleForFreeShipping(10, 2)).toBe(false);
  });
});
