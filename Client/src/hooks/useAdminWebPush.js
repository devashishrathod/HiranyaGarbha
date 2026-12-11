import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import {
  WEB_PUSH_STATUS,
  getWebPushStatus,
  registerWebPush,
  subscribeForegroundPush,
} from "../utils/webPush";

// The query keys NotificationBell uses for its badge and list.
const BELL_KEYS = [["my-notifications"], ["my-notifications-unread"]];

/**
 * Keeps browser push working for a logged-in admin.
 *
 * - Re-registers the token on every visit once permission has been granted
 *   (it never prompts — that happens from the Settings page button). Firebase
 *   rotates tokens, and the server keeps one per user, so a stale one would
 *   quietly stop delivering.
 * - Foreground pushes become a toast and refresh the bell immediately instead
 *   of waiting for its one-minute poll.
 * - A click on a background notification focuses this tab and the service
 *   worker asks it to open the notification's route.
 *
 * Admins only: a doctor's registered token is their phone, and registering
 * this browser would take it over.
 */
const useAdminWebPush = (user) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isAdmin = user?.role === "admin";
  const userId = user?._id || user?.id;

  useEffect(() => {
    if (!isAdmin) return undefined;

    let cancelled = false;
    let unsubscribe = () => {};

    (async () => {
      const status = await getWebPushStatus();
      if (cancelled || status !== WEB_PUSH_STATUS.GRANTED) return;

      await registerWebPush();
      if (cancelled) return;

      unsubscribe = await subscribeForegroundPush((payload) => {
        BELL_KEYS.forEach((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        );

        const title = payload?.notification?.title || "New notification";
        const body = payload?.notification?.body || "";
        toast(body ? `${title}\n${body}` : title, { icon: "🔔", duration: 6000 });
      });
      if (cancelled) unsubscribe();
    })();

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [isAdmin, userId, queryClient]);

  useEffect(() => {
    if (!isAdmin || !("serviceWorker" in navigator)) return undefined;

    const onWorkerMessage = (event) => {
      const { type, path } = event.data || {};
      if (type === "WEB_PUSH_NAVIGATE" && typeof path === "string" && path.startsWith("/")) {
        navigate(path);
      }
    };

    navigator.serviceWorker.addEventListener("message", onWorkerMessage);
    return () =>
      navigator.serviceWorker.removeEventListener("message", onWorkerMessage);
  }, [isAdmin, navigate]);
};

export default useAdminWebPush;
