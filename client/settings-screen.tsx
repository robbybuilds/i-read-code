import { useSettings, type PluginSurfaceProps } from "@getpaseo/plugin/client";
import {
  Loading,
  ScrollView,
  SettingsCard,
  SettingsSection,
  SettingsSelect,
  SettingsSwitch,
} from "@getpaseo/plugin/client/ui";
import { View } from "react-native";
import { iReadCodeSettings, type IReadCodeSettings } from "../shared/settings";
import { setModuleSettings } from "./state";

const WIDTH_OPTIONS: readonly { label: string; value: IReadCodeSettings["lineWidth"] }[] = [
  { label: "Narrow (44 chars)", value: "narrow" },
  { label: "Normal (62 chars)", value: "normal" },
  { label: "Wide (82 chars)", value: "wide" },
];

export function SettingsScreen(_props: PluginSurfaceProps) {
  const settings = useSettings(iReadCodeSettings);

  if (settings.status === "loading") {
    return <Loading />;
  }

  if (settings.status !== "ready") {
    return null;
  }

  const { values, revision, saving } = settings;

  const update = (patch: Partial<IReadCodeSettings>) => {
    const next: IReadCodeSettings = { ...values, ...patch };
    setModuleSettings(next);
    void settings.save(next, revision);
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
      <View style={{ gap: 16 }}>
        <SettingsSection title="Reading format">
          <SettingsCard>
            <SettingsSwitch
              label="Enable I Read Code"
              hint="Render assistant replies as indented, syntax-colored lines."
              value={values.enabled}
              disabled={saving}
              onValueChange={(enabled) => update({ enabled })}
            />
            <SettingsSwitch
              label="Syntax colors"
              hint="Pink negations (not, never), lavender connectors, amber numbers, green code and quotes."
              value={values.syntaxColors}
              disabled={saving}
              onValueChange={(syntaxColors) => update({ syntaxColors })}
            />
            <SettingsSwitch
              label="Line numbers"
              hint="Show line numbers in the left gutter."
              value={values.showLineNumbers}
              disabled={saving}
              onValueChange={(showLineNumbers) => update({ showLineNumbers })}
            />
            <SettingsSelect
              label="Line width"
              hint="Target wrap width before stepping into an indented clause."
              value={values.lineWidth}
              options={WIDTH_OPTIONS}
              disabled={saving}
              onValueChange={(lineWidth) => update({ lineWidth })}
            />
            <SettingsSwitch
              label="Format while streaming"
              hint="Shape replies live as tokens arrive instead of waiting for the turn to finish."
              value={values.formatStreaming}
              disabled={saving}
              onValueChange={(formatStreaming) => update({ formatStreaming })}
            />
          </SettingsCard>
        </SettingsSection>
      </View>
    </ScrollView>
  );
}
