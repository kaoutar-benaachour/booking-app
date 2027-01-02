// la page où revenir après connexion ; uniquement un chemin interne, pour éviter les redirections
// vers un site externe (« ?next=//site-malveillant.com »)
export function safeNext(next: string | null, fallback = "/doctors"): string {
  if (!next?.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
