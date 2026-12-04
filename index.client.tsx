import { settingsRpc } from "@getpaseo/plugin";
import type { PluginClientContext } from "@getpaseo/plugin/client";
import { ComposerToggle } from "./client/composer-toggle";
import { MessageView } from "./client/message-view";
import { SettingsScreen } from "./client/settings-screen";
import { getModuleSettings, resetModuleSettings, setModuleSettings } from "./client/state";
import { MESSAGE_KIND, MESSAGE_VERSION, messageSchema } from "./shared/message";
import { iReadCodeSettings } from "./shared/settings";

export default function contribute(client: PluginClientContext) {
  let disposed = false;

  void client
    .rpc(settingsRpc(iReadCodeSettings.id).read, {})
    .then((read) => {
      if (disposed || read.status !== "ready") return;
      const parsed = iReadCodeSettings.schema.safeParse(read.values ?? {});
      if (parsed.success) {
        setModuleSettings(parsed.data);
      }
    })
    .catch(() => undefined);

  const removeRenderer = client.addTimelineRenderer({
    kind: MESSAGE_KIND,
    version: MESSAGE_VERSION,
    schema: messageSchema,
    Component: MessageView,
  });

  const removeTransformer = client.addTimelineTransformer({
    id: "i-read-code-assistant-messages",
    query: { itemType: "assistant_message" },
    transform({ item, phase }) {
      const text = item.text;
      if (!text || !text.trim()) return undefined;

      const current = getModuleSettings();
      if (!current.enabled) return undefined;
      if (phase === "streaming" && !current.formatStreaming) return undefined;

      return {
        items: [
          {
            type: "plugin",
            id: item.messageId ? `irc:${item.messageId}` : undefined,
            kind: MESSAGE_KIND,
            version: MESSAGE_VERSION,
            data: { text, phase },
          },
        ],
      };
    },
  });

  const removeComposerItem = client.addComposerItem({
    id: "i-read-code-toggle",
    Component: ComposerToggle,
  });

  const removeSettings = client.addSettingsScreen({
    id: "i-read-code",
    title: "I Read Code",
    icon: "Code2",
    Component: SettingsScreen,
  });

  return () => {
    disposed = true;
    removeTransformer();
    removeRenderer();
    removeComposerItem();
    removeSettings();
    resetModuleSettings();
  };
}
