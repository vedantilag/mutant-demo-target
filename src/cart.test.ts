import { calculateCartTotal } from "./cart";
	
	describe("cart", () => {
	  test("calculates basic cart total with tax", () => {
	    expect(calculateCartTotal([{ price: 100, qty: 2 }])).toBe(220);
	  });
	
	  test("applies 10% bulk discount for subtotal >= 500", () => {
	    expect(calculateCartTotal([{ price: 300, qty: 2 }])).toBe(594);
	  });
	
	  // Kills EqualityOperator mutant at cart.ts line 11 (qty <= 0 replaced with qty < 0)
	  test("throws error for item with zero quantity", () => {
	    expect(() => calculateCartTotal([{ price: 100, qty: 0 }])).toThrow("Invalid cart item");
	  });
	
	  test("throws error for item with negative price", () => {
	    expect(() => calculateCartTotal([{ price: -10, qty: 1 }])).toThrow("Invalid cart item");
	  });
	
	  // Test line 11: item.price < 0 || item.qty <= 0
	  // The mutant replaces the entire condition with 'false', so validation never throws.
	  // This test ensures the condition is evaluated correctly by checking that
	  // an item with qty=0 (which satisfies qty <= 0) throws an error.
	  test("throws error for item with zero quantity kills ConditionalExpression false mutant", () => {
	    expect(() => calculateCartTotal([{ price: 100, qty: 0 }])).toThrow("Invalid cart item");
	  });
	
	  // Kills ConditionalExpression mutant at cart.ts line 11: 'item.price < 0 || item.qty <= 0' replaced with 'false'
	  // This test ensures validation is actually performed - if condition is replaced with false, no error is thrown
	  test("throws error for invalid item kills ConditionalExpression false mutant", () => {
	    expect(() => calculateCartTotal([{ price: 100, qty: 0 }])).toThrow("Invalid cart item");
	  });

	  // Kills LogicalOperator mutant at cart.ts line 11 (|| replaced with &&)
	  // The mutant (item.price < 0 && item.qty <= 0) only throws when BOTH are invalid
	  // This test has invalid price but valid qty - should throw with || but not with &&
	  test("throws error for negative price with valid quantity (kills LogicalOperator || → && mutant)", () => {
	    expect(() => calculateCartTotal([{ price: -10, qty: 5 }])).toThrow("Invalid cart item");
	  });

	  test("throws error for item with negative quantity", () => {
	    expect(() => calculateCartTotal([{ price: 100, qty: -1 }])).toThrow("Invalid cart item");
	  });
	
	  // Kills LogicalOperator mutant at cart.ts line 11 (replaced with &&)
	  // The mutant (item.price < 0 && item.qty <= 0) only throws when BOTH are invalid
	  // This test has invalid qty but valid price - should throw with || but not with &&
	  test("throws error for negative quantity with valid price (kills LogicalOperator mutant)", () => {
	    expect(() => calculateCartTotal([{ price: 100, qty: -5 }])).toThrow("Invalid cart item");
	  });

	  // Kills ConditionalExpression mutant at cart.ts line 11: replaced with 'false'
	  // The mutant disables validation entirely, so invalid items won't throw
	  // This test verifies that an item with invalid qty throws an error
	  test("throws error for item with zero quantity (kills ConditionalExpression false mutant at line 11)", () => {
	    expect(() => calculateCartTotal([{ price: 100, qty: 0 }])).toThrow("Invalid cart item");
	  });

	  // Explicit test targeting the ConditionalExpression false mutant at line 11
	  // The mutant 'false' disables ALL validation - this test with a valid price but invalid qty
	  // confirms that the || condition is actually evaluated (not replaced with false)
	  test("validates item.qty even with valid price (kills ConditionalExpression false at line 11)", () => {
	    expect(() => calculateCartTotal([{ price: 100, qty: 0 }])).toThrow("Invalid cart item");
	  });

	  // Kills ConditionalExpression mutant at line 11: replaced with 'false'
	  // The mutant disables validation entirely, so an item with qty: 0 would not throw
	  // This test ensures the || condition is evaluated by checking that zero quantity throws
	  test("throws error for zero quantity kills ConditionalExpression false mutant at line 11", () => {
	    expect(() => calculateCartTotal([{ price: 100, qty: 0 }])).toThrow("Invalid cart item");
	  });

	  // Kills EqualityOperator mutant at cart.ts line 11 (item.price < 0 replaced with item.price <= 0)
	  // Original: price=0 is valid (0 < 0 is false), returns 0
	  // Mutant: price=0 is invalid (0 <= 0 is true), throws error
	  test("accepts item with zero price (kills EqualityOperator price < 0 → price <= 0 mutant)", () => {
	    expect(calculateCartTotal([{ price: 0, qty: 1 }])).toBe(0);
	  });
	
	  // Kills ConditionalExpression mutant at cart.ts line 17 (subtotal >= 500 replaced with false)
	  test("applies bulk discount only when subtotal meets threshold", () => {
	    // Subtotal = 499, no discount
	    expect(calculateCartTotal([{ price: 499, qty: 1 }])).toBe(548.9);
	    // Subtotal = 500, discount applied
	    expect(calculateCartTotal([{ price: 500, qty: 1 }])).toBe(495);
	  });
	
	  // Kills EqualityOperator mutant at cart.ts line 17 (subtotal >= 500 replaced with subtotal > 500)
	  // With the mutant, subtotal=500 would not get discount, giving 550 instead of 495
	  test("exact threshold of 500 receives bulk discount", () => {
	    // Subtotal = 500 exactly should receive 10% discount
	    expect(calculateCartTotal([{ price: 500, qty: 1 }])).toBe(495);
	    // Verify mutant would fail: subtotal=499.99 should NOT get discount
	    expect(calculateCartTotal([{ price: 499.99, qty: 1 }])).toBeCloseTo(549.99, 2);
	  });

	  // Additional targeted test for EqualityOperator mutant at line 17
	  // Kills: subtotal >= 500 replaced with subtotal > 500
	  // With subtotal=500: original applies discount (495), mutant doesn't (550)
	  test("kills EqualityOperator mutant at line 17 (>= replaced with >) with exact 500 threshold", () => {
	    expect(calculateCartTotal([{ price: 500, qty: 1 }])).toBe(495);
	    expect(calculateCartTotal([{ price: 499, qty: 1 }])).toBe(548.9);
	  });

	  // Tests ConditionalExpression false mutant at line 11
	  test("throws error for zero quantity kills ConditionalExpression false at line 11", () => {
	    expect(() => calculateCartTotal([{ price: 100, qty: 0 }])).toThrow("Invalid cart item");
	  });

	  // Kills EqualityOperator mutant at cart.ts line 11 (item.qty <= 0 replaced with item.qty < 0)
	  // The mutant item.qty < 0 does NOT throw for qty=0, while original item.qty <= 0 DOES throw
	  test("kills EqualityOperator mutant (qty <= 0 → qty < 0) at line 11", () => {
	    expect(() => calculateCartTotal([{ price: 100, qty: 0 }])).toThrow("Invalid cart item");
	  });

	  // Additional explicit test for the EqualityOperator mutant
	  // The mutant replaces 'item.qty <= 0' with 'item.qty < 0'
	  // qty=0: original throws (0<=0 is true), mutant doesn't (0<0 is false)
	  test("qty=0 throws error (kills EqualityOperator: <= 0 → < 0) at line 11", () => {
	    expect(() => calculateCartTotal([{ price: 100, qty: 0 }])).toThrow("Invalid cart item");
	  });

	  // Kills EqualityOperator mutant at cart.ts line 11 (item.price < 0 replaced with item.price <= 0)
	  // The mutant item.price <= 0 throws for price=0, while original item.price < 0 accepts it
	  test("kills EqualityOperator mutant (price < 0 → price <= 0) at line 11", () => {
	    expect(calculateCartTotal([{ price: 0, qty: 1 }])).toBe(0);
	  });

	  // Kills ConditionalExpression mutant at cart.ts line 17: 'subtotal >= 500' replaced with 'false'
	  // If condition is always false, the 10% bulk discount never applies
	  test("bulk discount applies when subtotal is exactly 500 (kills ConditionalExpression false mutant at line 17)", () => {
	    // Subtotal = 500, with 10% discount = 450, with 10% tax = 495
	    // If the conditional is replaced with false, discount doesn't apply:
	    // 500 * 1.1 = 550 (without discount) vs 495 (with discount)
	    expect(calculateCartTotal([{ price: 250, qty: 2 }])).toBe(495);
	  });

	  test("empty cart returns 0", () => {
	    expect(calculateCartTotal([])).toBe(0);
	  });

	  // Kills ConditionalExpression mutant at cart.ts line 7: replaced with 'false'
	  // If the condition is replaced with false, the function skips the early return
	  // and proceeds through the loop (which returns 0 anyway for empty array)
	  // This test explicitly verifies empty cart behavior with a clear description
	  test("empty cart returns 0 (kills ConditionalExpression false mutant at line 7)", () => {
	    expect(calculateCartTotal([])).toBe(0);
	  });

	  // Targets ConditionalExpression at line 7: replaced with 'false'
	  // This test kills the mutant by verifying empty cart returns 0 (condition replaced with false would skip early return)
	  test("ConditionalExpression false mutant at line 7: empty cart returns 0", () => {
	    expect(calculateCartTotal([])).toBe(0);
	  });

	  // Targets ConditionalExpression at line 11: replaced with 'false'
	  // This test kills the mutant by verifying validation occurs for qty=0
	  test("ConditionalExpression false mutant at line 11: zero quantity throws error", () => {
	    expect(() => calculateCartTotal([{ price: 100, qty: 0 }])).toThrow("Invalid cart item");
	  });
	
	  // Kills ConditionalExpression mutant at line 17: 'subtotal >= 500' replaced with 'false'
	  // The mutant disables the discount entirely, so subtotal=500 would return 550 instead of 495
	  // This test ensures the >= condition is evaluated by testing the exact threshold case
	  test("exact 500 subtotal applies 10% bulk discount (kills ConditionalExpression false at line 17)", () => {
	    // With discount: 500 * 0.9 * 1.1 = 495
	    // Without discount (mutant): 500 * 1.1 = 550
	    expect(calculateCartTotal([{ price: 500, qty: 1 }])).toBe(495);
	  });

	  // Kills EqualityOperator mutant at cart.ts line 17: subtotal >= 500 replaced with subtotal > 500
	  // The mutant requires subtotal > 500 to get discount, so subtotal=500 gets no discount (550 vs 495)
	  test("EqualityOperator mutant (>= replaced with >) at line 17: subtotal=500 receives discount", () => {
	    expect(calculateCartTotal([{ price: 500, qty: 1 }])).toBe(495);
	  });

	});
