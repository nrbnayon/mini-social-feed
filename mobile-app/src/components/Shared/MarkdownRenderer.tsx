import React from "react";
import { View } from "react-native";
import Markdown from "react-native-markdown-display";
import { useAppTheme } from "@/context/ThemeContext";

interface MarkdownRendererProps {
  content?: string | string[];
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const { colors, isDark } = useAppTheme();

  const rawText = Array.isArray(content) ? content.join("\n\n") : (content || "");

  const markdownStyles = {
    body: {
      color: colors.text,
      fontSize: 15.5,
      lineHeight: 23,
    },
    paragraph: {
      marginTop: 0,
      marginBottom: 4,
      fontSize: 15.5,
      lineHeight: 23,
    },
    list_item: {
      fontSize: 15.5,
      lineHeight: 23,
    },
    heading1: {
      color: colors.text,
      fontSize: 22,
      lineHeight: 28,
      fontWeight: "800" as const,
      marginTop: 6,
      marginBottom: 4,
    },
    heading2: {
      color: colors.text,
      fontSize: 19,
      lineHeight: 25,
      fontWeight: "700" as const,
      marginTop: 6,
      marginBottom: 4,
    },
    heading3: {
      color: colors.brand2,
      fontSize: 17,
      lineHeight: 23,
      fontWeight: "700" as const,
      marginTop: 4,
      marginBottom: 2,
    },
    strong: {
      fontWeight: "700" as const,
      color: colors.text,
      fontSize: 15.5,
    },
    em: {
      fontStyle: "italic" as const,
      fontSize: 15.5,
    },
    link: {
      color: colors.brand2,
      textDecorationLine: "underline" as const,
      fontWeight: "600" as const,
      fontSize: 15.5,
    },
    blockquote: {
      borderLeftColor: colors.brand,
      borderLeftWidth: 3.5,
      paddingLeft: 12,
      paddingVertical: 4,
      marginVertical: 6,
      backgroundColor: isDark ? "rgba(99, 102, 241, 0.08)" : "rgba(99, 102, 241, 0.04)",
      borderRadius: 6,
      fontSize: 15.5,
    },
    bullet_list_icon: {
      color: colors.brand2,
      fontSize: 15,
      marginRight: 6,
    },
    code_inline: {
      backgroundColor: colors.surface2,
      color: colors.brand2,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
      fontFamily: "monospace",
      fontSize: 15,
    },
    code_block: {
      backgroundColor: colors.surface2,
      borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : colors.border,
      borderWidth: 1,
      borderRadius: 8,
      padding: 10,
      marginVertical: 6,
      color: colors.text,
      fontFamily: "monospace",
      fontSize: 15,
    },
  };

  return (
    <View style={{ width: "100%" }}>
      <Markdown style={markdownStyles as any}>{rawText}</Markdown>
    </View>
  );
}

export default MarkdownRenderer;
