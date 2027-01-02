import { CalendarDays } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";

// contenu complet dans l'issue du parcours patient
export function AppointmentsPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">My appointments</h1>
      <div className="mt-8 flex flex-col items-center gap-4 rounded-xl border border-dashed py-16 text-center">
        <CalendarDays className="size-8 text-muted-foreground" aria-hidden />
        <p className="text-muted-foreground">Your upcoming appointments will appear here.</p>
        <Button asChild>
          <Link to="/doctors">Find a doctor</Link>
        </Button>
      </div>
    </section>
  );
}
