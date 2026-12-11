import axiosInstance from "../api/axiosInstance";
import API_ENDPOINTS from "../api/apiEndpoint";

/*
 * Browser push for the admin panel.
 *
 * The browser's FCM token is registered through the same
 * POST /notifications/device/register the mobile apps use, so the server's
 * existing push path (helpers/push/dispatchPush.js) delivers to it with no
 * special case.
 *
 * ⚠️ The server keeps ONE token per user (User.fcmToken — see
 * server/docs/NOTIFICATIONS.md §9). The most recently registered browser or
 * phone of an admin is the one that receives pushes.
 *
 * Needs the Firebase web app config of the SAME Firebase project as the
 * server's FCM_PROJECT_ID, in Client/.env:
 *   VITE_FIREBASE_API_KEY, VITE_FIREBASE_PROJECT_ID,
 *   VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_APP_ID,
 *   VITE_FIREBASE_VAPID_KEY
 * Without them every function here is a quiet no-op.
 */

const FIREBASE_CONFIG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY;

// Firebase's own default scope: keeps this worker from controlling the panel's
// pages, so it can never interfere with how the app itself loads.
const SW_SCOPE = "/firebase-cloud-messaging-push-scope";
const TOKEN_STORAGE_KEY = "webPushToken";

export const WEB_PUSH_STATUS = Object.freeze({
  UNCONFIGURED: "unconfigured",
  UNSUPPORTED: "unsupported",
  DEFAULT: "default",
  GRANTED: "granted",
  DENIED: "denied",
});

export const isWebPushConfigured = () =>
  Boolean(
    VAPID_KEY &&
      FIREBASE_CONFIG.apiKey &&
      FIREBASE_CONFIG.projectId &&
      FIREBASE_CONFIG.messagingSenderId &&
      FIREBASE_CONFIG.appId,
  );

/** Where this browser stands, without asking the user anything. */
export const getWebPushStatus = async () => {
  if (!isWebPushConfigured()) return WEB_PUSH_STATUS.UNCONFIGURED;
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    !("serviceWorker" in navigator)
  ) {
    return WEB_PUSH_STATUS.UNSUPPORTED;
  }

  const supported = await loadFirebase()
    .then(({ messagingSdk }) => messagingSdk.isSupported())
    .catch(() => false);
  if (!supported) return WEB_PUSH_STATUS.UNSUPPORTED;

  return Notification.permission;
};

/*
 * The SDK is loaded on demand so it stays out of the main bundle: logout
 * imports this file, and most sessions never need Firebase at all.
 */
let firebasePromise = null;
const loadFirebase = () => {
  if (!firebasePromise) {
    firebasePromise = Promise.all([
      import("firebase/app"),
      import("firebase/messaging"),
    ]).then(([appSdk, messagingSdk]) => ({ appSdk, messagingSdk }));
    // A failed chunk load must not be cached forever.
    firebasePromise.catch(() => {
      firebasePromise = null;
    });
  }
  return firebasePromise;
};

let messaging = null;
const getMessagingInstance = async () => {
  const { appSdk, messagingSdk } = await loadFirebase();
  if (!messaging) {
    const app = appSdk.getApps()[0] || appSdk.initializeApp(FIREBASE_CONFIG);
    messaging = messagingSdk.getMessaging(app);
  }
  return { messaging, messagingSdk };
};

const registerWorker = () =>
  navigator.serviceWorker.register(
    `/firebase-messaging-sw.js?${new URLSearchParams(FIREBASE_CONFIG)}`,
    { scope: SW_SCOPE },
  );

/**
 * Get this browser's push token and register it for the logged-in user.
 *
 * `prompt: true` asks for notification permission if it has not been decided
 * yet — only pass it from a click, browsers ignore or penalise prompts that
 * appear on their own.
 *
 * Never throws.
 *
 * @returns {Promise<{ok: boolean, status: string, error?: string}>}
 */
export const registerWebPush = async ({ prompt = false } = {}) => {
  try {
    const status = await getWebPushStatus();
    if (
      status === WEB_PUSH_STATUS.UNCONFIGURED ||
      status === WEB_PUSH_STATUS.UNSUPPORTED
    ) {
      return { ok: false, status };
    }

    let permission = status;
    if (permission === WEB_PUSH_STATUS.DEFAULT && prompt) {
      permission = await Notification.requestPermission();
    }
    if (permission !== WEB_PUSH_STATUS.GRANTED) {
      return { ok: false, status: permission };
    }

    const registration = await registerWorker();
    const { messaging: instance, messagingSdk } = await getMessagingInstance();
    const token = await messagingSdk.getToken(instance, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration,
    });
    if (!token) {
      return { ok: false, status: permission, error: "No push token issued" };
    }

    await axiosInstance.post(API_ENDPOINTS.NOTIFICATIONS.DEVICE.REGISTER, {
      fcmToken: token,
      platform: "web",
    });
    localStorage.setItem(TOKEN_STORAGE_KEY, token);

    return { ok: true, status: WEB_PUSH_STATUS.GRANTED };
  } catch (error) {
    console.error("[webPush] registration failed:", error);
    return {
      ok: false,
      status: "error",
      error: error?.response?.data?.message || error?.message || "Unknown error",
    };
  }
};

/**
 * Drop this browser's token on the server. Called on logout, while the auth
 * header is still set, so the next person using this browser does not get the
 * previous admin's alerts. Never throws.
 */
export const unregisterWebPush = async () => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return;
  localStorage.removeItem(TOKEN_STORAGE_KEY);

  try {
    await axiosInstance.post(API_ENDPOINTS.NOTIFICATIONS.DEVICE.UNREGISTER, {
      fcmToken: token,
    });
  } catch (error) {
    console.error("[webPush] unregister failed:", error?.message);
  }
};

/**
 * Pushes that arrive while a panel tab is focused. The browser shows nothing
 * for those on its own; the caller decides (a toast).
 *
 * @returns {Promise<() => void>} unsubscribe
 */
export const subscribeForegroundPush = async (handler) => {
  const status = await getWebPushStatus();
  if (status !== WEB_PUSH_STATUS.GRANTED) return () => {};

  try {
    const { messaging: instance, messagingSdk } = await getMessagingInstance();
    return messagingSdk.onMessage(instance, handler);
  } catch (error) {
    console.error("[webPush] foreground listener failed:", error?.message);
    return () => {};
  }
};
