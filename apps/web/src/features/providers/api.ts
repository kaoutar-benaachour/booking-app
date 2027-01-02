import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type Provider = {
  id: number;
  specialty: string;
  bio: string | null;
  timeZone: string;
  user: { name: string };
};

export function useProviders() {
  return useQuery({
    queryKey: ["providers"],
    queryFn: () => api<Provider[]>("/providers"),
  });
}
