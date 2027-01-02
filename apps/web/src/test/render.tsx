import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { vi } from "vitest";
import { routes } from "@/router";

// affiche l'application à une URL donnée, avec un cache neuf pour chaque test
export function renderAt(url: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(routes, { initialEntries: [url] });

  const view = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { ...view, router };
}

type Reply = { status: number; body?: unknown };
type Handler = Reply | ((init: RequestInit) => Reply);

// un faux serveur : chaque appel à fetch reçoit la réponse prévue pour « MÉTHODE /chemin »
// par défaut, aucune session (le renouvellement répond 401)
export function mockApi(handlers: Record<string, Handler>) {
  const all: Record<string, Handler> = { "POST /api/auth/refresh": { status: 401 }, ...handlers };

  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init = {}) => {
    const key = `${init.method ?? "GET"} ${String(input)}`;
    const handler = all[key];
    if (!handler) throw new Error(`Requête inattendue dans le test : ${key}`);

    const { status, body } = typeof handler === "function" ? handler(init) : handler;
    return new Response(body === undefined ? null : JSON.stringify(body), { status });
  });
}
