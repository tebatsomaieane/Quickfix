// QuickFix real-time event bus (Server-Sent Events).
//
// Controllers push lightweight events keyed by user id; each user's open
// EventSource receives them as a stream while the underlying data still
// lives in the database (the source of truth). The client treats these
// events as "something changed, refetch" signals, so a dropped or missing
// stream degrades gracefully back to the existing polling.
//
// NOTE: this bus is in-memory and per-process. A single Railway instance
// works as-is; with multiple instances you would swap this for Redis
// pub/sub. Clients keep polling as a safety net either way.

const clients = new Map();
const heartbeats = new WeakMap();
const HEARTBEAT_MS = 20000;
const RECONNECT_DELAY_MS = 3000;

const writeRaw = (res, chunk) => {
    if (res.writableEnded || res.destroyed) {
        return false;
    }

    try {
        res.write(chunk);

        return true;
    } catch {
        return false;
    }
};

const sseHeaders = (res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    res.flushHeaders();
    writeRaw(res, `retry: ${RECONNECT_DELAY_MS}\n\n`);
};

const writeEvent = (res, event, data) => {
    if (!/^[a-zA-Z][\w-]*$/.test(event)) {
        return false;
    }

    return writeRaw(res, `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
};

// Unsubscribe a response from a user's set.
const unsubscribe = (userId, res) => {
    const set = clients.get(userId);

    if (!set) {
        return;
    }

    set.delete(res);

    if (set.size === 0) {
        clients.delete(userId);
    }
};

const cleanupClient = (userId, res) => {
    const heartbeat = heartbeats.get(res);

    if (heartbeat) {
        clearInterval(heartbeat);
        heartbeats.delete(res);
    }

    unsubscribe(userId, res);
};

const safePayload = (event, payload) => {
    const at =
        typeof payload?.at === "string"
            ? payload.at
            : new Date().toISOString();

    if (event === "conversation") {
        return {
            conversationId: payload?.conversationId,
            at
        };
    }

    if (event === "notification") {
        return {
            type: typeof payload?.type === "string" ? payload.type : undefined,
            at
        };
    }

    return { at };
};

// Subscribe a user's SSE response to push events. Returns a cleanup fn.
const subscribe = (userId, res) => {
    if (!userId) {
        return () => {};
    }

    if (!clients.has(userId)) {
        clients.set(userId, new Set());
    }

    clients.get(userId).add(res);

    // Send a ready event so the client knows the stream is live.
    writeEvent(res, "ready", { at: new Date().toISOString() });

    const heartbeat = setInterval(() => {
        if (!writeRaw(res, ": ping\n\n")) {
            cleanupClient(userId, res);
        }
    }, HEARTBEAT_MS);

    heartbeat.unref?.();
    heartbeats.set(res, heartbeat);

    const cleanup = () => {
        cleanupClient(userId, res);
    };

    res.on("close", cleanup);
    res.on("error", cleanup);

    return cleanup;
};

// Push an event to a single user's open streams. Errors are swallowed - a
// stale/broken socket must never break the caller's flow.
const pushToUser = (userId, event, payload) => {
    if (!userId || !clients.has(userId)) {
        return;
    }

    try {
        const set = clients.get(userId);
        const safe = safePayload(event, payload);

        for (const res of set) {
            if (!writeEvent(res, event, safe)) {
                cleanupClient(userId, res);
            }
        }
    } catch {
        // Best-effort push only.
    }
};

// Message sent in a conversation: notify both participants.
const pushConversation = (userId, conversationId, message) => {
    pushToUser(userId, "conversation", {
        conversationId,
        at: new Date().toISOString()
    });
};

module.exports = {
    sseHeaders,
    subscribe,
    pushToUser,
    pushConversation
};
