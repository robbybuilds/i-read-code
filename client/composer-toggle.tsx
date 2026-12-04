import { useSettings, type PluginComposerItemProps } from "@getpaseo/plugin/client";
import { Toggle } from "@getpaseo/plugin/client/ui";
import { DEFAULT_SETTINGS, iReadCodeSettings } from "../shared/settings";
import { setModuleSettings } from "./state";

export function ComposerToggle(_props: PluginComposerItemProps) {
  const settings = useSettings(iReadCodeSettings);
  const ready = settings.status === "ready";
  const values = ready ? settings.values : DEFAULT_SETTINGS;

  return (
    <Toggle
      title="I Read Code"
      icon="Code2"
      value={values.enabled}
      disabled={!ready || settings.saving}
      onValueChange={async ({ value }) => {
        if (!ready) return;
        const next = { ...values, enabled: value };
        setModuleSettings(next);
        await settings.save(next, settings.revision);
      }}
    />
  );
}
