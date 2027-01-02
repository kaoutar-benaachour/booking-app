import { Stethoscope } from "lucide-react";
import { Link } from "react-router";
import { APP_NAME } from "@/lib/config";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Stethoscope className="size-4" aria-hidden />
      </span>
      {APP_NAME}
    </Link>
  );
}
