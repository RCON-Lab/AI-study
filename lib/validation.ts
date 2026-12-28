import { z } from "zod";

export const generateInputSchema = z.object({
  notes: z.string().trim().min(1, "Notes cannot be empty").max(20000, "Notes are too long"),
  action: z.enum(["summary", "quiz"]),
});

export type GenerateInput = z.infer<typeof generateInputSchema>;
