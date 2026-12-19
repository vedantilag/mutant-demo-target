import { isStrongPassword, isValidAge } from "./validator";

describe("validator", () => {
  test("accepts a strong password", () => {
    expect(isStrongPassword("StrongPass1")).toBe(true);
  });

  test("accepts a valid adult age", () => {
    expect(isValidAge(25)).toBe(true);
  });
});
