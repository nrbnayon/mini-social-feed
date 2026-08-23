import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme as useNativeWindColorScheme } from "nativewind";
import React, { createContext, useContext, useEffect, useState } from "react";
import { Appearance, ColorSchemeName, useColorScheme } from "react-native";
import { Colors, ThemeColors } from "@/constants/theme";

export type ThemeMode = "light" | "dark" | "system";

interface ThemeContextValue {
  /** The effective active theme ("light" or "dark") */
  theme: "light" | "dark";
  isDark: boolean;
  colors: ThemeColors;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => Promise<void>;
  toggleTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_STORAGE_KEY = "min_social_feed_theme_mode";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { setColorScheme } = useNativeWindColorScheme();

  // Reactive hook from React Native that updates immediately on system theme change
  const systemColorScheme = useColorScheme();

  const [deviceColorScheme, setDeviceColorScheme] = useState<ColorSchemeName>(
    systemColorScheme || Appearance.getColorScheme()
  );
  // Default to light mode
  const [mode, setModeState] = useState<ThemeMode>("light");

  useEffect(() => {
    if (systemColorScheme) {
      setDeviceColorScheme(systemColorScheme);
    }
  }, [systemColorScheme]);

  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setDeviceColorScheme(colorScheme);
    });
    return () => subscription.remove();
  }, []);

  // Load persisted theme preference on mount
  useEffect(() => {
    (async () => {
      try {
        const savedMode = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (
          savedMode === "light" ||
          savedMode === "dark" ||
          savedMode === "system"
        ) {
          setModeState(savedMode);
        } else {
          setModeState("light");
        }
      } catch (e) {
        console.error("Failed to load theme mode", e);
        setModeState("light");
      }
    })();
  }, []);

  // Calculate active effective theme accurately
  const currentDeviceTheme = deviceColorScheme || Appearance.getColorScheme() || "light";
  const effectiveTheme: "light" | "dark" =
    mode === "system"
      ? currentDeviceTheme === "dark"
        ? "dark"
        : "light"
      : mode;

  // Sync NativeWind colorScheme strictly with effectiveTheme
  useEffect(() => {
    setColorScheme(effectiveTheme);
  }, [effectiveTheme, setColorScheme]);

  const setMode = async (newMode: ThemeMode) => {
    setModeState(newMode);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newMode);
    } catch (e) {
      console.error("Failed to save theme mode", e);
    }
  };

  const toggleTheme = async () => {
    const nextMode = effectiveTheme === "dark" ? "light" : "dark";
    await setMode(nextMode);
  };

  const colors = Colors[effectiveTheme];
  const isDark = effectiveTheme === "dark";

  return (
    <ThemeContext.Provider
      value={{
        theme: effectiveTheme,
        isDark,
        colors,
        mode,
        setMode,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useAppTheme must be used within a ThemeProvider");
  }
  return context;
}
