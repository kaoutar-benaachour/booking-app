// une erreur HTTP de l'API : on garde le code (401, 404, 409…) pour choisir le message à afficher
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Request failed with status ${status}`);
    this.status = status;
  }
}

// l'access token vit uniquement en mémoire : jamais dans localStorage, inaccessible après fermeture de l'onglet
let accessToken: string | null = null;
let onSessionEnd: () => void = () => {};

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

// appelé quand la session ne peut plus être renouvelée (pour mettre à jour l'interface)
export function setOnSessionEnd(callback: () => void) {
  onSessionEnd = callback;
}

// une seule demande de renouvellement à la fois, même si plusieurs requêtes reçoivent 401 en même temps
let refreshing: Promise<string | null> | null = null;

export function refreshAccessToken(): Promise<string | null> {
  refreshing ??= fetch("/api/auth/refresh", { method: "POST" })
    .then(async (res) =>
      res.ok ? ((await res.json()) as { accessToken: string }).accessToken : null,
    )
    .catch(() => null)
    .then((token) => {
      setAccessToken(token);
      return token;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

function send(path: string, init: RequestInit) {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  return fetch(`/api${path}`, { ...init, headers });
}

// tous les appels passent par /api : le proxy Vite (en local) ou Vercel (en production) les transmet à l'API
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res = await send(path, init);

  // token expiré : on le renouvelle grâce au cookie, puis on rejoue la requête une seule fois
  if (res.status === 401 && !path.startsWith("/auth/")) {
    if (await refreshAccessToken()) {
      res = await send(path, init);
    } else {
      onSessionEnd();
    }
  }

  if (!res.ok) throw new ApiError(res.status);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
