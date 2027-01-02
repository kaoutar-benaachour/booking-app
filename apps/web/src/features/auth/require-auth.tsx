import { Loader2 } from "lucide-react";
import { Navigate, Outlet, useLocation } from "react-router";
import { NotFoundPage } from "@/pages/not-found-page";
import { type Role, useCurrentUser } from "./api";

// protège les routes enfants : connexion obligatoire, et éventuellement un rôle précis
export function RequireAuth({ roles }: { roles?: Role[] }) {
  const { data: user, isPending } = useCurrentUser();
  const location = useLocation();

  if (isPending) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="size-6 animate-spin text-muted-foreground" aria-label="Loading" />
      </div>
    );
  }

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  // mauvais rôle : même réponse qu'une page inexistante
  if (roles && !roles.includes(user.role)) return <NotFoundPage />;

  return <Outlet />;
}
