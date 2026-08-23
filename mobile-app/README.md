# 📱 MiniSocial — Mobile Application

A premium, state-of-the-art social media mobile application built with **React Native**, **Expo SDK 54**, **TypeScript**, **Expo Router**, **TailwindCSS (NativeWind)**, and **TanStack Query (React Query)**.

---

## ✨ Features & User Experience

- **Seamless Feed Stream**: Facebook-style clean feed with instant optimistic likes, threaded comments, and deep-link sharing.
- **Following & Explore Feed**: Tab-based switching between **For You** (public feed) and **Following** (posts by creators you follow), plus dedicated **Explore Screen** with creator carousels and following stories.
- **Threaded Nested Comments**: Multi-tier Facebook-style reply hierarchy with "View X more replies" and collapsed reply roll-up under root parent comments.
- **Push & In-App Real-Time Alerts**: Real-time push notifications via Expo Notifications and live WebSocket updates via Socket.io.
- **Dynamic Theming**: Light mode by default with full support for Dark and System appearance modes, persisted locally.
- **Smooth Animated Skeleton Loaders**: Pulsing skeleton placeholders during loading states for an instant, responsive feel.
- **Offline & Token Auto-Refresh**: Background token refresh with Axios interceptors and offline query caching.

---

## 🛠️ Tech Stack

- **Framework**: [Expo SDK 54](https://expo.dev) with Expo Router (File-based navigation)
- **Language**: TypeScript (Strict mode, zero compilation warnings)
- **Server State**: [TanStack Query v5](https://tanstack.com/query) (React Query)
- **Client State**: [Zustand](https://github.com/pmndrs/zustand)
- **Styling**: NativeWind (TailwindCSS) + Custom design tokens & Lucide icons
- **Real-Time**: Socket.io Client (`socket.io-client`)
- **Notifications**: `expo-notifications`, `expo-device`, and `expo-constants`
- **Storage**: `@react-native-async-storage/async-storage`

---

## ⚙️ Setup & Installation

### 1. Prerequisites
- Node.js (v18 or higher)
- Expo Go on physical device (iOS/Android) or Android Studio / Xcode Simulator

### 2. Install Dependencies
```bash
cd mobile-app
npm install
```

### 3. Configure API Connection
The app automatically extracts the backend host IP from Expo Constants when running in development. If you need a manual override, create `.env`:
```env
EXPO_PUBLIC_API_URL=http://<YOUR_LAN_IP>:5000/api
```

### 4. Start Development Server
```bash
# Start with clear cache
npx expo start -c
```
Scan the QR code with **Expo Go** on Android or the Camera app on iOS.

---

## 📂 Project Structure

```
mobile-app/
├── assets/                  # App icons, splash screens, and images
├── src/
│   ├── app/                 # Expo Router file-based screens
│   │   ├── _layout.tsx      # Root providers (Theme, Query, Auth, Sockets)
│   │   ├── (auth)/          # Login & Registration screens
│   │   └── (protected)/     # Protected app screens (Feed, Explore, Post, User, Settings)
│   ├── components/
│   │   ├── comments/        # CommentSheet, CommentThreadItem, CommentItem
│   │   ├── feed/            # PostCard, CreatePostModal, ShareModal
│   │   ├── Shared/          # Avatar, LogoutModal, Toast
│   │   ├── Skeleton/        # PostCardSkeleton, FeedSkeletonList
│   │   └── ui/              # AppHeader, Button, Input, BackButton
│   ├── constants/           # Colors, Gradients, Config
│   ├── context/             # ThemeContext (Light/Dark/System)
│   ├── hooks/               # usePostsQuery, useUsersQuery, useNotificationsQuery, useRealtimeEvents
│   ├── lib/                 # utils, storage, socket
│   ├── services/            # api, auth, post, user, pushNotifications
│   ├── store/               # auth.store, useToastStore
│   └── types/               # TypeScript interfaces & DTOs
└── tailwind.config.js       # NativeWind Tailwind configuration
```
