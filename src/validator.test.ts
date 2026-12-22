import { isStrongPassword, isValidAge } from "./validator";
describe("validator", () => {
  test("accepts a strong password", () => {
    expect(isStrongPassword("StrongPass1")).toBe(true);
  });
  test("rejects a short password (less than 8 characters)", () => {
    expect(isStrongPassword("Short1")).toBe(false);
  });
  test("single-char password with digit and uppercase must be rejected (kills ConditionalExpression false at line 2)", () => {
    // This test kills the ConditionalExpression mutant at line 2 where 'password.length < 8'
    // is replaced with 'false'. With the mutant, even 1-character passwords would pass
    // the length check and be evaluated. A password like 'A' has uppercase but is only 1 char.
    // The original should return false (fails length check). The mutant would return false anyway
    // since hasNumber=false, but we need a password where the length check makes the difference.
    // Using 'A1' which has both uppercase and digit but is only 2 characters.
    expect(isStrongPassword("A1")).toBe(false);
  });
  test("ConditionalExpression false at line 2: very short password with digit and uppercase must be rejected", () => {
    // This test kills the ConditionalExpression mutant at line 2 where 'password.length < 8'
    // is replaced with 'false'. With the mutant, the length check always returns false,
    // so even 2-character passwords would pass the-length check and be evaluated.
    // A password like 'A1' has both uppercase and digit but is only 2 characters.
    // The original should return false (fails length check). The mutant would return true.
    expect(isStrongPassword("A1")).toBe(false);
  });
  test("ConditionalExpression true mutant at line 5: password with uppercase and digits but length=8 must be accepted (kills 'true' replacement)", () => {
    // This test specifically kills the ConditionalExpression mutant at line 5
    // where 'hasNumber && hasUpper' is replaced with 'true'
    // With the mutant, isStrongPassword always returns true regardless of the condition
    // Testing a password that must be accepted confirms the && logic is preserved
    expect(isStrongPassword("Abcdefg1")).toBe(true);
  });
  test("LogicalOperator: password with only digits (no uppercase) must be rejected (kills '||' replacement)", () => {
    // This test kills the LogicalOperator mutant at line 5 where 'hasNumber && hasUpper'
    // is replaced with 'hasNumber || hasUpper'
    // With '||', a password with only digits would pass (hasNumber=true, hasUpper=false, true||false=true)
    // With '&&', it correctly returns false (hasNumber=true, hasUpper=false, true&&false=false)
    expect(isStrongPassword("12345678")).toBe(false);
  });
  test("accepts a valid adult age", () => {
    expect(isValidAge(25)).toBe(true);
  });
  test("accepts an 8-character strong password", () => {
    expect(isStrongPassword("Abc12345")).toBe(true);
  });
  test("rejects a password with no digits", () => {
    expect(isStrongPassword("Abcdefgh")).toBe(false);
  });
  test("rejects a password with no digits but has uppercase", () => {
    expect(isStrongPassword("ABCDEFGH")).toBe(false);
  });
  test("rejects a password with digits but no uppercase letters", () => {
    expect(isStrongPassword("12345678")).toBe(false);
  });
  test("rejects a non-integer age", () => {
    expect(isValidAge(25.5)).toBe(false);
  });
  test("rejects a negative age", () => {
    expect(isValidAge(-5)).toBe(false);
  });
  test("rejects age 17 (below 18)", () => {
    expect(isValidAge(17)).toBe(false);
  });
  test("rejects age 121 (above 120)", () => {
    expect(isValidAge(121)).toBe(false);
  });
  test("EqualityOperator mutant at line 8 (age >= 18): age 18 must return true to kill mutant", () => {
    // This test specifically kills the EqualityOperator mutant where 'age >= 18'
    // is replaced with 'age > 18'. The mutant would return false for age 18,
    // but the original correctly returns true since 18 is a valid lower boundary.
    expect(isValidAge(18)).toBe(true);
  });
  test("EqualityOperator mutant at line 10 (age <= 120): age 120 must return true to kill mutant", () => {
    // This test specifically kills the EqualityOperator mutant where 'age <= 120'
    // is replaced with 'age < 120'. The mutant would return false for age 120,
    // but the original correctly returns true since 120 is a valid upper boundary.
    expect(isValidAge(120)).toBe(true);
  });
  test("kill ConditionalExpression false at line 9: age 100 must return true (age 100 is valid)", () => {
    // This test kills the ConditionalExpression mutant at line 9
    // where 'return age >= 18 && age <= 120;' is replaced with 'false'.
    // With the mutant, isValidAge(100) would return false instead of true.
    expect(isValidAge(100)).toBe(true);
  });
  // Test to kill ConditionalExpression true mutant at line 10: age range check replaced with 'true'
  test("ConditionalExpression true at line 10 (age range check replaced with 'true'): age 500 must return false", () => {
    // This test kills the ConditionalExpression mutant at line 10
    // where 'return age >= 18 && age <= 120;' is replaced with 'return true'.
    // With the mutant, isValidAge always returns true regardless of input
    // Age 500 is well above 120 and should return false, but the mutant returns true (survives)
    expect(isValidAge(500)).toBe(false);
  });
  test("LogicalOperator: age 10 must return false (kills '||' replacement for '&&' at line 10)", () => {
    // This test kills the LogicalOperator mutant at line 10 where 'age >= 18 && age <= 120'
    // is replaced with 'age >= 18 || age <= 120'
    // With '||', age 10 would pass (10 >= 18 is false, but 10 <= 120 is true, false || true = true)
    // With '&&', it correctly returns false (10 >= 18 is false, false && true = false)
    expect(isValidAge(10)).toBe(false);
  });
  test("EqualityOperator: replaced with 'age < 120' at line 10: age 120 must return true to kill mutant", () => {
    // This test specifically kills the EqualityOperator mutant where 'age <= 120'
    // is replaced with 'age < 120'. The mutant would return false for age 120,
    // but the original correctly returns true since 120 is a valid upper boundary.
    expect(isValidAge(120)).toBe(true);
  });

  test("ConditionalExpression true at line 5 (hasNumber && hasUpper replaced with 'true'): password with only uppercase must be rejected", () => {
    // This test kills the ConditionalExpression mutant at line 5
    // where 'hasNumber && hasUpper' is replaced with 'true'
    // With the mutant, isStrongPassword always returns true
    // Testing a password with uppercase but NO digit - original returns false, mutant returns true
    expect(isStrongPassword("ABCDEFGH")).toBe(false);
  });

  test("EqualityOperator: replaced with 'age > 18' at line 10: age 18 must return true to kill mutant", () => {
    // This test specifically kills the EqualityOperator mutant where the entire expression
    // 'age >= 18 && age <= 120' is replaced with 'age > 18'.
    // With the mutant, isValidAge(18) would return false (18 > 18 = false),
    // but the original correctly returns true (18 >= 18 && 18 <= 120 = true).
    expect(isValidAge(18)).toBe(true);
  });
  test("ConditionalExpression true mutant at line 10 (replaced with 'true'): age below 18 must return false", () => {
    // This test specifically kills the ConditionalExpression mutant at line 10
    // where 'return age >= 18 && age <= 120;' is replaced with 'return true'.
    // With the mutant, isValidAge always returns true regardless of input.
    // Age 5 is below 18 and should return false, but the mutant returns true (survives without this test).
    expect(isValidAge(5)).toBe(false);
  });

  test("kill ConditionalExpression false at line 9 (return replaced with false): age 50 must return true", () => {
    // This test kills the ConditionalExpression mutant at line 9
    // where 'return age >= 18 && age <= 120;' is replaced with 'return false'.
    // With the mutant, isValidAge always returns false.
    // Testing age 50 (valid age) returns true kills this mutant.
    expect(isValidAge(50)).toBe(true);
  });

  test("kill ConditionalExpression false at line 9 with age 25 (must return true, mutant returns false)", () => {
    // This test kills the ConditionalExpression mutant at line 9
    // where 'return age >= 18 && age <= 120;' is replaced with 'return false'.
    // Age 25 is within range [18, 120], so original returns true, mutant returns false.
    expect(isValidAge(25)).toBe(true);
  });
});
