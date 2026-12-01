import { useCallback, useEffect, useRef, useState } from "react";
import { fetchMyNotifications } from "../services/notificationService";
import { isStreamConnected, onEvent } from "../services/realtimeService";

// Total unread notification count for the shared nav.
//
// The dashboard layout keeps its own counter while a workspace is open; this
// hook covers the public shell, where a signed-in user can still see that
// something arrived without opening their dashboard. Polling stays slower
// than the message badge - notifications are not a live conversation - and is
// skipped entirely while the tab is hidden.
export function useUnreadNotifications(enabled = true) {
    const [unread, setUnread] = useState(0);
    const inFlight = useRef(false);
    const queued = useRef(false);
    const stopped = useRef(false);

    const refresh = useCallback(async () => {
        if (!enabled || stopped.current) {
            return;
        }

        if (inFlight.current) {
            queued.current = true;

            return;
        }

        inFlight.current = true;

        try {
            do {
                queued.current = false;

                const data = await fetchMyNotifications();
                const notifications = data?.data?.notifications || [];

                if (stopped.current) {
                    return;
                }

                setUnread(
                    notifications.reduce(
                        (total, notification) =>
                            total + (notification.is_read ? 0 : 1),
                        0
                    )
                );
            } while (queued.current && !document.hidden && !stopped.current);
        } catch {
            // badge is non-critical; the next tick retries
        } finally {
            inFlight.current = false;
        }
    }, [enabled]);

    useEffect(() => {
        stopped.current = false;

        if (!enabled) {
            setUnread(0);

            return () => {
                stopped.current = true;
            };
        }

        let timer = null;
        let debounce = null;

        const schedule = () => {
            clearTimeout(timer);

            const delay = isStreamConnected() ? 90000 : 45000;

            timer = setTimeout(() => {
                if (!document.hidden) {
                    refresh();
                }

                schedule();
            }, delay);
        };

        const flush = () => {
            if (!document.hidden) {
                refresh();
            }
        };

        const onVisible = () => {
            if (!document.hidden) {
                refresh();
                schedule();
            }
        };

        const onHint = () => {
            clearTimeout(debounce);
            debounce = setTimeout(flush, 500);
        };

        const onReady = () => {
            clearTimeout(debounce);
            flush();
            schedule();
        };

        refresh();
        schedule();

        document.addEventListener("visibilitychange", onVisible);
        window.addEventListener("focus", onVisible);

        const unsubscribeHint = onEvent("notification", onHint);
        const unsubscribeReady = onEvent("ready", onReady);

        return () => {
            stopped.current = true;
            clearTimeout(debounce);
            clearTimeout(timer);
            document.removeEventListener("visibilitychange", onVisible);
            window.removeEventListener("focus", onVisible);
            unsubscribeHint();
            unsubscribeReady();
        };
    }, [enabled, refresh]);

    return { unread, refresh };
}

export default useUnreadNotifications;
