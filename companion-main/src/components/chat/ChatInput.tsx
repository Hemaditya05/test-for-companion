"use client";

import React from "react";

interface ChatInputProps {
  message: string;
  setMessage: (v: string) => void;
  onSend: () => void;
  loading: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  message,
  setMessage,
  onSend,
  loading,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSend();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-beige/60 bg-white px-4 py-3 flex items-center gap-3"
    >
      <input
        className="flex-1 px-4 py-2 rounded-soft border border-beige/60 bg-cream focus:outline-none focus:ring-2 focus:ring-bluegrey/40 text-sm text-textdark placeholder:text-textdark/50"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Ask anything, or just share how you're feeling..."
        disabled={loading}
      />
      <button
        type="submit"
        disabled={loading || !message.trim()}
        className="px-5 py-2 rounded-soft bg-bluegrey text-white text-sm font-medium shadow-soft disabled:opacity-50 disabled:cursor-not-allowed hover:bg-bluegrey/90 transition-smooth"
      >
        {loading ? "Thinking..." : "Send"}
      </button>
    </form>
  );
};
