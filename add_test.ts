
// Targeted test to kill EqualityOperator mutant at line 13
// The mutant replaces 'discountRate > 0.2' with 'discountRate >= 0.2'
// This test verifies the capping boundary behavior

test('kills EqualityOperator mutant at line 13: discountRate > 0.2 vs >= 0.2', () => {
  // VIP + price >= 100: discountRate = 0.25, should be capped to 0.2
  expect(calculateDiscount(100, true)).toBe(80);   // 100 * (1 - 0.2) = 80
  expect(calculateDiscount(200, true)).toBe(160);  // 200 * (1 - 0.2) = 160

  // Non-VIP + price >= 100: discountRate = 0.1, should NOT be capped
  expect(calculateDiscount(100, false)).toBe(90);  // 100 * (1 - 0.1) = 90

  // VIP + price < 100: discountRate = 0.15, should NOT be capped
  expect(calculateDiscount(75, true)).toBe(63.75); // 75 * (1 - 0.15) = 63.75
});
