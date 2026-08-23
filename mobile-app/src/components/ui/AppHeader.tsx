import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Platform,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "@/context/ThemeContext";
import { useNotificationsQuery } from "@/hooks/useNotificationsQuery";
import { useAuth } from "@/store/auth.store";
import { Avatar } from "@/components/Shared/Avatar";
import { Bell } from "lucide-react-native";

export interface AppHeaderProps {
  title?: string;
  showLogo?: boolean;
  icon?: React.ReactNode;
  showNotifications?: boolean;
  showAvatar?: boolean;
  leftComponent?: React.ReactNode;
  rightComponent?: React.ReactNode;
}

export function AppHeader({
  title = "MiniSocial",
  showLogo = true,
  icon,
  showNotifications = true,
  showAvatar = true,
  leftComponent,
  rightComponent,
}: AppHeaderProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const currentUser = useAuth((s) => s.user);
  const { data: notifData } = useNotificationsQuery();
  const unreadCount = notifData?.unreadCount ?? 0;

  const hasLeadingIcon = Boolean(icon || showLogo);

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === "ios" ? 6 : 10),
          backgroundColor: isDark
            ? "rgba(9, 10, 18, 0.95)"
            : "rgba(248, 250, 252, 0.95)",
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={styles.inner}>
        {/* Left: Logo / Custom Icon + Title OR Custom Left Component */}
        {leftComponent ? (
          leftComponent
        ) : (
          <View style={styles.leftRow}>
            {icon ? (
              icon
            ) : showLogo ? (
              <Image
                source={require("@/assets/images/logo.png")}
                style={styles.logo}
                resizeMode="contain"
              />
            ) : null}
            <Text
              style={[
                styles.title,
                { color: colors.text, marginLeft: hasLeadingIcon ? 10 : 0 },
              ]}
              numberOfLines={1}
            >
              {title}
            </Text>
          </View>
        )}

        {/* Right: Notifications Bell + Profile Avatar OR Custom Right Component */}
        {rightComponent ? (
          rightComponent
        ) : (
          <View style={styles.rightRow}>
            {showNotifications && (
              <TouchableOpacity
                onPress={() => router.push("/(protected)/notifications")}
                activeOpacity={0.7}
                style={styles.bellBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Bell size={22} color={colors.text} />
                {unreadCount > 0 && (
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor: colors.pink,
                        borderColor: isDark ? "#090A12" : "#FFFFFF",
                      },
                    ]}
                  >
                    <Text style={styles.badgeText}>
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            )}

            {showAvatar && (
              <Avatar
                src={currentUser?.avatar}
                size={36}
                gradientBorder={true}
                name={currentUser?.name || "User"}
                onPress={() =>
                  router.push(`/(protected)/user/${currentUser?.id || ""}` as any)
                }
              />
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  inner: {
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  leftRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  logo: {
    width: 34,
    height: 34,
    borderRadius: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  rightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  bellBtn: {
    position: "relative",
    padding: 3,
  },
  badge: {
    position: "absolute",
    top: 0,
    right: 0,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    borderWidth: 1.5,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
  },
});
