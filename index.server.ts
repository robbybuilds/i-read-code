import type { PluginServerContext } from "@getpaseo/plugin/server";
import { iReadCodeSettings } from "./shared/settings";

export default function contribute(server: PluginServerContext) {
  server.registerSettings(iReadCodeSettings);
  return () => {};
}
