export function isStrongPassword(password: string): boolean {
  if (password.length < 8) return false;
  const hasNumber = /\d/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  return hasNumber && hasUpper;
}

export function isValidAge(age: number): boolean {
  if (!Number.isInteger(age)) return false;
  return age >= 18 && age <= 120;
}
