import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, api, getAccessToken, refreshAccessToken, setAccessToken } from "@/lib/api";
import type { LoginInput, RegisterInput } from "./schemas";

export type Role = "CLIENT" | "PROVIDER" | "ADMIN";
export type User = { id: number; name: string; email: string; role: Role };

export const meKey = ["me"];

// l'utilisateur connecté, ou null ; au chargement de la page, le cookie permet de retrouver la session
async function fetchCurrentUser(): Promise<User | null> {
  if (!getAccessToken() && !(await refreshAccessToken())) return null;
  try {
    return await api<User>("/auth/me");
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export function useCurrentUser() {
  return useQuery({
    queryKey: meKey,
    queryFn: fetchCurrentUser,
    staleTime: Number.POSITIVE_INFINITY,
  });
}

async function login(input: LoginInput) {
  const { accessToken, user } = await api<{ accessToken: string; user: User }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  setAccessToken(accessToken);
  return user;
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: (user) => queryClient.setQueryData(meKey, user),
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    // l'inscription ne renvoie pas de token : on se connecte juste après, avec les mêmes identifiants
    mutationFn: async (input: RegisterInput) => {
      await api("/auth/register", { method: "POST", body: JSON.stringify(input) });
      return login({ email: input.email, password: input.password });
    },
    onSuccess: (user) => queryClient.setQueryData(meKey, user),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api<void>("/auth/logout", { method: "POST" }),
    onSettled: () => {
      setAccessToken(null);
      queryClient.clear(); // les données de l'utilisateur ne doivent pas rester en cache
      queryClient.setQueryData(meKey, null);
    },
  });
}
