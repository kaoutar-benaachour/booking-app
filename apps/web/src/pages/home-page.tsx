import { CalendarCheck, Clock, ShieldCheck } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/config";

const features = [
  {
    icon: CalendarCheck,
    title: "Real-time availability",
    text: "See the actual free slots of each doctor and book in a few clicks.",
  },
  {
    icon: Clock,
    title: "Always the right time",
    text: "Times are shown in the practice's time zone, daylight saving included.",
  },
  {
    icon: ShieldCheck,
    title: "No double booking",
    text: "Each slot can only be booked once, even when two patients click at the same time.",
  },
];

export function HomePage() {
  return (
    <>
      <section className="bg-gradient-to-b from-accent/60 to-background">
        <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
          <p className="mb-4 rounded-full border bg-background px-3 py-1 text-sm text-muted-foreground">
            Online medical appointments
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Book your doctor in seconds, not phone calls.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            {APP_NAME} shows real availability and confirms your appointment instantly.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" asChild>
              <Link to="/doctors">Find a doctor</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-16 sm:grid-cols-3 sm:px-6">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-xl border p-6">
            <Icon className="size-6 text-primary" aria-hidden />
            <h2 className="mt-4 font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </section>
    </>
  );
}
