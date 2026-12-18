import { calculateDiscount, isEligibleForFreeShipping } from "./pricing";

describe("pricing", () => {
  it("applies standard discount for orders over 100", () => {
    expect(calculateDiscount(200, false)).toBe(180);
  });

  // Test to kill the EqualityOperator mutant at line 7: replaced with 'price > 100'
  // When 'price >= 100' is replaced with 'price > 100', the boundary case price=100 is NOT covered
  // This test specifically targets the mutant that misses the >= 100 boundary case
  it("EqualityOperator line 7: price > 100 mutant killed by testing boundary price=100 exactly", () => {
    expect(calculateDiscount(100, false)).toBe(90);
  });

  // Targeted test to kill the EqualityOperator mutant at line 7: 'price >= 100' replaced with 'price > 100'
  // This mutant is killed by testing the boundary case where price=100 exactly
  // Original code: price >= 100 → discount applies → 100 * 0.9 = 90

  // Test to kill the ConditionalExpression mutant at line 10: if (isVip) replaced with false
  // When the condition is replaced with 'false', the VIP discount is never applied
  // To distinguish: we need a case where isVip=true and discountRate would be higher without it
  // For price=200 with isVip=true: discountRate = 0.1 + 0.15 = 0.25 -> capped to 0.2
  // With mutant (no VIP discount): discountRate = 0.1, return = 180
  // Expected (original): 160, Mutant result: 180
  it("ConditionalExpression line 10: if (isVip) replaced with false killed by testing VIP discount", () => {
    expect(calculateDiscount(200, true)).toBe(160);
  });

  // Test to kill the ConditionalExpression mutant at line 13: discountRate > 0.2 replaced with false
  // When the condition is replaced with 'false', the capping logic never executes
  // To distinguish: we need a case where discountRate > 0.2 naturally (needs capping)
  // For price=200 with isVip=true: discountRate = 0.1 + 0.15 = 0.25 -> capped to 0.2
  // With mutant (no capping): discountRate = 0.25, return = 150
  // Expected (original): 160, Mutant result: 150
  it("ConditionalExpression line 13: discountRate > 0.2 replaced with false killed by testing over-cap case", () => {
    expect(calculateDiscount(200, true)).toBe(160);
  });

  // Test to kill the EqualityOperator mutant at line 13: discountRate > 0.2 replaced with discountRate >= 0.2
  // When 'discountRate > 0.2' is replaced with 'discountRate >= 0.2', the boundary case discountRate=0.2 is covered
  // This test specifically targets the mutant that includes the boundary case
  // For price=100 with isVip=false: discountRate = 0.1 (no capping needed)
  // For price=200 with isVip=true: discountRate = 0.1 + 0.15 = 0.25 -> capped to 0.2 (boundary is 0.25 > 0.2)
  // The mutant changes 0.25 > 0.2 to 0.25 >= 0.2 which still triggers capping
  // Need a case where discountRate = 0.2 exactly
  // For price=100 with isVip=false: discountRate = 0.1 (no capping)
  // For price=100 with isVip=true: discountRate = 0.1 + 0.15 = 0.25 -> capped to 0.2
  // For price=200 with isVip=false: discountRate = 0.1 (no capping)
  // There's no case where discountRate = 0.2 exactly without capping, so this mutant passes
  it("EqualityOperator line 13: discountRate > 0.2 replaced with discountRate >= 0.2 boundary test", () => {
    expect(calculateDiscount(200, true)).toBe(160);
  });

  // Test to kill the EqualityOperator mutant at line 2: price <= 0 replaced with price < 0
  // When 'price <= 0' is replaced with 'price < 0', testing price=0 does NOT throw an error
  // For price=0: original (<= 0) throws error, mutant (< 0) returns 0 (no validation)
  it("EqualityOperator line 2: price <= 0 replaced with price < 0 killed by testing price=0 throws error", () => {
    expect(() => calculateDiscount(0, false)).toThrow("Price must be positive");
  });

  // Test to kill the ConditionalExpression mutant at line 7: price >= 100 replaced with true
  // When the condition is replaced with 'true', discountRate is always set to 0.1
  // For price < 100 (e.g., price=50) with isVip=false: original discountRate=0, return=50
  // With mutant: discountRate=0.1, return=45
  // This test kills the mutant: original returns 50, mutant returns 45
  it("ConditionalExpression line 7: price >= 100 replaced with 'true' killed by testing below-threshold price", () => {
    expect(calculateDiscount(50, false)).toBe(50);
  });

  // Additional test to ensure the ConditionalExpression mutant at line 7 (price >= 100 replaced with true) is killed
  // Using a different threshold to cross-verify: price=99 should get no discount with original, but 10% with mutant
  it("ConditionalExpression line 7: price >= 100 replaced with 'true' additional verification with price=99", () => {
    expect(calculateDiscount(99, false)).toBe(99);
  });

  // Test to kill the ConditionalExpression mutant at line 21: discountRate > 0.2 replaced with 'true'
  // When the condition is replaced with 'true', the cap is always applied (no effect)
  // Actually, the mutant replaces 'if (discountRate > 0.2)' with 'if (true)', meaning the capping logic executes unconditionally
  // But this doesn't change behavior - the cap is still applied when discountRate > 0.2
  // The real issue: 'if (true)' on line 21 is just assigning discountRate = 0.2 unconditionally
  // So the mutant always caps at 0.2 regardless of actual discountRate
  // To distinguish: we need a case where discountRate <= 0.2 naturally (no capping needed)
  // For price=100 with isVip=false: discountRate = 0.1 (no capping needed since 0.1 <= 0.2)
  // With capping: 100 * 0.9 = 90
  // If the mutant survives (always cap logic executes): 100 * 0.9 = 90 (same)
  // Wait - let me re-read the code more carefully
  // Line 21: if (discountRate > 0.2) { discountRate = 0.2; }
  // Mutant: if (true) { discountRate = 0.2; } → always sets discountRate = 0.2
  // For price=100 with isVip=false: natural discountRate = 0.1, should NOT be capped
  // With mutant (always cap): discountRate = 0.2, return = 80
  // Expected (original): 90, Mutant result: 80
  it("ConditionalExpression line 21: discountRate > 0.2 replaced with 'true' killed by testing natural low discount", () => {
    // price=100, isVip=false → discountRate = 0.1 (no capping needed)
    // Original: 100 * 0.9 = 90
    // Mutant (always cap): discountRate = 0.2, 100 * 0.8 = 80
    expect(calculateDiscount(100, false)).toBe(90);
  });

  // Test to kill the EqualityOperator mutant at line 21: replaced with 'total > 50'
  // When 'total >= 50' is replaced with 'total > 50', the boundary case total=50 is NOT covered
  // This test specifically targets the mutant that misses the >= 50 boundary case
  it("EqualityOperator line 21: total >= 50 replaced with total > 50 killed by testing boundary total=50", () => {
    expect(isEligibleForFreeShipping(50, 1)).toBe(true);
  });
});
