import { openExternalUrl, useSettings, type PluginTimelineItemProps } from "@getpaseo/plugin/client";
import { copyText, Markdown as HostMarkdown, useToast } from "@getpaseo/plugin/client/ui";
import { memo, useMemo, useState } from "react";
import { Platform, Pressable, Text, View, type TextStyle } from "react-native";
import type { MessageData } from "../shared/message";
import { DEFAULT_SETTINGS, iReadCodeSettings } from "../shared/settings";
import { splitMessageBlocks, type CodeToken, type ShapedLine } from "../shared/shaper";
import { resolvePalette, type CodeShapePalette } from "./palette";

const MONO_FONT = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: '"SF Mono", ui-monospace, Menlo, Monaco, Consolas, monospace',
});

function renderToken(
  token: CodeToken,
  index: number,
  palette: CodeShapePalette,
  syntaxColors: boolean,
) {
  const base: TextStyle = {
    fontFamily: MONO_FONT,
    fontSize: 13.5,
    lineHeight: 22,
    color: palette.text,
  };

  if (token.kind === "link" && token.href) {
    const href = token.href;
    const isHttp = /^https?:\/\//i.test(href);
    return (
      <Text
        key={index}
        style={[
          base,
          {
            color: syntaxColors ? palette.link : palette.text,
            textDecorationLine: "underline",
          },
        ]}
        onPress={isHttp ? () => void openExternalUrl(href) : undefined}
      >
        {token.text}
      </Text>
    );
  }

  if (!syntaxColors) {
    const monoStyle: TextStyle =
      token.kind === "heading" || token.kind === "negation" || token.kind === "bold"
        ? { fontWeight: "600", color: palette.heading }
        : token.kind === "aside"
          ? { fontStyle: "italic", color: palette.aside }
          : {};
    return (
      <Text key={index} style={[base, monoStyle]}>
        {token.text}
      </Text>
    );
  }

  switch (token.kind) {
    case "hash":
      return (
        <Text key={index} style={[base, { color: palette.connector, fontWeight: "600" }]}>
          {token.text}
        </Text>
      );
    case "heading":
      return (
        <Text key={index} style={[base, { color: palette.heading, fontWeight: "600" }]}>
          {token.text}
        </Text>
      );
    case "connector":
      return (
        <Text key={index} style={[base, { color: palette.connector }]}>
          {token.text}
        </Text>
      );
    case "negation":
      return (
        <Text key={index} style={[base, { color: palette.negation, fontWeight: "600" }]}>
          {token.text}
        </Text>
      );
    case "number":
      return (
        <Text key={index} style={[base, { color: palette.number }]}>
          {token.text}
        </Text>
      );
    case "string":
      return (
        <Text key={index} style={[base, { color: palette.string }]}>
          {token.text}
        </Text>
      );
    case "code":
      return (
        <Text
          key={index}
          style={[
            base,
            {
              color: palette.string,
              backgroundColor: palette.codeBg,
            },
          ]}
        >
          {` ${token.text} `}
        </Text>
      );
    case "aside":
      return (
        <Text key={index} style={[base, { color: palette.aside, fontStyle: "italic" }]}>
          {token.text}
        </Text>
      );
    case "bold":
      return (
        <Text key={index} style={[base, { color: palette.heading, fontWeight: "600" }]}>
          {token.text}
        </Text>
      );
    case "marker":
      return (
        <Text key={index} style={[base, { color: palette.marker }]}>
          {token.text}
        </Text>
      );
    default:
      return (
        <Text key={index} style={base}>
          {token.text}
        </Text>
      );
  }
}

const ShapedLineRow = memo(function ShapedLineRow({
  line,
  lineNumber,
  showLineNumbers,
  syntaxColors,
  palette,
}: {
  line: ShapedLine;
  lineNumber: number;
  showLineNumbers: boolean;
  syntaxColors: boolean;
  palette: CodeShapePalette;
}) {
  if (line.isBlank) {
    return (
      <View style={{ flexDirection: "row", minHeight: 12 }}>
        {showLineNumbers ? (
          <Text
            style={{
              width: 30,
              textAlign: "right",
              paddingRight: 10,
              fontFamily: MONO_FONT,
              fontSize: 11,
              lineHeight: 16,
              color: palette.gutter,
            }}
          >
            {lineNumber}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "stretch",
          paddingRight: 8,
          minHeight: 22,
        },
        line.isHeading
          ? {
              backgroundColor: palette.headingBg,
              borderTopWidth: 1,
              borderBottomWidth: 1,
              borderColor: palette.headingBorder,
              paddingVertical: 3,
              marginVertical: 2,
              borderRadius: 4,
            }
          : null,
      ]}
    >
      {showLineNumbers ? (
        <Text
          selectable={false}
          style={{
            width: 30,
            textAlign: "right",
            paddingRight: 10,
            fontFamily: MONO_FONT,
            fontSize: 11.5,
            lineHeight: 22,
            color: palette.gutter,
          }}
        >
          {lineNumber}
        </Text>
      ) : null}

      {Array.from({ length: line.level }).map((_, idx) => (
        <View
          key={idx}
          style={{
            width: 14,
            borderLeftWidth: 1,
            borderLeftColor: palette.guide,
            marginLeft: 2,
          }}
        />
      ))}

      <Text selectable style={{ flex: 1, flexWrap: "wrap" }}>
        {line.tokens.map((tok, i) => renderToken(tok, i, palette, syntaxColors))}
      </Text>
    </View>
  );
});

export const MessageView = memo(function MessageView({
  item,
  theme,
}: PluginTimelineItemProps<MessageData>) {
  const settingsState = useSettings(iReadCodeSettings);
  const settings =
    settingsState.status === "ready" ? settingsState.values : DEFAULT_SETTINGS;
  const toast = useToast();
  const [showOriginal, setShowOriginal] = useState(false);

  const text = item.data.text;
  const palette = useMemo(() => resolvePalette(theme), [theme]);

  const blocks = useMemo(
    () => splitMessageBlocks(text, settings.lineWidth),
    [text, settings.lineWidth],
  );

  // Instant live fallback when plugin is toggled off or user clicks "Original"
  if (!settings.enabled || showOriginal) {
    return (
      <View style={{ gap: 6 }}>
        <HostMarkdown>{text}</HostMarkdown>
        {settings.enabled ? (
          <View style={{ flexDirection: "row", gap: 12, paddingTop: 2 }}>
            <Pressable onPress={() => setShowOriginal(false)}>
              <Text
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 11.5,
                  color: palette.connector,
                }}
              >
                Code view
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    );
  }

  let runningLineNumber = 1;

  return (
    <View style={{ gap: 8 }}>
      {blocks.map((block, blockIdx) => {
        if (block.type === "markdown") {
          return (
            <View key={blockIdx} style={{ paddingLeft: settings.showLineNumbers ? 30 : 0 }}>
              <HostMarkdown>{block.raw}</HostMarkdown>
            </View>
          );
        }

        const startLine = runningLineNumber;
        runningLineNumber += block.lines.length;

        return (
          <View key={blockIdx} style={{ paddingVertical: 2 }}>
            {block.lines.map((line, idx) => (
              <ShapedLineRow
                key={idx}
                line={line}
                lineNumber={startLine + idx}
                showLineNumbers={settings.showLineNumbers}
                syntaxColors={settings.syntaxColors}
                palette={palette}
              />
            ))}
          </View>
        );
      })}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
          paddingLeft: settings.showLineNumbers ? 30 : 0,
          paddingTop: 2,
        }}
      >
        <Pressable onPress={() => setShowOriginal(true)}>
          <Text style={{ fontFamily: MONO_FONT, fontSize: 11.5, color: palette.actionText }}>
            Original
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            void copyText(text)
              .then(() => toast.show("Copied reply", { durationMs: 1400 }))
              .catch(() => toast.error("Could not copy reply"));
          }}
        >
          <Text style={{ fontFamily: MONO_FONT, fontSize: 11.5, color: palette.actionText }}>
            Copy
          </Text>
        </Pressable>
      </View>
    </View>
  );
});
