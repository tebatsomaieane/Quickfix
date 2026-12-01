import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
    fetchConversation,
    fetchMyConversations,
    markConversationRead,
    sendMessage
} from "../../services/conversationService";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import Icon from "../../components/ui/Icon";
import { isStreamConnected, onEvent } from "../../services/realtimeService";
import useActionFeedback from "../../hooks/useActionFeedback";
import { formatMessageDay, formatRelativeTime } from "../../lib/format";

const SEND_TIMEOUT_MS = 30000;
const POLL_THREAD_CONNECTED_MS = 30000;
const POLL_THREAD_FALLBACK_MS = 15000;
const POLL_LIST_CONNECTED_MS = 45000;
const POLL_LIST_FALLBACK_MS = 20000;
const PENDING_MATCH_WINDOW_MS = 300000;

const withTimeout = (task, timeoutMs) =>
    new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            reject(new Error("Request timed out"));
        }, timeoutMs);

        task().then(resolve, reject).finally(() => clearTimeout(timer));
    });

function Messages() {
    const { user } = useAuth();
    const { conversationId } = useParams();
    const navigate = useNavigate();

    const [conversations, setConversations] = useState([]);
    const [active, setActive] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [draft, setDraft] = useState("");
    const [query, setQuery] = useState("");

    // Sending goes through the shared feedback path so a dropped connection
    // offers a "Try again" that re-sends the same text, instead of a banner
    // telling the user nothing about what happened to their message.
    const { run, pending: sending, formError: sendError } =
        useActionFeedback();

    const threadEndRef = useRef(null);
    const pendingRef = useRef(new Map());
    const sendSeqRef = useRef(0);
    const listInFlightRef = useRef(false);
    const listQueuedRef = useRef(false);
    const loadListRef = useRef(null);
    const submitRef = useRef(null);
    const threadRefreshRef = useRef({
        inFlight: false,
        queued: false,
        stopped: false
    });

    const isProvider = user?.role === "PROVIDER";
    const basePath = isProvider ? "/provider/messages" : "/customer/messages";

    const nameFor = useCallback(
        (conversation) =>
            isProvider
                ? `${conversation.customer_first_name || ""} ${conversation.customer_last_name || ""}`.trim()
                : `${conversation.provider_first_name || ""} ${conversation.provider_last_name || ""}`.trim(),
        [isProvider]
    );

    const totalUnread = useMemo(
        () =>
            conversations.reduce(
                (sum, conversation) =>
                    sum + (Number(conversation.unread_count) || 0),
                0
            ),
        [conversations]
    );

    // Filtering happens on the already-loaded inbox, so typing in the search
    // box stays instant and never fires a request per keystroke.
    const visibleConversations = useMemo(() => {
        const term = query.trim().toLowerCase();

        if (!term) {
            return conversations;
        }

        return conversations.filter((conversation) =>
            [nameFor(conversation), conversation.request_title]
                .filter(Boolean)
                .some((value) => value.toLowerCase().includes(term))
        );
    }, [conversations, nameFor, query]);

    const loadList = useCallback(({ silent = false } = {}) => {
        if (listInFlightRef.current) {
            listQueuedRef.current = true;

            return;
        }

        listInFlightRef.current = true;

        fetchMyConversations()
            .then((data) => setConversations(data?.data?.conversations || []))
            .catch(() => {
                // A background refresh must not replace a working thread with
                // an error banner; the next tick retries.
                if (!silent) {
                    setError("Unable to load conversations.");
                }
            })
            .finally(() => {
                listInFlightRef.current = false;

                if (listQueuedRef.current) {
                    listQueuedRef.current = false;
                    loadListRef.current?.({ silent: true });
                }
            });
    }, []);

    useEffect(() => {
        loadListRef.current = loadList;
    }, [loadList]);

    // Marking read clears the nav badge, so it may only happen while the user
    // can actually see the thread. A hidden tab polling an open conversation
    // used to consume new messages the user had never looked at.
    const markReadIfVisible = useCallback(
        async (conversation) => {
            if (
                !conversation ||
                !(conversation.unread_count > 0) ||
                (typeof document !== "undefined" &&
                    document.visibilityState !== "visible")
            ) {
                return;
            }

            try {
                await markConversationRead(conversation.id);
                loadList({ silent: true });
            } catch {
                // the next refresh retries
            }
        },
        [loadList]
    );

    // Keeps a just-typed message on screen while a background refresh (poll or
    // real-time hint) lands, so the thread never blinks back a beat mid-chat.
    const mergePending = useCallback((conversation) => {
        setActive((prev) => {
            if (!conversation || !prev || prev.id !== conversation.id) {
                return conversation;
            }

            const serverMessages = conversation.messages || [];
            const serverIds = new Set(
                serverMessages.map((message) => String(message.id))
            );
            const pending = (prev.messages || []).filter((message) => {
                if (!message.pending) {
                    return false;
                }

                const meta = pendingRef.current.get(message.id);

                if (
                    meta?.canonicalId &&
                    serverIds.has(String(meta.canonicalId))
                ) {
                    return false;
                }

                const sentAt =
                    meta?.createdAt ?? Date.parse(message.created_at);

                return !serverMessages.some((candidate) =>
                    candidate.sender_id === message.sender_id &&
                    candidate.message === message.message &&
                    Math.abs(
                        Date.parse(candidate.created_at) - sentAt
                    ) < PENDING_MATCH_WINDOW_MS
                );
            });

            if (pending.length === 0) {
                return conversation;
            }

            return {
                ...conversation,
                messages: [...serverMessages, ...pending]
            };
        });
    }, []);

    const refreshThread = useCallback(async () => {
        if (!conversationId) {
            loadList({ silent: true });

            return;
        }

        const state = threadRefreshRef.current;

        if (state.inFlight) {
            state.queued = true;

            return;
        }

        state.inFlight = true;

        try {
            do {
                state.queued = false;

                if (state.stopped || document.hidden) {
                    break;
                }

                const data = await fetchConversation(conversationId);

                if (state.stopped) {
                    return;
                }

                const conversation = data?.data ?? null;

                mergePending(conversation);
                await markReadIfVisible(conversation);
                loadList({ silent: true });
            } while (
                state.queued &&
                !state.stopped &&
                !document.hidden
            );
        } catch {
            // ignore transient network failures
        } finally {
            state.inFlight = false;
        }
    }, [conversationId, loadList, markReadIfVisible, mergePending]);

    const upsertPending = useCallback(
        (tempId, text, conversationId) => {
            const meta = pendingRef.current.get(tempId);

            setActive((prev) => {
                if (!prev || prev.id !== conversationId) {
                    return prev;
                }

                const bubble = {
                    id: tempId,
                    sender_id: user?.id,
                    message: text,
                    is_read: false,
                    pending: true,
                    created_at: new Date(
                        meta?.createdAt || Date.now()
                    ).toISOString()
                };

                return {
                    ...prev,
                    messages: [
                        ...(prev.messages || []).filter(
                            (message) => message.id !== tempId
                        ),
                        bubble
                    ]
                };
            });
        },
        [user?.id]
    );

    const submitMessage = useCallback(
        async (tempId, text, conversationId) => {
            upsertPending(tempId, text, conversationId);
            setDraft("");

            const { ok, data } = await run(
                () =>
                    withTimeout(
                        () => sendMessage(conversationId, text),
                        SEND_TIMEOUT_MS
                    ),
                {
                    retry: () =>
                        submitRef.current?.(tempId, text, conversationId)
                }
            );

            if (!ok) {
                pendingRef.current.delete(tempId);
                setActive((prev) =>
                    prev && prev.id === conversationId
                        ? {
                              ...prev,
                              messages: (prev.messages || []).filter(
                                  (message) => message.id !== tempId
                              )
                          }
                        : prev
                );
                setDraft(text);

                return;
            }

            const sent = data?.data;
            const meta = pendingRef.current.get(tempId);

            if (meta && sent) {
                meta.canonicalId = sent.id;
            }

            setActive((prev) => {
                if (!prev || prev.id !== conversationId) {
                    return prev;
                }

                const rest = (prev.messages || []).filter(
                    (message) =>
                        message.id !== tempId &&
                        (!sent || String(message.id) !== String(sent.id))
                );

                return {
                    ...prev,
                    messages: sent ? [...rest, sent] : rest
                };
            });

            loadList();
        },
        [loadList, run, upsertPending]
    );

    useEffect(() => {
        submitRef.current = submitMessage;
    }, [submitMessage]);

    useEffect(() => {
        let cancelled = false;

        fetchMyConversations()
            .then((data) => {
                if (cancelled) return;

                setConversations(data?.data?.conversations || []);
            })
            .catch(() => {
                if (!cancelled) {
                    setError("Unable to load conversations.");
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        if (!conversationId) {
            setActive(null);

            return;
        }

        let cancelled = false;

        setLoading(true);

        fetchConversation(conversationId)
            .then(async (data) => {
                if (cancelled) return;

                const conversation = data?.data ?? null;

                setActive(conversation);
                await markReadIfVisible(conversation);
            })
            .catch(() => {
                if (!cancelled) {
                    setError("Unable to load this conversation.");
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [conversationId, markReadIfVisible]);

    // Refresh the open thread - or the inbox when no thread is open - so new
    // messages appear without a manual reload. The polling timer backs off
    // further while the stream is healthy and tightens when it is not; ticks
    // are skipped while the tab is hidden.
    useEffect(() => {
        threadRefreshRef.current = {
            inFlight: false,
            queued: false,
            stopped: false
        };
        pendingRef.current.clear();

        const state = threadRefreshRef.current;
        let timer = null;

        const schedule = () => {
            clearTimeout(timer);

            const connected = isStreamConnected();
            const delay = conversationId
                ? connected
                    ? POLL_THREAD_CONNECTED_MS
                    : POLL_THREAD_FALLBACK_MS
                : connected
                    ? POLL_LIST_CONNECTED_MS
                    : POLL_LIST_FALLBACK_MS;

            timer = setTimeout(() => {
                refreshThread();
                schedule();
            }, delay);
        };

        // Coming back to the tab should show the latest immediately rather
        // than waiting out the rest of the interval.
        const onVisible = () => {
            if (!document.hidden) {
                refreshThread();
                schedule();
            }
        };

        const onReady = () => {
            onVisible();
        };

        schedule();
        document.addEventListener("visibilitychange", onVisible);
        window.addEventListener("focus", onVisible);

        const unsubscribeReady = onEvent("ready", onReady);
        const unsubscribeConversation = onEvent("conversation", refreshThread);

        return () => {
            state.stopped = true;
            clearTimeout(timer);
            document.removeEventListener("visibilitychange", onVisible);
            window.removeEventListener("focus", onVisible);
            unsubscribeReady();
            unsubscribeConversation();
        };
    }, [conversationId, refreshThread]);

    const threadRef = useRef(null);

    // While the user is reading back through history, a new message must not
    // yank them to the bottom. Only follow the conversation when they were
    // already at (or near) the end.
    const stickToBottomRef = useRef(true);

    // Scrolls the thread itself, not the document — `scrollIntoView` on the
    // page would yank the whole screen down on a phone every time a message
    // arrived.
    const scrollToBottom = useCallback(() => {
        requestAnimationFrame(() => {
            const el = threadRef.current;

            if (el) {
                el.scrollTop = el.scrollHeight;
            } else {
                threadEndRef.current?.scrollIntoView({ block: "end" });
            }
        });
    }, []);

    const handleThreadScroll = () => {
        const el = threadRef.current;

        if (!el) {
            return;
        }

        stickToBottomRef.current =
            el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    };

    // Opening a thread (or switching to another) always starts at the newest
    // message, even if the previous thread was scrolled up.
    useEffect(() => {
        stickToBottomRef.current = true;
        scrollToBottom();
    }, [conversationId, scrollToBottom]);

    useEffect(() => {
        if (stickToBottomRef.current) {
            scrollToBottom();
        }
    }, [active?.messages?.length, scrollToBottom]);

    const selectConversation = (id) => {
        navigate(`${basePath}/${id}`);
    };

    const handleSend = async (e) => {
        e.preventDefault();

        const text = draft.trim();

        if (!text || !active || sending) {
            return;
        }

        stickToBottomRef.current = true;

        const conversationId = active.id;
        const tempId = `pending-${Date.now()}-${sendSeqRef.current++}`;

        pendingRef.current.set(tempId, {
            text,
            senderId: user?.id,
            createdAt: Date.now(),
            canonicalId: null
        });

        await submitMessage(tempId, text, conversationId);
    };

    const otherParty = active
        ? isProvider
            ? `${active.customer_first_name} ${active.customer_last_name}`
            : `${active.provider_first_name} ${active.provider_last_name}`
        : "";

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Messages
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    {isProvider
                        ? "Talk to the customers you work with."
                        : "Talk to the businesses you hire."}
                </p>
            </div>

            {error && (
                <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </p>
            )}

            <div className="grid gap-4 lg:grid-cols-3">
                {/* Conversation list — hidden on phones while a thread is open */}
                <Card
                    className={`qf-fill-viewport flex flex-col overflow-hidden lg:h-auto lg:min-h-[420px] lg:col-span-1 ${
                        conversationId ? "hidden lg:flex" : ""
                    }`}
                >
                    <div className="shrink-0 border-b border-slate-100 px-4 py-3">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-500">
                                Conversations
                            </span>
                            {totalUnread > 0 && (
                                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                                    {totalUnread} unread
                                </span>
                            )}
                        </div>

                        <div className="relative mt-2">
                            <Icon
                                name="search"
                                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                type="search"
                                value={query}
                                onChange={(event) =>
                                    setQuery(event.target.value)
                                }
                                placeholder="Search conversations"
                                aria-label="Search conversations"
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
                            />
                        </div>
                    </div>

                    <div className="qf-scroll-x min-h-0 flex-1 divide-y divide-slate-100 overflow-y-auto overscroll-contain">
                        {visibleConversations.map((conversation) => (
                            <button
                                key={conversation.id}
                                type="button"
                                onClick={() =>
                                    selectConversation(conversation.id)
                                }
                                aria-current={
                                    Number(conversationId) === conversation.id
                                        ? "true"
                                        : undefined
                                }
                                className={[
                                    "qf-press-dim flex w-full items-start gap-3 px-4 py-3 text-left transition-colors",
                                    Number(conversationId) === conversation.id
                                        ? "bg-indigo-50"
                                        : "hover:bg-slate-50"
                                ].join(" ")}
                            >
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                                    {(nameFor(conversation) || "?")[0]}
                                </span>

                                <div className="min-w-0 flex-1">
                                    <div className="flex items-baseline justify-between gap-2">
                                        <p className="truncate text-sm font-medium text-slate-900">
                                            {nameFor(conversation) ||
                                                "Conversation"}
                                        </p>
                                        <span className="shrink-0 text-[11px] font-medium text-slate-400">
                                            {formatRelativeTime(
                                                conversation.last_message_at ||
                                                    conversation.created_at
                                            )}
                                        </span>
                                    </div>
                                    <div className="mt-0.5 flex items-center justify-between gap-2">
                                        <p
                                            className={[
                                                "truncate text-sm",
                                                Number(
                                                    conversation.unread_count
                                                ) > 0
                                                    ? "font-medium text-slate-700"
                                                    : "text-slate-500"
                                            ].join(" ")}
                                        >
                                            {conversation.last_message ||
                                                conversation.request_title ||
                                                "No messages yet"}
                                        </p>
                                        {Number(conversation.unread_count) >
                                            0 && (
                                            <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-xs font-bold text-white">
                                                {conversation.unread_count}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </button>
                        ))}

                        {conversations.length === 0 && (
                            <div className="px-4 py-10 text-center text-sm text-slate-400">
                                No conversations yet. A thread opens once a
                                provider is hired for a request.
                            </div>
                        )}

                        {conversations.length > 0 &&
                            visibleConversations.length === 0 && (
                                <div className="px-4 py-10 text-center text-sm text-slate-400">
                                    No conversations match “{query.trim()}”.
                                </div>
                            )}
                    </div>
                </Card>

                {/* Thread */}
                <div
                    className={`${
                        !conversationId
                            ? "hidden lg:block lg:col-span-2"
                            : "lg:col-span-2"
                    }`}
                >
                    {!conversationId || (loading && !active) ? (
                        <Card className="flex min-h-[420px] flex-col items-center justify-center p-8 text-center text-slate-400">
                            <Icon
                                name="chat"
                                className="h-10 w-10 text-slate-300"
                            />
                            <p className="mt-3 text-sm">
                                {loading
                                    ? "Loading conversation..."
                                    : "Select a conversation to start chatting."}
                            </p>
                        </Card>
                    ) : !active ? (
                        <Card className="flex min-h-[420px] flex-col items-center justify-center p-8 text-center">
                            <Icon
                                name="chat"
                                className="h-10 w-10 text-slate-300"
                            />
                            <h2 className="mt-3 font-semibold text-slate-900">
                                Conversation not found
                            </h2>
                            <Link
                                to={basePath}
                                className="mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                            >
                                Back to conversations
                            </Link>
                        </Card>
                    ) : (
                        <Card
                            className="qf-fill-viewport flex flex-col overflow-hidden lg:h-auto lg:min-h-[420px]"
                        >
                            {/* Header */}
                            <div className="flex shrink-0 items-center gap-3 border-b border-slate-100 bg-white px-3 py-2.5 sm:px-4 sm:py-3">
                                <Link
                                    to={basePath}
                                    className="qf-tap-sm -ml-1 shrink-0 rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 lg:hidden"
                                    title="Back"
                                    aria-label="Back to conversations"
                                >
                                    <Icon
                                        name="arrowLeft"
                                        className="h-5 w-5"
                                    />
                                </Link>
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                                    {otherParty[0]}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold text-slate-900">
                                        {otherParty}
                                    </p>
                                    {active.request_title && (
                                        <p className="truncate text-xs text-slate-500">
                                            {active.request_title}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Messages */}
                            <div
                                ref={threadRef}
                                onScroll={handleThreadScroll}
                                className="qf-scroll-x min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain bg-slate-50 p-3 sm:p-4"
                            >
                                {active.messages.length === 0 ? (
                                    <p className="text-center text-sm text-slate-400">
                                        No messages yet. Say hello.
                                    </p>
                                ) : (
                                    active.messages.map(
                                        (message, index) => {
                                            const mine =
                                                message.sender_id === user?.id;
                                            const dayLabel = formatMessageDay(
                                                message.created_at
                                            );
                                            const previous =
                                                index > 0
                                                    ? active.messages[index - 1]
                                                    : null;
                                            const showDay =
                                                dayLabel &&
                                                formatMessageDay(
                                                    previous?.created_at
                                                ) !== dayLabel;
                                            const showReceipt =
                                                mine &&
                                                index ===
                                                    active.messages.length - 1;

                                            return (
                                                <Fragment key={message.id}>
                                                    {showDay && (
                                                        <div className="flex items-center justify-center py-1">
                                                            <span className="rounded-full bg-slate-200/70 px-3 py-0.5 text-[11px] font-semibold text-slate-500">
                                                                {dayLabel}
                                                            </span>
                                                        </div>
                                                    )}

                                                    <div
                                                        className={[
                                                            "qf-msg-in",
                                                            mine
                                                                ? "flex justify-end"
                                                                : "flex justify-start"
                                                        ].join(" ")}
                                                    >
                                                        <div className="max-w-[75%]">
                                                            <div
                                                                className={[
                                                                    "rounded-2xl px-4 py-2 text-sm",
                                                                    message.pending
                                                                        ? "opacity-60"
                                                                        : "",
                                                                    mine
                                                                        ? "rounded-br-sm bg-indigo-600 text-white"
                                                                        : "rounded-bl-sm border border-slate-200 bg-white text-slate-700"
                                                                ].join(" ")}
                                                            >
                                                                <p className="whitespace-pre-wrap break-words">
                                                                    {
                                                                        message.message
                                                                    }
                                                                </p>
                                                                <p
                                                                    className={[
                                                                        "mt-1 text-[10px]",
                                                                        mine
                                                                            ? "text-indigo-200"
                                                                            : "text-slate-400"
                                                                    ].join(" ")}
                                                                >
                                                                    {new Date(
                                                                        message.created_at
                                                                    ).toLocaleTimeString(
                                                                        "en-GB",
                                                                        {
                                                                            hour: "2-digit",
                                                                            minute: "2-digit"
                                                                        }
                                                                    )}
                                                                    {message.pending &&
                                                                        " · Sending…"}
                                                                </p>
                                                            </div>

                                                            {showReceipt &&
                                                                !message.pending && (
                                                                <p
                                                                    className={[
                                                                        "mt-1 text-right text-[10px] font-semibold",
                                                                        message.is_read
                                                                            ? "text-indigo-600"
                                                                            : "text-slate-400"
                                                                    ].join(" ")}
                                                                >
                                                                    {message.is_read
                                                                        ? "Seen"
                                                                        : "Sent"}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </Fragment>
                                            );
                                        }
                                    )
                                )}
                                <div ref={threadEndRef} />
                            </div>

                            {/* Composer */}
                            <form
                                onSubmit={handleSend}
                                noValidate
                                className="shrink-0 border-t border-slate-100 bg-white p-2.5 sm:p-3"
                            >
                                {/* Kept next to the box that caused it: the
                                    composer scrolls independently of the thread,
                                    so a banner at the top of the page would be
                                    off-screen when the failure happens. */}
                                {sendError && (
                                    <p
                                        role="alert"
                                        className="mb-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                                    >
                                        {sendError}
                                    </p>
                                )}

                                <div className="flex items-center gap-2">
                                    <div className="min-w-0 flex-1">
                                        <Input
                                            value={draft}
                                            onChange={(e) =>
                                                setDraft(
                                                    e.target.value.slice(
                                                        0,
                                                        5000
                                                    )
                                                )
                                            }
                                            placeholder="Type a message..."
                                            aria-label="Message"
                                            aria-invalid={
                                                sendError
                                                    ? true
                                                    : undefined
                                            }
                                            enterKeyHint="send"
                                            autoComplete="off"
                                            maxLength={5000}
                                        />

                                        {draft.length > 4500 && (
                                            <p className="mt-1 text-right text-[10px] font-medium text-amber-600">
                                                {draft.length}/5000 characters
                                            </p>
                                        )}
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={!draft.trim()}
                                        loading={sending}
                                        className="shrink-0"
                                        aria-label="Send message"
                                    >
                                        <Icon
                                            name="send"
                                            className="h-4 w-4 sm:hidden"
                                        />
                                        <span className="hidden sm:inline">
                                            Send
                                        </span>
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    )}
                </div>
            </div>

            {loading && conversations.length === 0 && (
                <div className="flex justify-center py-16">
                    <Spinner />
                </div>
            )}
        </div>
    );
}

export default Messages;