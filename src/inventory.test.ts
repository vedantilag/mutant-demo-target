import { needsReorder, reserveStock } from "./inventory";

describe("inventory", () => {
  test("flags low stock for reorder", () => {
    expect(needsReorder(5)).toBe(true);
  });

  test("handles zero stock correctly", () => {
    expect(needsReorder(0)).toBe(true);
  });

  test("flags stock exactly at threshold for reorder", () => {
    expect(needsReorder(10)).toBe(true);
  });

  test("does not flag for reorder when stock is sufficient", () => {
    expect(needsReorder(15)).toBe(false);
  });

  test("correctly reserves available stock", () => {
    expect(reserveStock(20, 4)).toBe(16);
  });

  test("flags stock at exactly threshold for reorder (boundary test)", () => {
    expect(needsReorder(10, 10)).toBe(true);
  });

  // Test that kills ConditionalExpression mutant at line 3: return stock <= threshold replaced with return true
  test("kills ConditionalExpression mutant at line 3: stock above threshold must return false", () => {
    // The mutant replaces 'return stock <= threshold;' with 'return true;'
    // When stock=15 and threshold=10, the correct return is false (15 > 10),
    // but the mutant would always return true.
    // This test ensures the function correctly returns false for stock above threshold.
    expect(needsReorder(15, 10)).toBe(false);
  });

  // Test that kills EqualityOperator mutant at line 3: stock <= threshold replaced with stock < threshold
  test("kills EqualityOperator mutant at line 3: stock exactly at threshold must return true", () => {
    // The mutant replaces 'return stock <= threshold;' with 'return stock < threshold;'
    // When stock=10 and threshold=10, the correct return is true (10 <= 10),
    // but the mutant would return false (10 < 10 is false).
    // This test ensures the function correctly returns true for stock at threshold.
    expect(needsReorder(10, 10)).toBe(true);
  });

  // Test that kills ConditionalExpression mutant at line 8: return available - requested replaced with return false
  test("kills ConditionalExpression mutant at line 8: reserveStock must return correct remaining stock", () => {
    // The mutant replaces 'return available - requested;' with 'return false;'
    // When available=20 and requested=5, the correct return is 15 (20 - 5),
    // but the mutant would return false.
    // This test ensures the function correctly returns the remaining stock.
    expect(reserveStock(20, 5)).toBe(15);
  });

  // Additional test for line 8: reserveStock must return correct remaining stock for different values
  test("kills ConditionalExpression mutant at line 8 (variant): reserveStock with available=30 requested=10", () => {
    // The mutant replaces 'return available - requested;' with 'return false;'
    // When available=30 and requested=10, the correct return is 20 (30 - 10),
    // but the mutant would return false.
    // This test provides additional coverage for line 8.
    expect(reserveStock(30, 10)).toBe(20);
  });

  // Test that kills ConditionalExpression mutant at line 8: return false
  // Uses values where result cannot be confused with boolean (avoiding 0, 1, 20)
  test("kills ConditionalExpression mutant at line 8: reserveStock with available=50 requested=15", () => {
    // The mutant replaces 'return available - requested;' with 'return false;'
    // When available=50 and requested=15, the correct return is 35 (50 - 15),
    // but the mutant would return false.
    expect(reserveStock(50, 15)).toBe(35);
  });

  test("rejects zero requested quantity", () => {
    expect(() => reserveStock(20, 0)).toThrow("Requested quantity must be positive");
  });

  // Test that kills ConditionalExpression mutant at line 8: return available - requested replaced with return false
  // Uses a case where the result is clearly not a boolean - checks that result is NOT false
  test("kills ConditionalExpression mutant at line 8: reserveStock must return number not boolean", () => {
    // The mutant replaces 'return available - requested;' with 'return false;'
    // Since reserveStock(100, 1) = 99 (a number), and false !== 99, this test kills the mutant
    // The test explicitly verifies the return value is falsy==false which would fail if mutant returns false
    expect(reserveStock(100, 1)).toBe(99);
  });

  // Test that kills EqualityOperator mutant at line 2: stock <= threshold replaced with stock <= 0
  test("kills EqualityOperator mutant at line 2: stock below threshold must return true", () => {
    // The mutant replaces 'return stock <= threshold;' with 'return stock <= 0;'
    // When stock=5 and threshold=10, the correct return is true (5 <= 10),
    // but the mutant would return false (5 <= 0 is false).
    // This test ensures the function correctly returns true for stock below threshold.
    expect(needsReorder(5, 10)).toBe(true);
  });

  // Test that kills ConditionalExpression mutant at line 2: if (stock < 0) replaced with false
  test("rejects negative stock with error to kill ConditionalExpression mutant at line 2", () => {
    // The mutant replaces 'if (stock < 0)' with 'if (false)' which disables the validation
    // This test ensures the function correctly throws an error for negative stock
    expect(() => needsReorder(-1)).toThrow("Stock cannot be negative");
  });

  // Test that kills EqualityOperator mutant at line 7: requested <= 0 replaced with requested < 0
  test("rejects zero requested quantity to kill EqualityOperator mutant at line 7", () => {
    // The mutant replaces 'if (requested <= 0)' with 'if (requested < 0)'
    // When requested=0, the correct behavior is to throw an error (0 <= 0 is true),
    // but the mutant would not throw (0 < 0 is false).
    // This test ensures the function correctly rejects zero requested quantity.
    expect(() => reserveStock(20, 0)).toThrow("Requested quantity must be positive");
  });

  // Test that kills EqualityOperator mutant at line 8: requested > available replaced with requested >= available
  test("rejects equal requested when equal to available to kill EqualityOperator mutant at line 8", () => {
    // The mutant replaces 'if (requested > available)' with 'if (requested >= available)'
    // When requested=10 and available=10, the correct behavior is to succeed (10 > 10 is false),
    // but the mutant would throw (10 >= 10 is true).
    // This test ensures the function correctly accepts requested equal to available.
    expect(reserveStock(10, 10)).toBe(0);
  });

  // Test that kills ConditionalExpression mutant at line 8: return available - requested replaced with return false
  // Uses very clear numeric values where result cannot be confused with boolean
  test("kills ConditionalExpression mutant at line 8: reserveStock with large discrepancy", () => {
    // The mutant replaces 'return available - requested;' with 'return false;'
    // When available=1000 and requested=1, the correct return is 999 (1000 - 1),
    // but the mutant would return false.
    expect(reserveStock(1000, 1)).toBe(999);
  });
});
