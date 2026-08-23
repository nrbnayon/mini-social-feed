import Constants from "expo-constants";

const PRODUCTION_API_URL = "https://mini-social-feed-dmlb.onrender.com/api";

function getApiUrl(): string {
  // 1. Explicit production / environment URL
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && !envUrl.includes("localhost") && !envUrl.includes("127.0.0.1") && !envUrl.startsWith("http://10.") && !envUrl.startsWith("http://192.168.")) {
    return envUrl;
  }

  // 2. In production builds (__DEV__ === false), ALWAYS use production backend
  if (!__DEV__) {
    return envUrl || PRODUCTION_API_URL;
  }

  // 3. Dynamic host extraction from Expo development server (for local dev Expo Go)
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
    (Constants as any).manifest?.debuggerHost;

  if (hostUri) {
    const hostIp = hostUri.split(":")[0];
    if (hostIp) {
      return `http://${hostIp}:5000/api`;
    }
  }

  // 4. Default fallback
  return envUrl || PRODUCTION_API_URL;
}

export const API_URL = getApiUrl();
