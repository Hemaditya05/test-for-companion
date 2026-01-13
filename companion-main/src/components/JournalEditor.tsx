"use client";

import { useState, useEffect } from "react";
import { Save, Loader2, X } from "lucide-react";

interface JournalEditorProps {
  initialTitle?: string;
  initialContent?: string;
  mode?: "create" | "edit";
  onSave: (title: string, content: string) => Promise<void>;
  onCancelEdit?: () => void;
}

export default function JournalEditor({
  initialTitle = "",
  initialContent = "",
  mode = "create",
  onSave,
  onCancelEdit,
}: JournalEditorProps) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setTitle(initialTitle);
  }, [initialTitle]);

  useEffect(() => {
    setContent(initialContent);
  }, [initialContent]);

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      alert("Please fill in both title and content");
      return;
    }

    setIsSaving(true);
    try {
      await onSave(title, content);
      if (mode === "create") {
        setTitle("");
        setContent("");
      }
    } catch (error: any) {
      console.error("Save error:", error);
      alert(error?.message || "Failed to save journal entry");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="rounded-soft border border-beige/50 bg-white/90 p-6 shadow-subtle md:p-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-serif font-semibold text-textdark">
          {mode === "edit" ? "Edit journal entry" : "New journal entry"}
        </h2>
        {mode === "edit" && onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="flex items-center gap-1 text-xs text-textdark/70 hover:text-textdark"
          >
            <X className="h-3 w-3" />
            Cancel edit
          </button>
        )}
      </div>

      <div className="mb-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Journal entry title..."
          className="w-full px-4 py-3 rounded-soft bg-cream border border-beige/50 focus:outline-none focus:ring-2 focus:ring-bluegrey/30 text-textdark placeholder:text-textdark/50 font-serif text-base md:text-xl"
        />
      </div>

      <div className="mb-4">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your thoughts here..."
          className="w-full min-h-[260px] md:min-h-[340px] px-4 py-3 rounded-soft bg-cream border border-beige/50 focus:outline-none focus:ring-2 focus:ring-bluegrey/30 text-textdark placeholder:text-textdark/50 leading-relaxed resize-none"
        />
      </div>

      <div className="flex items-center justify-between">
        <div className="text-xs md:text-sm text-textdark/70">
          {content.length} characters
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving || !title.trim() || !content.trim()}
          className="flex items-center space-x-2 px-6 py-3 rounded-soft bg-bluegrey text-white hover:bg-bluegrey/90 disabled:opacity-50 disabled:cursor-not-allowed transition-smooth shadow-soft font-medium text-sm"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="h-5 w-5" />
              <span>{mode === "edit" ? "Update entry" : "Save entry"}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
