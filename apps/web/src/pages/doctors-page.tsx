import { Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useProviders } from "@/features/providers/api";
import { ProviderCard } from "@/features/providers/provider-card";

export function DoctorsPage() {
  const { data: providers, isPending, isError, refetch } = useProviders();
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const visible = providers?.filter(
    (provider) =>
      provider.user.name.toLowerCase().includes(query) ||
      provider.specialty.toLowerCase().includes(query),
  );

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Find a doctor</h1>
          <p className="mt-1 text-muted-foreground">
            Browse our practitioners and book a time that suits you.
          </p>
        </div>
        <div className="relative sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            placeholder="Name or specialty"
            aria-label="Search doctors"
            className="pl-9"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      {isPending && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <span className="sr-only">Loading doctors…</span>
          {[1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-44 rounded-xl" />
          ))}
        </div>
      )}

      {isError && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="font-medium">We couldn't load the doctors.</p>
            <Button variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      )}

      {visible && visible.length === 0 && (
        <p className="py-10 text-center text-muted-foreground">No doctor matches your search.</p>
      )}

      {visible && visible.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((provider) => (
            <li key={provider.id}>
              <ProviderCard provider={provider} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
