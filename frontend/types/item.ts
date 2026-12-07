import { z } from "zod";

export const itemSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255),
  description: z.string().nullable(),
  created_at: z.string(),
});

export type Item = z.infer<typeof itemSchema>;
