"use client";

import React, { useEffect, useRef } from "react";

export interface ChatEmotion {
  sentiment: string;
  sentimentScore?: number;
  llamaEmotion?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
  emotion?: ChatEmotion | null;
}

interface ChatWindowProps {
  messages: ChatMessage[];
}

function getEmotionLabel(em?: ChatEmotion | null): string | undefined {
  if (!em) return undefined;
  return em.llamaEmotion || em.sentiment;
}

function getEmotionChipClasses(label?: string): string {
  if (!label) return "bg-slate-200 text-slate-700";

  const e = label.toLowerCase();
  if (e.includes("sad")) return "bg-sky-100 text-sky-800";
  if (e.includes("anx") || e.includes("stress"))
    return "bg-amber-100 text-amber-800";
  if (e.includes("ang")) return "bg-rose-100 text-rose-800";
  if (e.includes("joy") || e.includes("happy"))
    return "bg-emerald-100 text-emerald-800";
  if (e.includes("confus")) return "bg-violet-100 text-violet-800";

  return "bg-slate-200 text-slate-700";
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ messages }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto px-4 py-4 bg-cream/60 space-y-3"
    >
      {messages.map((msg) => {
        const isUser = msg.role === "user";
        const emotionLabel = getEmotionLabel(msg.emotion);
        const chipClasses = getEmotionChipClasses(emotionLabel);

        return (
          <div
            key={msg.id}
            className={`flex ${isUser ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-soft px-4 py-3 shadow-subtle text-sm leading-relaxed ${
                isUser
                  ? "bg-bluegrey text-white"
                  : "bg-white border border-beige/60 text-textdark"
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.content}</div>

              {/* time, right-aligned */}
              <div
                className={`mt-1 text-[10px] ${
                  isUser ? "text-white/70" : "text-textdark/50"
                } text-right`}
              >
                {new Date(msg.created_at).toLocaleTimeString()}
              </div>

              {/* EMOTION CHIP – bottom-left highlighted */}
              {emotionLabel && (
                <div className="mt-1">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium italic ${chipClasses}`}
                  >
                    Detected: {emotionLabel}
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {messages.length === 0 && (
        <div className="h-full flex items-center justify-center text-xs text-textdark/60">
          Start typing below to begin a new conversation.
        </div>
      )}
    </div>
  );
};
