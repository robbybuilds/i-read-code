import { defineSettings } from "@getpaseo/plugin";
import { z } from "zod";

export const iReadCodeSettingsSchema = z.object({
  enabled: z.boolean().default(true),
  showLineNumbers: z.boolean().default(true),
  syntaxColors: z.boolean().default(true),
  lineWidth: z.enum(["narrow", "normal", "wide"]).default("normal"),
  formatStreaming: z.boolean().default(true),
});

export type IReadCodeSettings = z.infer<typeof iReadCodeSettingsSchema>;

export const DEFAULT_SETTINGS: IReadCodeSettings = {
  enabled: true,
  showLineNumbers: true,
  syntaxColors: true,
  lineWidth: "normal",
  formatStreaming: true,
};

export const iReadCodeSettings = defineSettings({
  id: "i-read-code-settings",
  scope: "host",
  version: 1,
  schema: iReadCodeSettingsSchema,
});
