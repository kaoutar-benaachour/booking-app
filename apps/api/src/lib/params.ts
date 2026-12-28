import { z } from "zod";

// les paramètres d'URL sont du texte : on les convertit en nombre entier positif
export const idSchema = z.coerce.number().int().positive();
