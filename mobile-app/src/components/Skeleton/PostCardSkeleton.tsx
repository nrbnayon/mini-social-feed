import React, { useEffect } from "react";
import { View, StyleSheet, Animated } from "react-native";
import { useAppTheme } from "@/context/ThemeContext";

export function PostCardSkeleton() {
  const { colors, isDark } = useAppTheme();
  const animatedValue = React.useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 0.8,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [animatedValue]);

  const highlightBg = isDark ? "rgba(255, 255, 255, 0.12)" : "#E2E8F0";

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isDark ? "transparent" : colors.background,
          borderBottomColor: isDark ? "rgba(255, 255, 255, 0.08)" : colors.border,
        },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        {/* Avatar */}
        <Animated.View
          style={[
            styles.avatar,
            { backgroundColor: highlightBg, opacity: animatedValue },
          ]}
        />
        <View style={styles.authorInfo}>
          {/* Name */}
          <Animated.View
            style={[
              styles.nameSkeleton,
              { backgroundColor: highlightBg, opacity: animatedValue },
            ]}
          />
          {/* Handle */}
          <Animated.View
            style={[
              styles.handleSkeleton,
              { backgroundColor: highlightBg, opacity: animatedValue },
            ]}
          />
        </View>
      </View>

      {/* Body text lines */}
      <Animated.View
        style={[
          styles.textLine,
          { width: "95%", backgroundColor: highlightBg, opacity: animatedValue },
        ]}
      />
      <Animated.View
        style={[
          styles.textLine,
          { width: "70%", backgroundColor: highlightBg, opacity: animatedValue },
        ]}
      />

      {/* Footer */}
      <View
        style={[
          styles.footer,
          { borderTopColor: isDark ? "rgba(255, 255, 255, 0.06)" : colors.border },
        ]}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 20 }}>
          <Animated.View
            style={[
              styles.actionSkeleton,
              { backgroundColor: highlightBg, opacity: animatedValue },
            ]}
          />
          <Animated.View
            style={[
              styles.actionSkeleton,
              { backgroundColor: highlightBg, opacity: animatedValue },
            ]}
          />
        </View>
        <Animated.View
          style={[
            styles.actionSkeleton,
            { width: 50, backgroundColor: highlightBg, opacity: animatedValue },
          ]}
        />
      </View>
    </View>
  );
}

export function FeedSkeletonList({ count = 4 }: { count?: number }) {
  return (
    <View style={{ paddingTop: 4 }}>
      {Array.from({ length: count }).map((_, i) => (
        <PostCardSkeleton key={i} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  authorInfo: {
    marginLeft: 12,
    flex: 1,
    gap: 6,
  },
  nameSkeleton: {
    height: 14,
    width: 120,
    borderRadius: 7,
  },
  handleSkeleton: {
    height: 10,
    width: 80,
    borderRadius: 5,
  },
  textLine: {
    height: 14,
    borderRadius: 7,
    marginBottom: 8,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: 1,
    marginTop: 6,
  },
  actionSkeleton: {
    height: 14,
    width: 40,
    borderRadius: 7,
  },
});
