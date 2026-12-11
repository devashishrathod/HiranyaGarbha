/* global firebase, importScripts, clients */
/*
 * Browser push for the admin panel (Firebase Cloud Messaging).
 *
 * Registered by src/utils/webPush.js. The Firebase web config arrives in this
 * script's query string, because a service worker in /public cannot read
 * Vite's import.meta.env. None of those values are secret — they are the same
 * public keys the page itself ships.
 *
 * While the panel is in the background, a push carrying a `notification` block
 * is shown by the Firebase SDK below. A tab in the foreground receives it in
 * the page instead (onMessage in src/hooks/useAdminWebPush.js).
 */

/*
 * Our click handler is registered BEFORE the Firebase SDK loads so that it
 * runs first. The server puts a panel route such as "/contact-inquiries" in
 * `data.deepLink`; open that, or focus an open panel tab and send it there.
 */
self.addEventListener("notificationclick", (event) => {
  const stored = event.notification?.data || {};
  const payload = stored.FCM_MSG || stored;
  const deepLink = payload?.data?.deepLink;
  const path =
    typeof deepLink === "string" && deepLink.startsWith("/") ? deepLink : "/";

  event.notification.close();
  event.stopImmediatePropagation();

  event.waitUntil(
    (async () => {
      const windows = await clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      const panel = windows.find(
        (client) => new URL(client.url).origin === self.location.origin,
      );

      if (panel) {
        await panel.focus();
        panel.postMessage({ type: "WEB_PUSH_NAVIGATE", path });
        return;
      }

      await clients.openWindow(new URL(path, self.location.origin).href);
    })(),
  );
});

importScripts(
  "https://www.gstatic.com/firebasejs/12.19.0/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/12.19.0/firebase-messaging-compat.js",
);

const params = new URL(self.location.href).searchParams;
const config = {
  apiKey: params.get("apiKey"),
  projectId: params.get("projectId"),
  messagingSenderId: params.get("messagingSenderId"),
  appId: params.get("appId"),
};

if (config.apiKey && config.projectId && config.messagingSenderId && config.appId) {
  firebase.initializeApp(config);
  // Registers the push listener that displays background notifications.
  firebase.messaging();
}
