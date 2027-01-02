import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import { Toaster } from "@/components/ui/sonner";
import { meKey } from "@/features/auth/api";
import { setOnSessionEnd } from "@/lib/api";
import { queryClient } from "@/lib/query-client";
import { router } from "@/router";
import "./index.css";

// session impossible à renouveler : l'interface repasse en mode « déconnecté »
setOnSessionEnd(() => queryClient.setQueryData(meKey, null));

const root = document.getElementById("root");
if (!root) throw new Error("Élément #root introuvable dans index.html");

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster richColors />
    </QueryClientProvider>
  </StrictMode>,
);
