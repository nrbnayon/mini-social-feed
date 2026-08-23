# 🗄️ Database & Schema Design

MiniSocial uses **MongoDB** managed through **Mongoose ODM**. Schemas are designed for high-concurrency feeds, multi-device authentication, threaded nested comments, and fast relational lookups.

---

## 1. Collections & Schemas

### 1.1 `users`
| Field | Type | Modifiers / Indexes | Description |
|:---|:---|:---|:---|
| `_id` | `ObjectId` | Auto-generated | Primary identifier |
| `name` | `String` | Required, trimmed | User's display name |
| `username` | `String` | Required, unique, lowercase, index | User's unique handle |
| `email` | `String` | Required, unique, lowercase, index | Account email |
| `passwordHash` | `String` | `select: false` | Bcrypt password hash (12 rounds) |
| `avatar` | `String` | Optional URL | User profile avatar |
| `coverImage` | `String` | Optional URL | Profile header banner |
| `bio` | `String` | Max 300 chars | User bio |
| `verified` | `Boolean` | Default: `false` | Blue checkmark verification status |
| `followers` | `[ObjectId]` | Ref: `User`, index | Array of user IDs who follow this user |
| `following` | `[ObjectId]` | Ref: `User`, index | Array of user IDs this user follows |
| `refreshTokens`| `[String]` | `select: false` | Active rotating refresh tokens (max 5) |
| `expoPushToken`| `String` | Optional | Device token for push notifications |

---

### 1.2 `posts`
| Field | Type | Modifiers / Indexes | Description |
|:---|:---|:---|:---|
| `_id` | `ObjectId` | Auto-generated | Primary identifier |
| `author` | `ObjectId` | Ref: `User`, required, index | Post author |
| `content` | `String` | Required, max 2000 chars | Post text content |
| `images` | `[String]` | Optional array | Attached image URLs |
| `likeCount` | `Number` | Default: 0, index | Denormalized count for fast feed sorting |
| `commentCount`| `Number` | Default: 0 | Denormalized total comments + replies count |
| `createdAt` | `Date` | Timestamp, index (desc) | Post creation timestamp |

---

### 1.3 `comments`
| Field | Type | Modifiers / Indexes | Description |
|:---|:---|:---|:---|
| `_id` | `ObjectId` | Auto-generated | Primary identifier |
| `post` | `ObjectId` | Ref: `Post`, required, index | Target post |
| `author` | `ObjectId` | Ref: `User`, required | Comment author |
| `content` | `String` | Required, max 500 chars | Comment body text |
| `parentId` | `ObjectId` | Ref: `Comment`, default: `null`, index | Parent comment ID for nested threads |
| `replyTo` | `ObjectId` | Ref: `User`, default: `null` | Tagged author being replied to |
| `createdAt` | `Date` | Timestamp, index (asc) | Comment creation timestamp |

---

### 1.4 `likes`
| Field | Type | Modifiers / Indexes | Description |
|:---|:---|:---|:---|
| `_id` | `ObjectId` | Auto-generated | Primary identifier |
| `post` | `ObjectId` | Ref: `Post`, required | Liked post |
| `user` | `ObjectId` | Ref: `User`, required | User who liked the post |
| *(Index)* | `Compound` | `unique: { post: 1, user: 1 }` | Prevents duplicate likes at DB level |

---

### 1.5 `notifications`
| Field | Type | Modifiers / Indexes | Description |
|:---|:---|:---|:---|
| `_id` | `ObjectId` | Auto-generated | Primary identifier |
| `recipient` | `ObjectId` | Ref: `User`, required, index | User receiving notification |
| `sender` | `ObjectId` | Ref: `User`, required | User triggering event |
| `type` | `String` | Enum: `like`, `comment`, `reply`, `follow` | Notification category |
| `post` | `ObjectId` | Ref: `Post`, optional | Associated post |
| `comment` | `ObjectId` | Ref: `Comment`, optional | Associated comment |
| `read` | `Boolean` | Default: `false`, index | Unread/read status |
| `createdAt` | `Date` | Timestamp, index (desc) | Notification timestamp |

---

## 2. Denormalization & Performance Strategy

1. **Denormalized Counters (`likeCount`, `commentCount`)**: Increment/decrement atomically with `$inc` on interaction mutations to avoid expensive aggregation queries on feed fetches.
2. **Follow Relations (`followers`, `following` arrays)**: Storing user IDs in arrays allows single-query `$in` filtering for Following feeds and $push / $pull atomic updates.
3. **Compound Indexes**:
   - `likes: { post: 1, user: 1 }` (unique)
   - `posts: { createdAt: -1 }`
   - `notifications: { recipient: 1, read: 1, createdAt: -1 }`
