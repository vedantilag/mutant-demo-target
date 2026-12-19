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

  test('does not cap discount at 20% for non-VIP orders (kills mutant at line 21)', () => {
    // This test verifies that non-VIP orders get exactly 10% discount
    // The mutant replaces "discountRate > 0.2" with "true", which would incorrectly cap at 20%
    expect(calculateDiscount(100, false)).toBe(90);
    expect(calculateDiscount(150, false)).toBe(135);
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

  test('kills ConditionalExpression false mutant at line 21: verifies discount capping for VIP orders near threshold', () => {
    // The mutant replaces "discountRate > 0.2" with "false"
    // For VIP + price>=100: discountRate = 0.25 naturally, should be capped to 0.2
    // With the mutant, no capping occurs -> 25% discount instead of 20%
    expect(calculateDiscount(100, true)).toBe(80);
    expect(calculateDiscount(199.99, true)).toBe(159.99);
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

  test('kills mutant at line 21: returns false when both conditions are false', () => {
    // The mutant replaces "total >= 50 || itemCount >= 5" with "true"
    // This test ensures both conditions are false: total < 50 AND itemCount < 5
    expect(isEligibleForFreeShipping(49, 4)).toBe(false);
    expect(isEligibleForFreeShipping(0, 1)).toBe(false);
  });

  test('kills EqualityOperator mutant at line 21: total >= 50 replaced with total < 50', () => {
    // The mutant replaces "total >= 50" with "total < 50"
    // At total=50 with itemCount < 5: original returns true (50 >= 50), mutant returns false (50 is not < 50)
    expect(isEligibleForFreeShipping(50, 1)).toBe(true);
    // Additional case: total just below threshold should return false with the mutant
    expect(isEligibleForFreeShipping(49.99, 1)).toBe(false);
  });
});
