"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  MessageCircle,
  Plus,
  Trash2,
  X,
  ChevronRight,
  Pencil,
} from "lucide-react";
import { ChatWindow, ChatMessage } from "@/components/chat/ChatWindow";
import { ChatInput } from "@/components/chat/ChatInput";

interface ChatSession {
  id: string;
  title: string | null;
  created_at: string;
  last_message_at?: string | null;
}

interface ChatUIProps {
  userId: string;
}

const ChatUI: React.FC<ChatUIProps> = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const initialLoadDone = useRef(false);

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) || null;

  // ---------------------------
  // Load sessions on first mount
  // ---------------------------
  useEffect(() => {
    if (initialLoadDone.current) return;
    initialLoadDone.current = true;

    (async () => {
      try {
        const res = await fetch("/api/chat/sessions", {
          credentials: "include",
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load sessions");

        const list: ChatSession[] = json.sessions || json || [];
        setSessions(list);

        if (list.length > 0) {
          setActiveSessionId(list[0].id);
        } else {
          await handleNewChat();
        }
      } catch (err) {
        console.error("[ChatUI] load sessions error:", err);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------------------
  // Load messages when active session changes
  // ---------------------------
  useEffect(() => {
    if (!activeSessionId) {
      setMessages([]);
      return;
    }

    (async () => {
      try {
        const res = await fetch(
          `/api/chat/history?sessionId=${activeSessionId}`,
          { credentials: "include" }
        );
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load messages");

        const list: ChatMessage[] = json.messages || json || [];
        setMessages(list);
      } catch (err) {
        console.error("[ChatUI] load messages error:", err);
      }
    })();
  }, [activeSessionId]);

  // ---------------------------
  // New chat
  // ---------------------------
  const handleNewChat = async () => {
    try {
      const res = await fetch("/api/chat/sessions", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "New chat" }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not create chat");

      const session: ChatSession = json.session || json;
      setSessions((prev) => [session, ...prev]);
      setActiveSessionId(session.id);
      setMessages([]);
    } catch (err: any) {
      console.error("[ChatUI] new chat error:", err);
      alert(err?.message || "Failed to create new chat");
    }
  };

  // ---------------------------
  // Rename chat
  // ---------------------------
  const handleRenameSession = async (sessionId: string, title?: string) => {
    const current = sessions.find((s) => s.id === sessionId);
    const initialTitle = title || current?.title || "New chat";

    const newTitle =
      title ??
      window.prompt("Rename this chat:", initialTitle)?.trim() ??
      "";

    if (!newTitle) return;

    try {
      const res = await fetch(`/api/chat/sessions/${sessionId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to rename chat");

      const updated: ChatSession = json.session || json;

      setSessions((prev) =>
        prev.map((s) => (s.id === sessionId ? updated : s))
      );
    } catch (err: any) {
      console.error("[ChatUI] rename chat error:", err);
      alert(err?.message || "Could not rename chat");
    }
  };

  // ---------------------------
  // Delete chat
  // ---------------------------
  const handleDeleteSession = async (sessionId: string) => {
    const ok = window.confirm(
      "Delete this conversation? This cannot be undone."
    );
    if (!ok) return;

    try {
      const res = await fetch(`/api/chat/sessions/${sessionId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to delete chat");

      setSessions((prev) => prev.filter((s) => s.id !== sessionId));

      if (activeSessionId === sessionId) {
        const remaining = sessions.filter((s) => s.id !== sessionId);
        const next = remaining[0] ?? null;
        setActiveSessionId(next?.id ?? null);
        setMessages([]);
      }
    } catch (err: any) {
      console.error("[ChatUI] delete chat error:", err);
      alert(err?.message || "Could not delete chat");
    }
  };

  // ---------------------------
  // Send message
  // ---------------------------
  const handleSend = async () => {
    if (!input.trim() || !activeSessionId) return;

    const text = input.trim();
    setInput("");
    setLoading(true);

    // optimistic user message
    const localUserMessage: ChatMessage = {
      id: `local-${Date.now()}`,
      role: "user",
      content: text,
      created_at: new Date().toISOString(),
      emotion: undefined,
    };

    setMessages((prev) => [...prev, localUserMessage]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          sessionId: activeSessionId,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Chat failed");

      const assistantText: string = json.answer || "";
      const em = json.emotion || null;

      // patch emotion + assistant reply
      setMessages((prev) => {
        const updated = [...prev];
        const idx = updated.findIndex((m) => m.id === localUserMessage.id);
        if (idx !== -1) {
          updated[idx] = { ...updated[idx], emotion: em };
        }

        const assistantMessage: ChatMessage = {
          id: json.id || `assistant-${Date.now()}`,
          role: "assistant",
          content: assistantText,
          created_at: new Date().toISOString(),
          emotion: em,
        };

        updated.push(assistantMessage);
        return updated;
      });

      // if this is the first meaningful user message, use it as chat title
      const currentSession = sessions.find((s) => s.id === activeSessionId);
      if (
        currentSession &&
        (!currentSession.title || currentSession.title === "New chat")
      ) {
        const autoTitle =
          text.length > 40 ? text.slice(0, 40).trim() + "…" : text.trim();
        await handleRenameSession(activeSessionId, autoTitle);
      }

      // refresh sessions list (timestamps/snippets)
      try {
        const sRes = await fetch("/api/chat/sessions", {
          credentials: "include",
        });
        const sJson = await sRes.json();
        if (sRes.ok) {
          setSessions(sJson.sessions || sJson || []);
        }
      } catch {
        /* non-critical */
      }
    } catch (err: any) {
      console.error("[ChatUI] send error:", err);
      alert(err?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------
  // Render
  // ---------------------------
  return (
    <div className="h-full rounded-soft-lg border border-beige/60 bg-white shadow-medium flex overflow-hidden">
      {/* SIDEBAR */}
      {sidebarOpen && (
        <aside className="w-64 md:w-72 bg-cream/80 border-r border-beige/60 flex flex-col">
          {/* Sidebar header */}
          <div className="px-4 py-3 border-b border-beige/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-full bg-white shadow-subtle">
                <MessageCircle className="h-4 w-4 text-bluegrey" />
              </div>
              <span className="text-sm font-semibold text-textdark">
                Chats
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleNewChat}
                className="p-1.5 rounded-full bg-bluegrey text-white hover:bg-bluegrey/90 transition-smooth"
                title="New chat"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-full border border-beige/60 bg-white hover:bg-cream transition-smooth"
                title="Hide sidebar"
              >
                <X className="h-4 w-4 text-textdark/70" />
              </button>
            </div>
          </div>

          {/* Sessions list */}
          <div className="flex-1 overflow-y-auto">
            {sessions.length === 0 ? (
              <div className="p-4 text-xs text-textdark/60">
                No conversations yet. Create a new chat to begin.
              </div>
            ) : (
              <ul className="py-1">
                {sessions.map((s) => {
                  const isActive = s.id === activeSessionId;
                  return (
                    <li
                      key={s.id}
                      className={`flex items-center justify-between gap-2 px-3 py-2 text-xs cursor-pointer border-l-4 ${
                        isActive
                          ? "bg-white border-bluegrey"
                          : "border-transparent hover:bg-white/70"
                      }`}
                      onClick={() => setActiveSessionId(s.id)}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-textdark truncate">
                          {s.title || "New chat"}
                        </div>
                        <div className="text-[10px] text-textdark/60 truncate">
                          {new Date(s.created_at).toLocaleString()}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="p-1 rounded-full hover:bg-cream"
                        title="Delete chat"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSession(s.id);
                        }}
                      >
                        <Trash2 className="h-3 w-3 text-textdark/50" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>
      )}

      {/* MAIN AREA */}
      <div className="flex-1 flex flex-col">
        {/* Top bar */}
        <div className="px-4 py-3 border-b border-beige/60 bg-cream/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="p-1.5 rounded-full border border-beige/60 bg-white hover:bg-cream transition-smooth"
                title="Show sidebar"
              >
                <ChevronRight className="h-4 w-4 text-textdark/70" />
              </button>
            )}
            <div>
              <div className="text-sm font-semibold text-textdark">
                {activeSession?.title || "New chat"}
              </div>
              <div className="text-[11px] text-textdark/60">
                {activeSession
                  ? new Date(activeSession.created_at).toLocaleString()
                  : ""}
              </div>
            </div>
          </div>

          {activeSession && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleRenameSession(activeSession.id)}
                className="hidden md:inline-flex items-center gap-1 text-[11px] text-textdark/70 hover:text-textdark"
              >
                <Pencil className="h-3 w-3" />
                <span>Rename</span>
              </button>
              <button
                type="button"
                onClick={() => handleDeleteSession(activeSession.id)}
                className="hidden md:inline-flex items-center gap-1 text-[11px] text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-3 w-3" />
                <span>Delete chat</span>
              </button>
            </div>
          )}
        </div>

        {/* Messages */}
        <ChatWindow messages={messages} />

        {/* Input */}
        <ChatInput
          message={input}
          setMessage={setInput}
          onSend={handleSend}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default ChatUI;
