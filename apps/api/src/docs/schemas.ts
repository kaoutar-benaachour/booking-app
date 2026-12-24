import { z } from "zod";

export const errorSchema = z.object({ message: z.string() }).meta({ id: "Error" });

export const validationErrorSchema = z
  .object({
    errors: z.array(
      z.object({ path: z.array(z.union([z.string(), z.number()])), message: z.string() }),
    ),
  })
  .meta({ id: "ValidationError" });

export function json(schema: z.ZodType) {
  return { "application/json": { schema } };
}
