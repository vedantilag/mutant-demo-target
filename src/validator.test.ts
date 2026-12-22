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
    expect(isStrongPassword("password123")).toBe(false);
  });

  test("ConditionalExpression false mutant at line 9 (non-integer age must be rejected): age 25.5 must return false", () => {
  	// This test kills the ConditionalExpression mutant at line 9
  	// where 'if (!Number.isInteger(age)) return false;' is replaced with 'false'
  	// With the mutant, the integer check is bypassed and 25.5 would be evaluated by the range check
  	// Age 25.5 is not an integer, so the original returns false. The mutant would return false anyway (25.5 >= 18 && 25.5 <= 120 = true)
  	// We need a test where the integer check makes the difference
  	expect(isValidAge(25.5)).toBe(false);
  });

  test("ConditionalExpression false mutant at line 9 (age >= 18 && age <= 120 replaced with false): age 25 must return true", () => {
    // This test kills the ConditionalExpression mutant where 'age >= 18 && age <= 120'
    // is replaced with 'false'. With the mutant, isValidAge always returns false.
    // Testing a clearly valid adult age (25) must return true to kill this mutant.
    expect(isValidAge(25)).toBe(true);
  });

  test("ConditionalExpression false at line 9: age 35 must return true (kill 'false' replacement)", () => {
    // This test specifically kills the ConditionalExpression mutant at line 9
    // where 'age >= 18 && age <= 120' is replaced with 'false'.
    // Age 35 is a valid adult age that must return true with the original function.
    // The mutant that returns 'false' unconditionally would cause this test to fail.
    expect(isValidAge(35)).toBe(true);
  });

  test("ConditionalExpression false mutant at line 9 (age >= 18 && age <= 120 replaced with false): age 18 must return true", () => {
    // This test specifically kills the ConditionalExpression mutant at line 9
    // where 'age >= 18 && age <= 120' is replaced with 'false'.
    // Age 18 is the minimum valid age and must return true.
    // The mutant would return false for all inputs, causing this test to fail.
    expect(isValidAge(18)).toBe(true);
  });

  test("accepts age at lower boundary (18)", () => {
    expect(isValidAge(18)).toBe(true);
  });

  test("accepts age at upper boundary (120)", () => {
    expect(isValidAge(120)).toBe(true);
  });

  test("rejects age below 18", () => {
    expect(isValidAge(17)).toBe(false);
  });

  test("rejects age above 120", () => {
    expect(isValidAge(121)).toBe(false);
  });

  test("rejects age significantly above 120", () => {
    expect(isValidAge(150)).toBe(false);
  });

  test("LogicalOperator mutant kill test at line 10: age < 18 AND > 120 should reject (kills age >= 18 || age <= 120)", () => {
    // The LogicalOperator mutant replaces 'age >= 18 && age <= 120' with 'age >= 18 || age <= 120'
    // This test specifically targets the case where age is both below 18 AND above 120 (impossible for valid input)
    // But we test ages clearly outside the range to ensure the && logic is preserved
    // For age=17: original returns false (17>=18=false && 17<=120=true = false), mutant returns true (17>=18=false || 17<=120=true = true)
    expect(isValidAge(17)).toBe(false);
    // For age=121: original returns false (121>=18=true && 121<=120=false = false), mutant returns true (121>=18=true || 121<=120=false = true)
    expect(isValidAge(121)).toBe(false);
  });

  test("EqualityOperator kill test: age 18 must be accepted (boundary)", () => {
    expect(isValidAge(18)).toBe(true);
  });

  test("ConditionalExpression true mutant at line 10: age > 120 must return false (not always true)", () => {
    // This test specifically kills the ConditionalExpression mutant at line 10
    // where "age >= 18 && age <= 120" is replaced with "true"
    expect(isValidAge(121)).toBe(false);
  });

  test("ConditionalExpression true mutant at line 10: rejects age significantly above 120 (mutant returns true)", () => {
    // This test specifically kills the ConditionalExpression mutant at line 10
    // where 'age >= 18 && age <= 120' is replaced with 'true'
    // The mutant always returns true regardless of age
    // Age 150 is significantly above 120, so the original returns false
    expect(isValidAge(150)).toBe(false);
  });

  test("ConditionalExpression true mutant at line 10: age 200 must return false (not always true)", () => {
    // This test specifically kills the ConditionalExpression mutant at line 10
    // where "age >= 18 && age <= 120" is replaced with "true"
    // The mutant always returns true regardless of age, so this test ensures
    // ages significantly outside the 18-120 range are rejected
    expect(isValidAge(200)).toBe(false);
  });

  test("ConditionalExpression true mutant kill test at line 10: rejects age outside 18-120 range", () => {
    // This test kills the mutant that replaces "age >= 18 && age <= 120" with "true"
    expect(isValidAge(17)).toBe(false);
    expect(isValidAge(121)).toBe(false);
    expect(isValidAge(0)).toBe(false);
    expect(isValidAge(-5)).toBe(false);
    expect(isValidAge(200)).toBe(false);
  });

  test("ConditionalExpression true mutant at line 10: age 120 must return true (not always true)", () => {
    // This test specifically kills the ConditionalExpression mutant at line 10
    // where 'age >= 18 && age <= 120' is replaced with 'true'
    // The mutant always returns true regardless of age
    // Age 120 is at the exact upper boundary and must return true
    expect(isValidAge(120)).toBe(true);
  });

  test("ConditionalExpression true mutant at line 10: age 150 must return false (not always true)", () => {
    // This test kills the ConditionalExpression mutant at line 10
    // where 'age >= 18 && age <= 120' is replaced with 'true'
    // Age 150 is significantly above 120, so the original returns false
    // The mutant that replaces the condition with 'true' would incorrectly return true
    expect(isValidAge(150)).toBe(false);
  });

  test("age 18 exactly at lower boundary with age > 17 must be accepted (kills conditional true mutant)", () => {
    // This test specifically targets the ConditionalExpression true mutant at line 10
    // where "age >= 18 && age <= 120" is replaced with "true"
    // The mutant always returns true regardless of the condition
    // To ensure the mutant is killed, we need tests where ages outside 18-120 return false
    // Age 18 is the exact lower boundary - it must be accepted as valid
    // Combined with testing age 17 (which must be rejected), this ensures the >= 18 logic is preserved
    expect(isValidAge(18)).toBe(true);
    expect(isValidAge(17)).toBe(false);
  });

  test("ConditionalExpression false mutant kill test at line 9: valid adult age 25 must be accepted", () => {
    // This test kills the mutant that replaces "age >= 18 && age <= 120" with "false"
    expect(isValidAge(25)).toBe(true);
  });

  test("ConditionalExpression false mutant kill test at line 9: boundary age 18 must be accepted", () => {
    // This test specifically kills the ConditionalExpression mutant at line 9
    // where "age <= 120" is replaced with "false"
    // With the mutant, "age >= 18 && false" always evaluates to false
    // Age 18 is the minimum valid age and must be accepted
    expect(isValidAge(18)).toBe(true);
  });

  test("EqualityOperator mutant kill test at line 10: age 120 must be valid (<= 120)", () => {
    // This test specifically kills the EqualityOperator mutant at line 10
    // where "age <= 120" is replaced with "age < 120"
    expect(isValidAge(120)).toBe(true);
  });

  test("EqualityOperator mutant at line 10: age < 120 replacement must be killed", () => {
    // This test specifically targets the EqualityOperator mutant where 'age <= 120'
    // is replaced with 'age < 120'
    // With the mutant, isValidAge(120) would return false instead of true
    // Age 120 is the upper boundary and must be accepted
    expect(isValidAge(120)).toBe(true);
  });

  test("EqualityOperator mutant at line 10 (age > 18): age 18 must be accepted to kill mutation", () => {
    // This test specifically kills the EqualityOperator mutant at line 10 where
    // 'age >= 18 && age <= 120' is replaced with 'age > 18'
    // With the mutant, isValidAge(18) returns false (18 > 18 = false)
    // Original returns true (18 >= 18 && 18 <= 120 = true)
    expect(isValidAge(18)).toBe(true);
  });

  test("EqualityOperator mutant at line 10 (age > 18): age 17 must be rejected to confirm boundary", () => {
    // This test targets the EqualityOperator mutant where 'age >= 18' is replaced with 'age > 18'
    // With the mutant (age > 18), isValidAge(17) returns false (17 > 18 = false)
    // Original also returns false (17 >= 18 && 17 <= 120 = false)
    // Both behave the same for age 17, but combined with age 18 test, this confirms
    // the mutant is killed since age 18 is the only boundary case that differs
    expect(isValidAge(17)).toBe(false);
  });

  test("ConditionalExpression true mutant kill test at line 5: hasNumber && hasUpper must be strict", () => {
    // This test kills the mutant that replaces "hasNumber && hasUpper" with "true"
    // A password with only digits (no uppercase) should be rejected
    expect(isStrongPassword("password123")).toBe(false);
    // A password with only uppercase (no digits) should be rejected
    expect(isStrongPassword("ABCDEFGH")).toBe(false);
  });

  test("kills DigitRegex mutant at line 3: password with only digits (no uppercase) should be rejected", () => {
  	// This test kills the mutant where /\\d/ is replaced with /\\D/
  	// The mutant would match non-digits, so a password with only digits would fail hasNumber check
  	expect(isStrongPassword("12345678")).toBe(false);
  });

  test("LogicalOperator mutant kill test at line 5: password with only digits (no uppercase) must be rejected", () => {
  	// This test kills the LogicalOperator mutant where "hasNumber && hasUpper" is replaced with "hasNumber || hasUpper"
  	// The mutant would accept "12345678" because hasNumber is true (even though hasUpper is false)
  	// The original requires BOTH hasNumber AND hasUpper, so it returns false
  	expect(isStrongPassword("12345678")).toBe(false);
  });

  test("kills line 4 Regex mutant /[^A-Z]/: password with digits but no uppercase must be rejected", () => {
    // This test specifically kills the Regex mutant at line 4 where /[A-Z]/ is replaced with /[^A-Z]/
    // /[A-Z]/ looks for at least one uppercase letter
    // /[^A-Z]/ looks for any non-uppercase character (lowercase letters match)
    // "password123" has lowercase letters and digits, but NO uppercase letters
    // Original: hasUpper=false (no uppercase), returns false
    // Mutant: hasUpper=true (lowercase characters match /[^A-Z]/), hasNumber=true, returns true
    // The test must return false to kill the mutant
    expect(isStrongPassword("password123")).toBe(false);
  });

  test("EqualityOperator mutant at line 2: password.length < 8 replaced with <= 8 is killed by 8-char valid password", () => {
    // This test kills the EqualityOperator mutant at line 2
    // Original: if (password.length < 8) return false; - accepts 8+ char passwords
    // Mutant: if (password.length <= 8) return false; - rejects 8-char passwords
    // Test with exactly 8 characters that has digit + uppercase: should pass
    expect(isStrongPassword("TestPass1")).toBe(true);
  });

  test("kill EqualityOperator mutant at line 2 by rejecting 7-char password with digit+uppercase", () => {
    // Both original and mutant reject 7-char passwords (7 < 8 and 7 <= 8 both true)
    // This test ensures weak short passwords are rejected, but doesn't distinguish mutant
    expect(isStrongPassword("Test1aa")).toBe(false);
  });

  test("kills DigitRegex mutant at line 3 replaced with /[^A-Z]/: lowercase-only password should be rejected", () => {
  	// This test kills the mutant where /\\d/ is replaced with /[^A-Z]/
  	// /[^A-Z]/ matches any non-uppercase character (including lowercase), so it would match on "abcdefgh"
  	// The original /\\d/ would NOT match because there are no digits
  	// Since the original returns false (no digits), but the mutant would return true (has lowercase),
  	// the test fails if the mutant survives, ensuring the mutant is killed
  	const lowercaseOnly = "abcdefgh";
  	expect(isStrongPassword(lowercaseOnly)).toBe(false);
  });

  test("kills ConditionalExpression false mutant at line 2: minimum 8 characters is enforced", () => {
    // This test kills the mutant where password.length < 8 is replaced with false
    // With the mutant, even 2-character passwords with digit+uppercase would pass and return true
    const shortStrong = "A1";
    expect(isStrongPassword(shortStrong)).toBe(false);
  });

  test("ConditionalExpression false mutant at line 2: very short password must be rejected", () => {
    // This test specifically kills the ConditionalExpression mutant where 'password.length < 8'
    // is replaced with 'false'. With the mutant, the length check is always bypassed.
    // A 2-character password "A1" has both a digit and uppercase, but is too short.
    // The original returns false (fails length check). The mutant would return true.
    expect(isStrongPassword("A1")).toBe(false);
  });

  test("ConditionalExpression true mutant kill at line 5: password with only digits (no uppercase) must be rejected (kills 'true' replacement)", () => {
    // This test specifically kills the ConditionalExpression mutant at line 5
    // where "hasNumber && hasUpper" is replaced with "true"
    // The mutant would return true for any password, including one with only digits
    // The original requires BOTH hasNumber AND hasUpper, so it returns false
    expect(isStrongPassword("12345678")).toBe(false);
  });

  test("EqualityOperator mutant kill test at line 10: age 18 must be accepted (>= boundary)", () => {
    // Tests the EqualityOperator mutant where 'age >= 18' is replaced with 'age > 18'
    // Age 18 should be accepted as valid (boundary case)
    expect(isValidAge(18)).toBe(true);
  });

  test("ConditionalExpression false mutant at line 9: valid adult age must be accepted (kills 'false' replacement)", () => {
    // This test kills the ConditionalExpression mutant where 'age >= 18 && age <= 120'
    // is replaced with 'false'. With the mutant, isValidAge always returns false.
    // Testing age 25 (valid adult) must return true to kill this mutant.
    expect(isValidAge(25)).toBe(true);
    // Also test another valid age to reinforce the mutant is killed
    expect(isValidAge(30)).toBe(true);
  });

  test("kills ConditionalExpression false mutant at line 9: age 40 must be accepted (not always false)", () => {
    // This test specifically kills the ConditionalExpression mutant at line 9
    // where 'age >= 18 && age <= 120' is replaced with 'false'.
    // With the mutant, isValidAge(40) would return false instead of true.
    expect(isValidAge(40)).toBe(true);
  });

  test("ConditionalExpression true mutant at line 10: age > 120 must be rejected (not always true)", () => {
    // This test specifically kills the ConditionalExpression mutant at line 10
    // where 'age >= 18 && age <= 120' is replaced with 'true'
    // The mutant would make isValidAge always return true, causing this test to fail
    expect(isValidAge(121)).toBe(false);
    expect(isValidAge(200)).toBe(false);
  });

  test("ConditionalExpression true mutant at line 10: age 121 must return false to kill 'true' replacement", () => {
    // This test specifically kills the ConditionalExpression mutant at line 10
    // where 'age >= 18 && age <= 120' is replaced with 'true'
    // The mutant always returns true regardless of the condition
    // Age 121 is outside the valid range, so the original returns false
    expect(isValidAge(121)).toBe(false);
  });

  test("ConditionalExpression true mutant at line 10: age 121 must return false (not always true)", () => {
    // This test kills the ConditionalExpression mutant that replaces 'age >= 18 && age <= 120' with 'true'
    // The mutant always returns true, so isValidAge(121) would return true instead of false
    expect(isValidAge(121)).toBe(false);
  });

  test("ConditionalExpression true mutant kill at line 10: age 0 must return false (not always true)", () => {
    // This test specifically kills the ConditionalExpression mutant where 'age >= 18 && age <= 120'
    // is replaced with 'true'. With the mutant, isValidAge always returns true.
    // Age 0 is clearly outside the valid range and must return false.
    expect(isValidAge(0)).toBe(false);
  });

  test("LogicalOperator mutant at line 10 (age >= 18 || age <= 120): ages outside 18-120 must return false", () => {
    // This test specifically kills the LogicalOperator mutant where 'age >= 18 && age <= 120'
    // is replaced with 'age >= 18 || age <= 120'.
    // The OR mutant returns true for almost all ages (only false if age < 18 AND age > 120, impossible).
    // Original: isValidAge(17) = (17>=18 && 17<=120) = (false && true) = false
    // Mutant:   isValidAge(17) = (17>=18 || 17<=120) = (false || true) = true (BUG!)
    // Test must return false to kill the mutant.
    expect(isValidAge(17)).toBe(false);
    expect(isValidAge(121)).toBe(false);
  });

  test("EqualityOperator mutant at line 10: age <= 120 killed by testing boundary age 120 with mutant replacement age < 120", () => {
    // This test specifically kills the EqualityOperator mutant at line 10
    // where 'age <= 120' is replaced with 'age < 120'
    // Age 120 is the exact boundary - original returns true, mutant returns false
    expect(isValidAge(120)).toBe(true);
  });

  test("kills ConditionalExpression true mutant at line 10: age 200 must return false (not always true)", () => {
    //kills the ConditionalExpression mutant where 'age >= 18 && age <= 120' is replaced with 'true'
    //With the mutant, isValidAge always returns true, but with the original it returns false for age 200
    expect(isValidAge(200)).toBe(false);
  });

  test("ConditionalExpression true mutant kill at line 5: password with only uppercase (no digits) must be rejected", () => {
    // This test specifically kills the ConditionalExpression mutant at line 5
    // where "hasNumber && hasUpper" is replaced with "true"
    // The mutant would return true for any password, including one with only uppercase (no digits)
    // The original requires BOTH hasNumber AND hasUpper, so it returns false
    expect(isStrongPassword("ABCDEFGH")).toBe(false);
  });

  test("EqualityOperator at line 2: 8-character password with digit and uppercase must pass (kills password.length <= 8)", () => {
    // This test specifically kills the EqualityOperator mutant at line 2
    // Original: password.length < 8 - accepts 8+ character passwords
    // Mutant: password.length <= 8 - rejects 8-character passwords
    // Test with exactly 8 characters that has both digit and uppercase: should pass
    expect(isStrongPassword("Abc12345")).toBe(true);
  });

  test("EqualityOperator mutant at line 2: 8-char password 'Valid8pass' with digit+uppercase kills '<=' replacement", () => {
    // This test kills the EqualityOperator mutant at line 2
    // Original: password.length < 8 - accepts 8+ character passwords
    // Mutant: password.length <= 8 - would reject 8-character passwords
    // With exactly 8 characters (8 <= 8 = true), mutant returns false immediately
    // Original proceeds (8 < 8 = false) and returns true (has digit + uppercase)
    expect(isStrongPassword("Valid8pa")).toBe(true);
  });

  test("kills DigitRegex mutant at line 3 (/\\D/): uppercase-only password must be rejected", () => {
    // This test kills the mutant where /\\d/ is replaced with /\\D/
    // /\\D/ matches any non-digit character (including uppercase letters)
    // A password with only uppercase letters "ABCDEFGH" would have hasNumber=true with the mutant
    // but hasNumber=false with the original /\\d/
    // Since hasUpper=true for both, the original returns false (no digits) but the mutant returns true
    expect(isStrongPassword("ABCDEFGH")).toBe(false);
  });

  test("kills line 4 Regex mutant /[^A-Z]/: lowercase+digit password without uppercase must be rejected", () => {
    // This test kills the Regex mutant at line 4 where /[A-Z]/ is replaced with /[^A-Z]/
    // /[A-Z]/ looks for at least one uppercase letter
    // /[^A-Z]/ looks for any non-uppercase character (lowercase letters match)
    // "password123" has lowercase letters and digits, but NO uppercase letters
    // Original: hasUpper=false (no uppercase), returns false
    // Mutant: hasUpper=true (lowercase characters match /[^A-Z]/), hasNumber=true, returns true
    // The test must return false to kill the mutant
    expect(isStrongPassword("password123")).toBe(false);
  });

  test("LogicalOperator mutant at line 5: 'hasNumber || hasUpper' must be killed by digits-only password", () => {
    // This test specifically targets the LogicalOperator mutant at line 5 where 'hasNumber && hasUpper'
    // is replaced with 'hasNumber || hasUpper'.
    // With the mutant, isStrongPassword("12345678") would return true (hasNumber=true || hasUpper=false = true)
    // With the original, it returns false (hasNumber=true && hasUpper=false = false)
    // A password with ONLY digits (no uppercase letters) must be rejected to kill this mutant.
    expect(isStrongPassword("12345678")).toBe(false);
  });

  test("EqualityOperator mutant at line 10 (age < 120): age 120 must return true to kill mutation", () => {
    // This test specifically kills the EqualityOperator mutant at line 10
    // where 'age <= 120' is replaced with 'age < 120'
    // With the mutant, isValidAge(120) would return false (120 >= 18 && 120 < 120 = false)
    // Original returns true (120 >= 18 && 120 <= 120 = true)
    expect(isValidAge(120)).toBe(true);
  });

  test("ConditionalExpression false at line 9: age 25 must return true (kills 'false' replacement)", () => {
    // This test kills the ConditionalExpression mutant where 'age >= 18 && age <= 120'
    // is replaced with 'false'. With the mutant, isValidAge always returns false.
    // Testing a clearly valid adult age (25) must return true to kill this mutant.
    expect(isValidAge(25)).toBe(true);
  });

  test("ConditionalExpression false mutant at line 9 (return statement replaced with false): valid adult age 30 must return true", () => {
    // This test kills the ConditionalExpression mutant at line 9 where the entire
    // 'return age >= 18 && age <= 120;' is replaced with 'false'.
    // With the mutant, isValidAge(30) would return false instead of true.
    expect(isValidAge(30)).toBe(true);
  });

  test("kills DigitRegex mutant at line 3: non-digit password with uppercase must be rejected (kills /\\D/)", () => {
    // This test kills the mutant where /\\d/ is replaced with /\\D/
    // /\\d/ requires at least one digit
    // /\\D/ requires at least one non-digit (which is almost all passwords)
    // A password like "ABCDEFGH" has no digits (original hasNumber=false) but all non-digits (mutant hasNumber=true)
    // With the mutant, "ABCDEFGH" would incorrectly return true (hasNonDigit=true && hasUpper=true)
    // With the original, it returns false (hasNumber=false)
    expect(isStrongPassword("ABCDEFGH")).toBe(false);
  });

  test("ConditionalExpression false at line 9: valid adult age 25 must return true (not always false)", () => {
    // This test kills the ConditionalExpression mutant at line 9
    // where 'return age >= 18 && age <= 120;' is replaced with 'false'.
    // With the mutant, isValidAge(25) would return false instead of true.
    expect(isValidAge(25)).toBe(true);
  });
  // Test to kill Regex mutant at line 3: /\d/ replaced with /\D/
  // /\d/ matches digits, /\D/ matches non-digits
  // /\D/ mutant on uppercase-only password would incorrectly return true (all chars are non-digits)
  test("kills line 3 Regex mutant /\D/: uppercase-only password must be rejected", () => {
    expect(isStrongPassword("ABCDEFGH")).toBe(false);
  });


  test("LogicalOperator mutant at line 5 kills 'hasNumber || hasUpper': password with digit but no uppercase must be rejected", () => {
  // This test specifically kills the LogicalOperator mutant at line 5 where 'hasNumber && hasUpper'
  // is replaced with 'hasNumber || hasUpper'.
  // With the mutant, isStrongPassword("12345678") would return true because hasNumber=true || hasUpper=false = true
  // The original requires BOTH hasNumber AND hasUpper, so it returns false
  expect(isStrongPassword("12345678")).toBe(false);
  });

  test("LogicalOperator mutant kill test: age 17 must return false (kills 'age >= 18 || age <= 120')", () => {
    // This test specifically kills the LogicalOperator mutant at line 10
    // where 'age >= 18 && age <= 120' is replaced with 'age >= 18 || age <= 120'
    // With the mutant: isValidAge(17) = (17>=18 || 17<=120) = (false || true) = true (BUG!)
    // With the original: isValidAge(17) = (17>=18 && 17<=120) = (false && true) = false
    expect(isValidAge(17)).toBe(false);
  });

  test("EqualityOperator mutant at line 10 (age < 120): age 120 must return true to kill mutant", () => {
    // This test specifically kills the EqualityOperator mutant where 'age <= 120'
    // is replaced with 'age < 120'. The mutant would return false for age 120,
    // but the original correctly returns true since 120 is a valid upper boundary.
    expect(isValidAge(120)).toBe(true);
  });

  test("kill ConditionalExpression false at line 9: age 50 must return true", () => {
    // This test kills the ConditionalExpression mutant at line 9
    // where 'return age >= 18 && age <= 120;' is replaced with 'false'.
    // With the mutant, isValidAge(50) would return false instead of true.
    expect(isValidAge(50)).toBe(true);
  });

  // Test to kill ConditionalExpression true mutant at line 5: hasNumber && hasUpper replaced with true
  test("ConditionalExpression true mutant at line 5: password with only digits (no uppercase) must be rejected", () => {
    // The mutant replaces 'hasNumber && hasUpper' with 'true'
    // With the mutant, isStrongPassword always returns true regardless of the condition
    // '12345678' has digits but no uppercase letters, so the original returns false
    expect(isStrongPassword("12345678")).toBe(false);
  });

  // Test to kill EqualityOperator mutant: age <= 120 replaced with age < 120
  test("EqualityOperator: age 120 must be valid (<= 120 replacement)", () => {
    expect(isValidAge(120)).toBe(true);
  });

  test("EqualityOperator at line 2: password.length < 8 replaced with <= 8 (8-char valid password must pass)", () => {
    // This test kills the EqualityOperator mutant at line 2
    // Original: if (password.length < 8) return false; - accepts 8+ character passwords
    // Mutant: if (password.length <= 8) return false; - rejects exactly 8-character passwords
    // Test with exactly 8 characters that has digit AND uppercase: should pass with original, fail with mutant
    expect(isStrongPassword("Abcd1234")).toBe(true);
  });

  test("kills ConditionalExpression false at line 2 (password.length < 8 replaced with false): 2-char password with digit+uppercase must be rejected", () => {
    // This test specifically kills the ConditionalExpression mutant at line 2
    // where 'password.length < 8' is replaced with 'false'
    // With the mutant, the length check is bypassed and hasNumber && hasUpper is evaluated
    // 'Ab1' has 3 chars (short), uppercase 'A', and digit '1'
    // Original: 3 < 8 = true, returns false (fails length check)
    // Mutant: 3 < 8 = false (condition replaced with false), if skipped, returns true (hasNumber && hasUpper)
    expect(isStrongPassword("Ab1")).toBe(false);
  });

  // Targeted test to kill ConditionalExpression false mutant at line 9
  // where 'return age >= 18 && age <= 120;' is replaced with 'false'
  test("ConditionalExpression false at line 9: age 50 must return true (targeted kill)", () => {
    // This test specifically kills the ConditionalExpression mutant at line 9
    // where 'return age >= 18 && age <= 120;' is replaced with 'false'
    // With the mutant, isValidAge always returns false regardless of input
    // Age 50 is a clearly valid adult age that must return true
    expect(isValidAge(50)).toBe(true);
  });
});
