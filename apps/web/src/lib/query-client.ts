import { QueryClient } from "@tanstack/react-query";

// le cache des données de l'API, partagé par toute l'application
export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
});
