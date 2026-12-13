/**
 * Auth service.
 *
 * These functions are stubs that simulate network latency so the UI can be
 * built and tested before the backend exists. Replace the bodies with real
 * API calls (fetch/axios) when the endpoints are ready; the page components
 * only depend on the function signatures.
 */

export type Currency = "NGN" | "USD";

export type SignInPayload = { email: string; password: string; remember: boolean };
export type SignUpPayload = { fullName: string; email: string; password: string; baseCurrency: Currency };

const delay = (ms = 900) => new Promise((resolve) => setTimeout(resolve, ms));

export async function signIn(payload: SignInPayload): Promise<void> {
  await delay();
  if (!payload.email || !payload.password) throw new Error("Invalid email or password.");
}

export async function signUp(payload: SignUpPayload): Promise<void> {
  await delay();
  if (!payload.email) throw new Error("Could not create account.");
}

export async function requestPasswordReset(email: string): Promise<{ sessionId: string }> {
  await delay();
  if (!email) throw new Error("Email is required.");
  return { sessionId: `RCV-${Math.random().toString(36).slice(2, 7).toUpperCase()}` };
}

export async function verifyResetCode(email: string, code: string): Promise<{ resetToken: string }> {
  await delay();
  if (!email || code.length !== 6) throw new Error("That code is incorrect or has expired.");
  return { resetToken: "demo-reset-token" };
}

export async function resetPassword(resetToken: string, password: string, signOutEverywhere: boolean): Promise<void> {
  await delay();
  void signOutEverywhere;
  if (!resetToken || !password) throw new Error("Your reset link has expired. Please start again.");
}
