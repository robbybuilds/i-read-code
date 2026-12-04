import { z } from "zod";

export const MESSAGE_KIND = "i-read-code";
export const MESSAGE_VERSION = 1;

export const messageSchema = z.object({
  text: z.string(),
  phase: z.enum(["streaming", "complete"]).optional(),
});

export type MessageData = z.infer<typeof messageSchema>;
