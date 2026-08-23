import https from "node:https";
import dns from "node:dns";
import Expo, { type ExpoPushMessage } from "expo-server-sdk";

const LOG_TAG = "[ExpoPush]";

// Ensure IPv4 is prioritized for external push notification services to avoid IPv6 timeouts
try {
  dns.setDefaultResultOrder("ipv4first");
} catch {
  // Ignored if not supported in current node runtime
}

export interface PushPayload {
  title: string;
  body: string;
  data?: Record<string, unknown>;
  badge?: number;
  sound?: "default" | null;
  channelId?: string;
}

/**
 * Direct HTTPS caller to Expo Push API with IPv4 enforcement and 5s timeout.
 */
async function sendToExpoPushApi(messages: ExpoPushMessage[]): Promise<any> {
  const payload = JSON.stringify(messages);
  const accessToken = process.env.EXPO_ACCESS_TOKEN;

  return new Promise((resolve, reject) => {
    const headers: Record<string, string | number> = {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Accept-Encoding": "gzip, deflate",
      "Content-Length": Buffer.byteLength(payload),
    };

    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }

    const req = https.request(
      {
        hostname: "exp.host",
        port: 443,
        path: "/--/api/v2/push/send",
        method: "POST",
        headers,
        family: 4, // Force IPv4
        timeout: 6000,
      },
      (res) => {
        let rawData = "";
        res.on("data", (chunk) => {
          rawData += chunk;
        });
        res.on("end", () => {
          try {
            const parsed = JSON.parse(rawData);
            resolve(parsed);
          } catch {
            resolve({ data: rawData });
          }
        });
      }
    );

    req.on("timeout", () => {
      req.destroy();
      reject(new Error("Expo Push API request timed out after 6000ms"));
    });

    req.on("error", (err) => {
      reject(err);
    });

    req.write(payload);
    req.end();
  });
}

/**
 * Checks delivery receipts from Expo Push API.
 * Returns FCM-level delivery status (ok / error with DeviceNotRegistered etc.)
 */
async function sendReceiptCheck(ticketIds: string[]): Promise<any> {
  const payload = JSON.stringify({ ids: ticketIds });
  const accessToken = process.env.EXPO_ACCESS_TOKEN;

  return new Promise((resolve, reject) => {
    const headers: Record<string, string | number> = {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Content-Length": Buffer.byteLength(payload),
    };
    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }

    const req = https.request(
      {
        hostname: "exp.host",
        port: 443,
        path: "/--/api/v2/push/getReceipts",
        method: "POST",
        headers,
        family: 4,
        timeout: 8000,
      },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => { raw += chunk; });
        res.on("end", () => {
          try { resolve(JSON.parse(raw)); } catch { resolve({ data: raw }); }
        });
      }
    );
    req.on("timeout", () => { req.destroy(); reject(new Error("Receipt check timed out")); });
    req.on("error", reject);
    req.write(payload);
    req.end();
  });
}

/**
 * Send a push notification to a single Expo push token.
 * Fire-and-forget safe — never throws.
 */
export async function sendPushNotification(
  expoPushToken: string,
  payload: PushPayload
): Promise<void> {
  if (!Expo.isExpoPushToken(expoPushToken)) {
    console.warn(`${LOG_TAG} Invalid Expo push token: ${expoPushToken}`);
    return;
  }

  const message: any = {
    to: expoPushToken,
    title: payload.title,
    body: payload.body,
    data: payload.data ?? {},
    sound: payload.sound ?? "default",
    badge: payload.badge ?? 1,
    channelId: payload.channelId ?? "default",
    priority: "high",
    _displayInForeground: true,
  };

  try {
    const res = await sendToExpoPushApi([message]);
    const tickets = res?.data || [];
    const ticketList = Array.isArray(tickets) ? tickets : [tickets];

    for (const ticket of ticketList) {
      if (ticket.status === "error") {
        console.warn(`${LOG_TAG} Push delivery ticket error:`, ticket.message, ticket.details);
        // If device is not registered, the token is stale — log clearly
        if (ticket.details?.error === "DeviceNotRegistered") {
          console.warn(`${LOG_TAG} ⚠️  Device not registered for token ${expoPushToken}. Token may be stale.`);
        }
      } else if (ticket.status === "ok" && ticket.id) {
        console.log(`${LOG_TAG} Push ticket accepted ✅ id=${ticket.id}`);
        // Check the receipt after a delay to see final FCM delivery status
        setTimeout(async () => {
          try {
            const receiptRes = await sendReceiptCheck([ticket.id]);
            const receipt = receiptRes?.data?.[ticket.id];
            if (receipt?.status === "error") {
              console.warn(`${LOG_TAG} ❌ FCM receipt error for ticket ${ticket.id}:`, receipt.message, receipt.details);
              if (receipt.details?.error === "DeviceNotRegistered") {
                console.warn(`${LOG_TAG} Token ${expoPushToken} is no longer valid (DeviceNotRegistered).`);
              }
            } else if (receipt?.status === "ok") {
              console.log(`${LOG_TAG} FCM delivered successfully ✅ ticket=${ticket.id}`);
            }
          } catch (receiptErr) {
            console.warn(`${LOG_TAG} Receipt check failed:`, receiptErr);
          }
        }, 5000);
      }
    }
  } catch (error: any) {
    console.warn(`${LOG_TAG} Push notification dispatch note:`, error.message || error);
  }
}

/**
 * Send push notifications to multiple tokens in batched chunks.
 * Fire-and-forget safe — never throws.
 */
export async function sendBatchPushNotifications(
  expoPushTokens: string[],
  payload: PushPayload
): Promise<void> {
  const validTokens = expoPushTokens.filter((token) => Expo.isExpoPushToken(token));

  if (validTokens.length === 0) {
    return;
  }

  const messages: any[] = validTokens.map((to) => ({
    to,
    title: payload.title,
    body: payload.body,
    data: payload.data ?? {},
    sound: payload.sound ?? "default",
    badge: payload.badge ?? 1,
    channelId: payload.channelId ?? "default",
    priority: "high",
    _displayInForeground: true,
  }));

  try {
    const res = await sendToExpoPushApi(messages);
    console.log(`${LOG_TAG} Batch push processed:`, Array.isArray(res?.data) ? `${res.data.length} tickets` : "ok");
  } catch (error: any) {
    console.warn(`${LOG_TAG} Batch push dispatch note:`, error.message || error);
  }
}
