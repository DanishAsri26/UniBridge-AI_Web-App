/**
 * University-only gate (step 1.7 / user-flows Flow B): only Malaysian
 * university emails may sign in. Everything that is not a `.edu.my` address
 * gets a clear error plus the Demo Mode path.
 */
export function isUniversityEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.edu\.my$/i.test(email.trim());
}

export const LOGIN_EMAIL_ERROR =
  "Only university emails (.edu.my) can sign in. No .edu.my email? Use Demo Mode instead.";
