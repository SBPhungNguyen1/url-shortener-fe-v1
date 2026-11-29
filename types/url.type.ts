import { z } from "zod";

export const urlCreateSchema = z.object({
  url: z.string().trim().url(),
  alias: z.string().min(5).optional(),
});
