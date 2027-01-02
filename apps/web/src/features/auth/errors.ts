import { ApiError } from "@/lib/api";

// le message affiché à l'utilisateur, selon le code renvoyé par l'API
export function authErrorMessage(error: unknown, action: "login" | "register"): string {
  if (error instanceof ApiError) {
    if (error.status === 401 && action === "login") return "Wrong email or password.";
    if (error.status === 409) return "An account already exists with this email.";
    if (error.status === 429) return "Too many attempts. Please try again in 15 minutes.";
    if (error.status === 400) return "Please check the information you entered.";
  }
  return "Something went wrong. Please try again.";
}
