import { Clock, MapPin } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cityOf, initialsOf, offsetOf } from "@/lib/time";
import type { Provider } from "./api";

export function ProviderCard({ provider }: { provider: Provider }) {
  return (
    <Card className="h-full transition-shadow hover:shadow-md">
      <CardContent className="flex h-full flex-col gap-4">
        <div className="flex items-center gap-3">
          <Avatar className="size-12">
            <AvatarFallback className="bg-accent font-semibold text-accent-foreground">
              {initialsOf(provider.user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h3 className="truncate font-semibold">{provider.user.name}</h3>
            <Badge variant="secondary">{provider.specialty}</Badge>
          </div>
        </div>

        {provider.bio && <p className="text-sm text-muted-foreground">{provider.bio}</p>}

        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-4" aria-hidden />
            {cityOf(provider.timeZone)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4" aria-hidden />
            {offsetOf(provider.timeZone)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
