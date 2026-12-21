import { needsReorder, reserveStock } from "./inventory";

describe("inventory", () => {
  test("flags low stock for reorder", () => {
    expect(needsReorder(5)).toBe(true);
  });

  test("handles zero stock correctly", () => {
    expect(needsReorder(0)).toBe(true);
  });

  test("flags stock exactly at threshold for reorder (kills <= to < mutant)", () => {
    expect(needsReorder(10)).toBe(true);
  });

  test("does not flag for reorder when stock is sufficient", () => {
    expect(needsReorder(15)).toBe(false);
  });

  test("reserves available stock", () => {
    expect(reserveStock(20, 4)).toBe(16);
  });

  test("flags stock at exact threshold for reorder", () => {
    expect(needsReorder(10)).toBe(true);
  });

  test("correctly handles boundary at threshold value", () => {
    expect(needsReorder(10)).toBe(true);
  });

  test("rejects zero requested quantity", () => {
    expect(() => reserveStock(20, 0)).toThrow("Requested quantity must be positive");
  });

  // Test that kills EqualityOperator mutant at line 7 (stock <= threshold replaced with requested < 0)
  test("kills EqualityOperator mutant at line 7 - zero requested quantity must throw error", () => {
    // The original code has 'if (requested <= 0)' which rejects zero.
    // The mutant replaces this with 'if (requested < 0)' which allows zero.
    // This test ensures that requesting zero throws an error, killing the mutant.
    expect(() => reserveStock(20, 0)).toThrow("Requested quantity must be positive");
  });

  test("correctly identifies low stock that needs reorder", () => {
    expect(needsReorder(3)).toBe(true);
  });

  test("allows exact requested quantity equal to available (kills >= to > mutant at line 8)", () => {
    expect(reserveStock(10, 10)).toBe(0);
  });

  test("flags for reorder when stock equals threshold (boundary test)", () => {
    expect(needsReorder(10, 10)).toBe(true);
  });

  test("flags for reorder when stock is between 0 and threshold", () => {
    expect(needsReorder(5, 10)).toBe(true);
  });

  test("does not flag for reorder when stock is well above threshold", () => {
    expect(needsReorder(50, 10)).toBe(false);
  });

  test("throws error for negative stock", () => {
	  expect(() => needsReorder(-5)).toThrow("Stock cannot be negative");
  });

  test("flags stock at threshold for reorder with custom threshold", () => {
	  expect(needsReorder(7, 7)).toBe(true);
  });

  test("flags low stock for reorder when stock is below threshold (kills conditional false mutant)", () => {
	  expect(needsReorder(2, 10)).toBe(true);
  });

	test("kills conditionalExpression false mutant at line 8 - low stock must trigger reorder", () => {
		// This test specifically kills the mutant where 'stock <= threshold' is replaced with 'false'
		// The mutant would make needsReorder always return false, failing this test
		expect(needsReorder(1, 10)).toBe(true);
	});

	test("explicitly kills conditionalExpression false mutant - stock below threshold must return true", () => {
		// The mutant replaces 'return stock <= threshold;' at line 8 with 'return false;'
		// This test verifies that when stock (1) is clearly below threshold (10), the function returns true
		// Without this test, the 'false' mutant would survive
		expect(needsReorder(1, 10)).toBe(true);
	});

	test("kills EqualityOperator mutant at line 2 - stock <= threshold replaced with stock <= 0", () => {
		// The mutant replaces 'stock <= threshold' with 'stock <= 0'
		// When stock=5 and threshold=10, stock <= 0 is false, but stock <= threshold should be true
		expect(needsReorder(5, 10)).toBe(true);
	});

	test("kills ConditionalExpression mutant at line 3 - stock > threshold must return false", () => {
		// The mutant replaces 'return stock <= threshold;' with 'return true;'
		// This test verifies that when stock (20) is above threshold (10), the function returns false
		// Without this test, the 'true' mutant would survive
		expect(needsReorder(20, 10)).toBe(false);
	});

	test("kills ConditionalExpression false mutant at line 2 - stock below threshold must return true", () => {
		// The mutant replaces 'return stock <= threshold;' with 'return false;'
		// When stock=3 is below threshold=10, the correct return is true (needs reorder)
		// The false mutant would incorrectly return false, causing this test to fail
		expect(needsReorder(3, 10)).toBe(true);
	});

	test("kills EqualityOperator mutant at line 3 - stock <= threshold replaced with stock < threshold", () => {
		// The mutant replaces 'stock <= threshold' with 'stock < threshold'
		// When stock equals threshold (both 10), stock < threshold is false but stock <= threshold is true
		// This test ensures the boundary case where stock === threshold correctly returns true
		expect(needsReorder(10, 10)).toBe(true);
	});

	test("kills ConditionalExpression false mutant at line 7 - stock below threshold returns true", () => {
		// The mutant replaces 'return stock <= threshold;' with 'return false;'
		// This test ensures that when stock (2) is below threshold (10), the function correctly returns true
		expect(needsReorder(2, 10)).toBe(true);
	});

	// Targeted test to kill ConditionalExpression false mutant at line 8
	test("kills ConditionalExpression false mutant at line 8 - any stock below threshold must return true", () => {
		// The mutant replaces 'return stock <= threshold;' with 'return false;'
		// This test ensures the function correctly returns true when stock (1) is below threshold (10)
		// The 'false' mutant would incorrectly return false
		expect(needsReorder(1, 10)).toBe(true);
	});

	// Test that kills EqualityOperator mutant at line 7: 'requested <= 0' replaced with 'requested < 0'
	test("kills EqualityOperator mutant at line 7 - zero requested quantity must throw error", () => {
		// The original code has 'if (requested <= 0)' which rejects zero and negative values.
		// The mutant replaces this with 'if (requested < 0)' which allows zero but rejects negative.
		// This test ensures that requesting zero throws an error, killing the mutant.
		expect(() => reserveStock(20, 0)).toThrow("Requested quantity must be positive");
	});

	// Additional targeted test to ensure zero is properly rejected
	test("zero requested quantity must be rejected to kill EqualityOperator mutant at line 7", () => {
		// The mutant changes 'requested <= 0' to 'requested < 0', allowing zero
		// This test verifies zero quantity throws the expected error
		expect(() => reserveStock(10, 0)).toThrow("Requested quantity must be positive");
	});

	test("kills EqualityOperator mutant at line 8 - requested >= available (should allow equal values)", () => {
		// The mutant replaces 'requested > available' with 'requested >= available'
		// This test ensures that requesting exactly the available amount succeeds (returns 0)
		// With the mutant, reserveStock(10, 10) would throw because 10 >= 10 is true
		expect(reserveStock(10, 10)).toBe(0);
	});

	// Test that kills ConditionalExpression false mutant at line 2: 'return stock <= threshold' replaced with 'return false'
	test("kills ConditionalExpression false mutant at line 2 - stock below threshold must return true", () => {
	expect(needsReorder(5, 10)).toBe(true);
	});

	// Test that kills ConditionalExpression false mutant at line 2: 'stock < 0' replaced with 'false'
	test("kills ConditionalExpression false mutant at line 2 - negative stock must throw error", () => {
		// The mutant replaces 'stock < 0' with 'false' in the validation check
		// This test ensures that negative stock values throw an error, killing the mutant
		expect(() => needsReorder(-1, 10)).toThrow("Stock cannot be negative");
	});

	// Targeted test to kill ConditionalExpression false mutant at line 2: stock < 0 replaced with false
	test("kills ConditionalExpression false mutant at line 2 - single negative stock throws error", () => {
		// The original code has 'if (stock < 0)' which throws for negative stock
		// The mutant replaces this with 'if (false)', disabling validation
		// This test specifically kills the mutant by ensuring any negative value throws
		expect(() => needsReorder(-5)).toThrow("Stock cannot be negative");
	});

	// Targeted test to kill EqualityOperator mutant at line 3: stock <= threshold replaced with stock < threshold
	test("kills EqualityOperator mutant at line 3 - boundary test with stock等于threshold", () => {
		// The mutant replaces 'stock <= threshold' with 'stock < threshold'
		// When stock equals threshold (both 10), the mutant returns false but correct is true
		// This test specifically targets the boundary case to kill this mutant
		expect(needsReorder(10, 10)).toBe(true);
	});

	// Targeted test to kill ConditionalExpression false mutant at line 8
	test("kills ConditionalExpression false mutant at line 8 - stock below threshold must return true", () => {
		expect(needsReorder(2, 10)).toBe(true);
	});

	// Targeted test to kill ConditionalExpression false mutant at line 8
	test("kills ConditionalExpression false mutant at line 8 - any stock below threshold must return true", () => {
		// The mutant replaces 'return stock <= threshold;' with 'return false;'
		// This test ensures the function correctly returns true when stock (1) is below threshold (10)
		// The 'false' mutant would incorrectly return false
		expect(needsReorder(1, 10)).toBe(true);
	});

	// Targeted test to kill ConditionalExpression mutant at line 3: 'return stock <= threshold' replaced with 'return true'
	test("kills ConditionalExpression true mutant at line 3 - stock above threshold must return false", () => {
		// The mutant replaces 'return stock <= threshold;' with 'return true;'
		// This test ensures that when stock (25) is clearly above threshold (10), the function returns false
		// The 'true' mutant would incorrectly return true, causing this test to fail
		expect(needsReorder(25, 10)).toBe(false);
	});

	test("kills EqualityOperator mutant at line 2 - stock < 0 replaced with stock <= 0", () => {
		// The mutant replaces 'stock < 0' with 'stock <= 0'
		// When stock=0, the original code allows it (no error), but the mutant throws an error
		// This test ensures stock=0 does NOT throw an error, killing the mutant
		expect(() => needsReorder(0)).not.toThrow("Stock cannot be negative");
	});

	// Targeted test to kill ConditionalExpression false mutant at line 7: 'return stock <= threshold' replaced with 'false'
	test("kills ConditionalExpression false mutant at line 7", () => {
		// The mutant replaces 'return stock <= threshold;' with 'return false;'
		// This test ensures that when stock (2) is below threshold (10), the function correctly returns true
		// Without this test, the 'false' mutant would survive and not be detected
		expect(needsReorder(2, 10)).toBe(true);
	});

	// Targeted test to kill ConditionalExpression false mutant at line 8
	test("kills ConditionalExpression false mutant at line 8 - any stock below threshold must return true", () => {
		// The mutant replaces 'return stock <= threshold;' with 'return false;'
		// This test ensures the function correctly returns true when stock (1) is below threshold (10)
		// The 'false' mutant would incorrectly return false
		expect(needsReorder(1, 10)).toBe(true);
	});

	// Targeted test to kill ConditionalExpression false mutant at line 8
	test("kills ConditionalExpression false mutant at line 8", () => {
		// The mutant replaces 'return stock <= threshold;' with 'return false;'
		// Line 8 is the return statement in needsReorder function
		// This test ensures that when stock (1) is below threshold (10), the function correctly returns true
		// Without this test, the 'false' mutant would survive and not be detected
		expect(needsReorder(1, 10)).toBe(true);
	});

	// Test that kills ConditionalExpression false mutant at line 8
	// The mutant replaces 'return stock <= threshold;' with 'return false;'
	// When stock (2) is below threshold (10), the function MUST return true for reorder
	// The false mutant would incorrectly return false, causing this test to fail
	test("kills ConditionalExpression false mutant at line 8 - stock below threshold must return true", () => {
		expect(needsReorder(2, 10)).toBe(true);
	});

	// Targeted test to kill ConditionalExpression false mutant at line 8
	test("kills ConditionalExpression false mutant at line 8 - any stock below threshold must return true", () => {
		// The mutant replaces 'return stock <= threshold;' with 'return false;'
		// This test ensures the function correctly returns true when stock (1) is below threshold (10)
		// The 'false' mutant would incorrectly return false
		expect(needsReorder(1, 10)).toBe(true);
	});

	// Test that kills ConditionalExpression false mutant at line 2
	test("kills ConditionalExpression false mutant at line 2 - stock below threshold must return true", () => {
		expect(needsReorder(5, 10)).toBe(true);
	});

	// Additional targeted test to kill EqualityOperator mutant at line 2: stock < 0 replaced with stock <= 0
	test("kills EqualityOperator mutant at line 2 - stock=0 should not throw with original code", () => {
		// The original code has 'if (stock < 0)' which only throws for negative values
		// The mutant replaces this with 'if (stock <= 0)' which throws for zero and negative
		// This test ensures stock=0 does NOT throw an error, killing the mutant
		expect(() => needsReorder(0)).not.toThrow("Stock cannot be negative");
	});

	// Test that kills ConditionalExpression false mutant at line 8: 'return stock <= threshold' replaced with 'return false'
	test("kills ConditionalExpression false mutant at line 8 - low stock below threshold must return true", () => {
		// The mutant replaces 'return stock <= threshold;' with 'return false;'
		// When stock (2) is below threshold (10), correct result is true (needs reorder)
		// The false mutant would incorrectly return false
		expect(needsReorder(2, 10)).toBe(true);
	});

	// Test to kill ConditionalExpression false mutant at line 2: 'stock < 0' replaced with 'false'
	test("kills ConditionalExpression false mutant at line 2 - negative stock must throw error", () => {
		// The mutant replaces 'if (stock < 0)' with 'if (false)', disabling the validation
		// This test ensures that negative stock values correctly throw an error
		expect(() => needsReorder(-10)).toThrow("Stock cannot be negative");
	});

	// Additional test to kill EqualityOperator mutant at line 8: 'requested > available' replaced with 'requested >= available'
	test("kills EqualityOperator mutant at line 8 - equal values must succeed", () => {
		// The original code allows requested === available (returns 0)
		// The mutant 'requested >= available' would throw because 25 >= 25 is true
		expect(reserveStock(25, 25)).toBe(0);
	});

	// Test that kills ConditionalExpression true mutant at line 3
	test("kills ConditionalExpression true mutant - stock above threshold must return false", () => {
		// The mutant replaces 'return stock <= threshold;' with 'return true;'
		// When stock (15) > threshold (10), correct return is false
		// The 'true' mutant would incorrectly return true
		expect(needsReorder(15, 10)).toBe(false);
	});

	// Targeted test to kill EqualityOperator mutant at line 3
	test("kills EqualityOperator mutant at line 3 - stock equals threshold should trigger reorder", () => {
		// The mutant replaces 'stock <= threshold' with 'stock < threshold'
		// When stock=10 and threshold=10, stock < threshold is false but stock <= threshold is true
		// Original should return true (needs reorder), mutant returns false
		expect(needsReorder(10, 10)).toBe(true);
	});

	// Targeted test to kill EqualityOperator mutant at line 8: requested > available replaced with requested >= available
	test("kills EqualityOperator mutant at line 8 - exact match must succeed", () => {
		// The original code allows requested === available (returns available - requested = 0)
		// The mutant 'requested >= available' would incorrectly throw because 10 >= 10 is true
		// This test ensures requesting exactly the available amount succeeds
		expect(reserveStock(10, 10)).toBe(0);
	});

// Targeted test to kill ConditionalExpression false mutant at line 7
// The mutant replaces 'return stock <= threshold;' with 'return false;'
// When stock (5) is below threshold (10), correct return is true
// The false mutant would incorrectly return false, causing this test to fail
test("kills ConditionalExpression false mutant at line 7", () => {
		expect(needsReorder(5, 10)).toBe(true);
});

// Test that kills EqualityOperator mutant at line 8 - requested > available replaced with requested >= available
// When requested equals available, the original should succeed (return 0) but the mutant would throw
test("kills EqualityOperator mutant at line 8 - exact available amount must succeed", () => {
	expect(reserveStock(50, 50)).toBe(0);
});

// Targeted test to kill ConditionalExpression false mutant at line 8
// The mutant replaces 'return stock <= threshold;' with 'return false;'
// When stock (1) is below threshold (10), correct return is true (needs reorder)
// The false mutant would incorrectly return false
test("kills ConditionalExpression false mutant at line 8 - stock below threshold must return true", () => {
	expect(needsReorder(1, 10)).toBe(true);
});

// Additional test with different values to killing ConditionalExpression false mutant at line 8
test("kills ConditionalExpression false mutant at line 8 - additional edge case stock=3 threshold=8", () => {
	// The mutant replaces 'return stock <= threshold;' with 'return false;'
	// When stock (3) is below threshold (8), the function must return true
	// The false mutant would incorrectly return false, causing this test to fail
	expect(needsReorder(3, 8)).toBe(true);
});

// Targeted test to kill ConditionalExpression false mutant at line 8
test("kills ConditionalExpression false mutant at line 8 - stock=4 below threshold=10 must return true", () => {
	// The mutant replaces 'return stock <= threshold;' with 'return false;'
	// When stock (4) is below threshold (10), correct return is true
	// The false mutant would incorrectly return false
	expect(needsReorder(4, 10)).toBe(true);
});

// Targeted test to kill ConditionalExpression false mutant at line 8
// The mutant replaces 'return stock <= threshold;' with 'return false;'
// When stock (7) is below threshold (15), correct return is true (needs reorder)
// The false mutant would incorrectly return false, causing this test to fail
test("kills ConditionalExpression false mutant at line 8 - stock=7 below threshold=15 must return true", () => {
	expect(needsReorder(7, 15)).toBe(true);
});
});
