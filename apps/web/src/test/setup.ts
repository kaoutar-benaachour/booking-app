import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { setAccessToken } from "@/lib/api";

afterEach(() => {
  cleanup(); // retire les composants affichés par le test précédent
  vi.restoreAllMocks();
  setAccessToken(null); // chaque test repart sans session
});
