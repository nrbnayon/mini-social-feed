# 🏛️ System Architecture

MiniSocial is composed of a decoupled two-tier architecture: an **Express TypeScript Backend** paired with an **Expo React Native Mobile Client**, synchronized via **REST APIs**, **Socket.io WebSockets**, and **Expo Push Notifications**.

---

## 1. Backend Architecture (`/backend`)

```
HTTP / WebSocket Request
         │
         ▼
┌───────────────────────────────────────┐
│ Express Router (/api/auth, /posts, …) │
└──────────────────┬────────────────────┘
                   │
                   ▼
┌───────────────────────────────────────┐
│ Middlewares (requireAuth, validation) │
└──────────────────┬────────────────────┘
                   │
                   ▼
┌───────────────────────────────────────┐
│ Controllers (Translate HTTP to DTO)   │
└──────────────────┬────────────────────┘
                   │
                   ▼
┌───────────────────────────────────────┐
│ Service Layer (Business Logic)        │
│  ├─ Auth & Token Rotation Service     │
│  ├─ Post & Feed Aggregation Service   │
│  ├─ Threaded Comment Service          │
│  ├─ Follow & Social Graph Service     │
│  └─ Notification & Push Relay Service │
└──────────────────┬────────────────────┘
                   │
                   ▼
┌───────────────────────────────────────┐
│ Mongoose Models & MongoDB Database    │
│  (User, Post, Comment, Like, Notif)   │
└───────────────────────────────────────┘
```

### Architectural Principles
- **Separation of Concerns**: Controllers only handle HTTP status codes, request parsing, and formatting JSON envelopes. All validation, state mutations, and external events live in the Service layer.
- **Push & Real-Time Decoupling**: Push notifications and Socket.io events are fire-and-forget; delivery failures never abort database transactions.
- **Strict Typing**: Shared DTOs and Zod validation ensure full end-to-end type safety.

---

## 2. Mobile Client Architecture (`/mobile-app`)

```
Expo Router File-Based Navigation (src/app/)
                    │
                    ▼
┌────────────────────────────────────────────────────────┐
│ Global Context & Store Layer                           │
│  ├─ ThemeContext (Light / Dark / System Appearance)    │
│  ├─ Zustand AuthStore (Persistent JWT & User State)    │
│  └─ TanStack Query Cache (Automatic Invalidation)      │
└───────────────────┬────────────────────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────────────────────┐
│ UI & Component Layer                                   │
│  ├─ Feed & PostCard (Optimistic Reactions)             │
│  ├─ CommentThreadItem (Nested Reply Trees)             │
│  ├─ AppHeader (Branded Icons & Safe Area Management)   │
│  └─ Skeleton Placeholders (Zero-Layout Shift)          │
└───────────────────┬────────────────────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────────────────────┐
│ Networking & Communication Layer                       │
│  ├─ Axios Instance (Silent 401 Token Refresh Intercept)│
│  ├─ Socket.io Client (Real-time Event Listeners)       │
│  └─ Expo Notifications Service (Push Token Lifecycle)  │
└────────────────────────────────────────────────────────┘
```

### Key Client Highlights
- **Optimistic UI Updates**: Likes and Follow/Unfollow actions toggle instantly on the UI while sending network mutations in the background.
- **Token Auto-Refresh Queue**: If an access token expires mid-session, Axios queues pending requests, fetches a new token, and replays requests seamlessly.
