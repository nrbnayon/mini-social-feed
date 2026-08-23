# 🚀 MiniSocial — Backend API & Real-Time Server

High-performance, production-grade REST API and Real-Time WebSocket backend built with **Node.js**, **Express**, **TypeScript**, **MongoDB (Mongoose)**, and **Socket.io**. Powers the MiniSocial mobile client with instant push notifications, nested comment threads, optimistic interactions, and creator following.

---

## 🛠️ Tech Stack & Architecture

- **Runtime**: Node.js (ES Modules, TypeScript)
- **Framework**: Express 4.x
- **Database**: MongoDB via Mongoose ODM
- **Real-Time**: Socket.io (user-specific rooms for real-time alerts & feed updates)
- **Push Notifications**: Expo Server SDK (`expo-server-sdk`)
- **Validation**: Zod schema validation
- **Authentication**: JWT (Access Token 15m + Rotating Refresh Token in MongoDB)
- **Security**: Helmet, CORS, Rate Limiting, Bcrypt password hashing

---

## ⚙️ Environment Variables

Create a `.env` file in the `backend/` directory:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=mongodb://localhost:27017/mini-social-feed
JWT_SECRET=your_super_secret_jwt_access_key
JWT_REFRESH_SECRET=your_super_secret_jwt_refresh_key
EXPO_ACCESS_TOKEN=your_expo_access_token_optional
```

---

## 🏃 Running the Server

```bash
# 1. Install dependencies
npm install

# 2. Run development server (hot-reload via tsx watch)
npm run dev

# 3. Type check
npx tsc --noEmit

# 4. Build for production
npm run build

# 5. Start production build
npm start
```

Default server URL: `http://localhost:5000` (or `http://<LAN-IP>:5000` for physical mobile devices).  
Health check endpoint: `GET http://localhost:5000/health`

---

## 📡 API Endpoint Overview

All endpoints return a standardized response envelope:
```json
{
  "success": true,
  "message": "Description of result",
  "data": { ... }
}
```

### 1. Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `POST` | `/api/auth/register` | Public | Register new user account |
| `POST` | `/api/auth/login` | Public | Login with email/username + password |
| `POST` | `/api/auth/refresh-token` | Public | Exchange refresh token for new tokens |
| `GET` | `/api/auth/me` | Protected | Fetch authenticated user profile |
| `PUT` | `/api/auth/edit-profile` | Protected | Update profile (name, bio, avatar, cover) |
| `POST` | `/api/auth/logout` | Protected | Invalidate session refresh token |
| `POST` | `/api/auth/device-token` | Protected | Register Expo push token for notifications |
| `GET` | `/api/auth/notifications` | Protected | Fetch user notifications with unread count |
| `PATCH` | `/api/auth/notifications/:id/read` | Protected | Mark single notification as read |
| `PATCH` | `/api/auth/notifications/read-all` | Protected | Mark all notifications as read |

### 2. Users & Social Graph (`/api/users`)
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `GET` | `/api/users/suggestions` | Protected | Recommended creators not yet followed |
| `GET` | `/api/users/following` | Protected | List creators currently followed by user |
| `POST` | `/api/users/:id/follow` | Protected | Toggle follow/unfollow user (triggers notification) |
| `GET` | `/api/users/:id` | Protected | Public creator profile with computed follower stats |

### 3. Posts & Comments (`/api/posts`)
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `GET` | `/api/posts` | Public | Paginated feed (`?page=1&limit=20`) |
| `POST` | `/api/posts` | Protected | Create new post |
| `GET` | `/api/posts/:id` | Public | Get single post details |
| `DELETE` | `/api/posts/:id` | Protected | Delete post (author only) |
| `POST` | `/api/posts/:id/like` | Protected | Toggle like on post |
| `POST` | `/api/posts/:id/comments` | Protected | Add comment or threaded reply (`parentId`, `replyTo`) |
| `DELETE` | `/api/posts/:postId/comments/:commentId` | Protected | Delete comment (author only) |

---

## 🔔 Real-Time & Push Notification Flow

1. **Push Token Registration**: Mobile app acquires Expo push token on startup and sends to `POST /api/auth/device-token`.
2. **Action Triggers**: When a user Likes a post, Comments on a post/reply, or Follows another user:
   - MongoDB creates a [`Notification`](file:///e:/Techzu%20Task/min-social-feed/mini-social-feed/backend/src/models/Notification.ts) record (`type: "like" | "comment" | "reply" | "follow"`).
   - Server emits a real-time WebSocket event via Socket.io to the recipient's room (`notification:new`).
   - Server sends a rich native push notification via **Expo Push Notification Service**.
