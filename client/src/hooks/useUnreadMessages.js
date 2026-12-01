import { useCallback, useEffect, useRef, useState } from "react";
import { fetchMyConversations } from "../services/conversationService";
import { isStreamConnected, onEvent } from "../services/realtimeService";

// Total unread message count across every conversation, kept fresh enough to
// drive the nav badge without hammering the API:
//
//   - a single lightweight list fetch every 45s while the stream is healthy
//     (20s when it is not), skipped entirely while the tab is hidden;
//   - an immediate refresh on the real-time "conversation" hint, debounced so
//     a burst of messages produces one fetch, not one per message.
export function useUnreadMessages(enabled = true) {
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

                const data = await fetchMyConversations();

                if (stopped.current) {
                    return;
                }

                const conversations = data?.data?.conversations || [];

                setUnread(
                    conversations.reduce(
                        (total, conversation) =>
                            total + (Number(conversation.unread_count) || 0),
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

            const delay = isStreamConnected() ? 45000 : 20000;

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
            debounce = setTimeout(flush, 300);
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

        const unsubscribeHint = onEvent("conversation", onHint);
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

export default useUnreadMessages;
