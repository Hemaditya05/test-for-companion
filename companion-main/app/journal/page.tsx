"use client";

import { useEffect, useState } from "react";
import JournalEditor from "@/components/JournalEditor";
import DoodleCanvas, { RitualType } from "@/components/DoodleCanvas";

const DOODLE_PROMPTS = [
  "Draw what your stress looks like right now.",
  "Draw a safe place where you feel held.",
  "Draw the feeling you want to move toward.",
  "Draw the thing you wish you could say but can't put into words.",
];

const MOODS = [
  { id: "anger", label: "Anger" },
  { id: "calm", label: "Calm" },
  { id: "confused", label: "Confused" },
  { id: "hopeful", label: "Hopeful" },
] as const;

type MoodId = (typeof MOODS)[number]["id"] | null;
type DoodleMode = "single" | "pair";
type PairSide = "before" | "after";

type DoodleEntry = {
  id: string;
  created_at: string;
  entry_type: string | null;
  doodle_image: string | null;
  doodle_after_image: string | null;
  doodle_mood: string | null;
  doodle_prompt: string | null;
};

type JournalEntry = {
  id: string;
  user_id: string;
  title: string | null;
  content: string | null;
  created_at: string;
  mood_summary: string | null;
  entry_type: string | null;
};

export default function JournalPage() {
  const [activeTab, setActiveTab] = useState<"journal" | "doodle">("journal");

  // ---------- written journal state ----------
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [loadingJournals, setLoadingJournals] = useState(false);

  // current entry we are editing (includes “freshly created”)
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);

  // ---------- doodle state ----------
  const [promptIndex, setPromptIndex] = useState(0);
  const [selectedMood, setSelectedMood] = useState<MoodId>(null);

  const [doodleMode, setDoodleMode] = useState<DoodleMode>("single");
  const [pairSide, setPairSide] = useState<PairSide>("before");
  const [beforeImage, setBeforeImage] = useState<string | null>(null);
  const [afterImage, setAfterImage] = useState<string | null>(null);

  const [doodleEntries, setDoodleEntries] = useState<DoodleEntry[]>([]);
  const [loadingDoodles, setLoadingDoodles] = useState(false);

  type ToastType = "success" | "error" | "info";

  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
    visible: boolean;
  }>({
    message: "",
    type: "info",
    visible: false,
  });

  function showToast(message: string, type: ToastType = "info") {
    setToast({ message, type, visible: true });

    // auto-hide after 2.5s
    setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2500);
  }

  // while you stay on the page, all doodle saves update this id
  const [activeDoodleId, setActiveDoodleId] = useState<string | null>(null);

  // ================ WRITTEN JOURNAL LOGIC ================

  async function loadJournalEntries() {
    try {
      setLoadingJournals(true);
      const res = await fetch("/api/journal/list", {
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok) {
        console.error("List journals error:", json.error);
        return;
      }

      const list: JournalEntry[] = (json.entries || []).filter(
        (e: JournalEntry) =>
          !e.entry_type ||
          e.entry_type === "text" ||
          e.entry_type === "journal" ||
          e.entry_type === "written"
      );

      setJournalEntries(list);
    } catch (err) {
      console.error("List journals catch:", err);
    } finally {
      setLoadingJournals(false);
    }
  }

  // while user stays on page: first save = create, later saves = update same row
  async function handleSaveJournal(title: string, content: string) {
    // If we already have an entry (either an old one or a fresh one we just created),
    // keep updating that same row.
    if (editingEntry) {
      const res = await fetch(`/api/journal/${editingEntry.id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update entry");
      }

      // keep editing this updated entry
      setEditingEntry(data.journal as JournalEntry);
      await loadJournalEntries();
      return;
    }

    // First time: create a new row and immediately treat it as "editingEntry"
    const response = await fetch("/api/journal/save", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Failed to save");
    }

    const created = data.journal as JournalEntry;
    setEditingEntry(created); // now further saves will update this row
    await loadJournalEntries();
  }

  async function handleDeleteEntry(entry: JournalEntry) {
    const ok = window.confirm("Delete this journal entry permanently?");
    if (!ok) return;

    try {
      const res = await fetch(`/api/journal/${entry.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const json = await res.json();
      if (!res.ok) {
        console.error("Delete journal error:", json);
        alert(json.error || "Failed to delete entry (check Supabase policy)");
        return;
      }

      if (editingEntry?.id === entry.id) {
        setEditingEntry(null);
      }
      await loadJournalEntries();
    } catch (e: any) {
      console.error("Delete journal catch:", e);
      alert(e?.message || "Failed to delete entry");
    }
  }

  const nextPrompt = () => {
    setPromptIndex((prev) => (prev + 1) % DOODLE_PROMPTS.length);
  };

  const prevPrompt = () => {
    setPromptIndex((prev) =>
      prev === 0 ? DOODLE_PROMPTS.length - 1 : prev - 1
    );
  };

  const selectedMoodLabel =
    MOODS.find((m) => m.id === selectedMood)?.label || null;

  // ================ DOODLE SAVE / LOAD ================

  async function saveSingleDoodle(image: string) {
    try {
      const payload = {
        doodleImage: image,
        doodleAfterImage: null,
        doodleMode: "single",
        doodleMood: selectedMood || null,
        doodlePrompt: DOODLE_PROMPTS[promptIndex],
      };

      let res: Response;
      if (activeDoodleId) {
        // update same doodle while on this page
        res = await fetch(`/api/journal/${activeDoodleId}`, {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        // first save: create
        res = await fetch("/api/journal/save", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save doodle");

      // keep updating this same doodle row until page is left/refreshed
      setActiveDoodleId(data.journal.id as string);
      showToast("Doodle saved to your journal.", "success");
      await loadDoodles();
    } catch (e: any) {
      console.error("Save doodle error:", e);
      showToast(e?.message || "Failed to save doodle", "error");
    }
  }

  async function savePairDoodle() {
    if (!beforeImage || !afterImage) {
      showToast("Capture both BEFORE and AFTER snapshots first.", "error");
      return;
    }

    try {
      const payload = {
        doodleImage: beforeImage,
        doodleAfterImage: afterImage,
        doodleMode: "pair",
        doodleMood: selectedMood || null,
        doodlePrompt: DOODLE_PROMPTS[promptIndex],
      };

      let res: Response;
      if (activeDoodleId) {
        res = await fetch(`/api/journal/${activeDoodleId}`, {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/journal/save", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save doodle pair");

      setActiveDoodleId(data.journal.id as string);
      showToast("Before–After doodle saved to your journal.", "success");
      await loadDoodles();
      setBeforeImage(null);
      setAfterImage(null);
    } catch (e: any) {
      console.error("Save doodle pair error:", e);
      showToast(e?.message || "Failed to save doodle pair", "error");
    }
  }

  const handlePairSnapshot = (image: string) => {
    if (pairSide === "before") {
      setBeforeImage(image);
      showToast("Saved BEFORE snapshot.", "info");
    } else {
      setAfterImage(image);
      showToast("Saved AFTER snapshot.", "info");
    }
  };

  const onRitual = (type: RitualType, moodLabel?: string | null) => {
    console.log("Ritual used:", type, "mood:", moodLabel || "none");
  };

  const loadDoodles = async () => {
    try {
      setLoadingDoodles(true);
      const res = await fetch("/api/journal/list", {
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok) {
        console.error("List doodles error:", json.error);
        return;
      }
      const list: DoodleEntry[] = (json.entries || []).filter(
        (e: DoodleEntry) =>
          e.entry_type === "doodle-single" || e.entry_type === "doodle-pair"
      );
      setDoodleEntries(list);
    } catch (e) {
      console.error("List doodles catch:", e);
    } finally {
      setLoadingDoodles(false);
    }
  };

  async function handleDeleteDoodle(entry: DoodleEntry) {
    const ok = window.confirm("Delete this doodle permanently?");
    if (!ok) return;

    try {
      const res = await fetch(`/api/journal/${entry.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok) {
        console.error("Delete doodle error:", json);
        showToast("Failed to delete doodle (check Supabase policy)");
        return;
      }

      if (activeDoodleId === entry.id) {
        setActiveDoodleId(null);
      }
      await loadDoodles();
    } catch (e: any) {
      console.error("Delete doodle catch:", e);
      showToast("Failed to delete doodle", "error");
    }
  }

  useEffect(() => {
    loadJournalEntries();
    loadDoodles();
  }, []);

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        <h1 className="text-3xl font-serif text-textdark font-semibold">
          Journal
        </h1>
        {/* under PageHeader in app/chat/page.tsx */}
        <p className="mt-1 text-[11px] text-textdark/50">
          If messages stop sending or something feels off, try logging out and
          logging back in. That refreshes your secure session.
        </p>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-beige/60">
          <button
            onClick={() => setActiveTab("journal")}
            className={`px-4 py-2 rounded-t-soft text-sm font-medium transition-smooth ${
              activeTab === "journal"
                ? "bg-white text-textdark border-x border-t border-beige/60 -mb-px"
                : "text-textdark/70 hover:text-textdark"
            }`}
          >
            Written Journal
          </button>
          <button
            onClick={() => setActiveTab("doodle")}
            className={`px-4 py-2 rounded-t-soft text-sm font-medium transition-smooth ${
              activeTab === "doodle"
                ? "bg-white text-textdark border-x border-t border-beige/60 -mb-px"
                : "text-textdark/70 hover:text-textdark"
            }`}
          >
            Doodle Lab
          </button>
        </div>

        {/* ========== WRITTEN TAB ========== */}
        {activeTab === "journal" && (
          <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)]">
            {/* editor */}
            <div>
              <JournalEditor
                key={editingEntry ? editingEntry.id : "new"}
                mode={editingEntry ? "edit" : "create"}
                initialTitle={editingEntry?.title ?? ""}
                initialContent={editingEntry?.content ?? ""}
                onSave={handleSaveJournal}
                onCancelEdit={() => setEditingEntry(null)}
              />
            </div>

            {/* history sidebar */}
            <aside className="rounded-soft border border-beige/50 bg-white/95 p-4 shadow-subtle flex flex-col gap-3 max-h-[600px]">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-sm font-semibold font-serif text-textdark">
                  Your entries
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingEntry(null)}
                  className="text-[11px] text-bluegrey hover:underline"
                >
                  + New
                </button>
              </div>

              <div className="text-[11px] text-textdark/60">
                Click an entry to edit. Delete will permanently remove it.
              </div>

              <div className="mt-1 flex-1 overflow-y-auto space-y-2 pr-1">
                {loadingJournals && (
                  <p className="text-xs text-textdark/60">Loading entries…</p>
                )}

                {!loadingJournals && journalEntries.length === 0 && (
                  <p className="text-xs text-textdark/60">
                    Your written entries will show up here.
                  </p>
                )}

                {journalEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="group border border-beige/50 rounded-soft px-3 py-2 bg-cream/60 hover:bg-cream cursor-pointer transition-smooth"
                    onClick={() => setEditingEntry(entry)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-textdark line-clamp-1">
                          {entry.title || "Untitled entry"}
                        </p>
                        <p className="text-[11px] text-textdark/70 line-clamp-2">
                          {entry.content || ""}
                        </p>
                      </div>
                    </div>

                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-[10px] text-textdark/50">
                        {new Date(entry.created_at).toLocaleString()}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingEntry(entry);
                          }}
                          className="text-[10px] text-bluegrey hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteEntry(entry);
                          }}
                          className="text-[10px] text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        )}

        {/* ========== DOODLE TAB ========== */}
        {activeTab === "doodle" && (
          <div className="rounded-soft border border-beige/50 bg-white/90 p-6 shadow-subtle space-y-4">
            {/* Mode toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setDoodleMode("single")}
                  className={`px-3 py-1 rounded-full border transition-smooth ${
                    doodleMode === "single"
                      ? "bg-bluegrey text-white border-bluegrey"
                      : "border-beige/70 text-textdark/80 hover:bg-cream/80"
                  }`}
                >
                  Single page
                </button>
                <button
                  type="button"
                  onClick={() => setDoodleMode("pair")}
                  className={`px-3 py-1 rounded-full border transition-smooth ${
                    doodleMode === "pair"
                      ? "bg-bluegrey text-white border-bluegrey"
                      : "border-beige/70 text-textdark/80 hover:bg-cream/80"
                  }`}
                >
                  Before–After
                </button>
              </div>

              {doodleMode === "pair" && (
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setPairSide("before")}
                    className={`px-3 py-1 rounded-full border transition-smooth ${
                      pairSide === "before"
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "border-beige/70 text-textdark/80 hover:bg-cream/80"
                    }`}
                  >
                    BEFORE
                  </button>
                  <button
                    type="button"
                    onClick={() => setPairSide("after")}
                    className={`px-3 py-1 rounded-full border transition-smooth ${
                      pairSide === "after"
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "border-beige/70 text-textdark/80 hover:bg-cream/80"
                    }`}
                  >
                    AFTER
                  </button>
                </div>
              )}
            </div>

            {/* Prompt + mood bar */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-2 md:max-w-xl">
                <button
                  type="button"
                  onClick={prevPrompt}
                  className="px-2 py-1 text-xs rounded-soft border border-beige/70 text-textdark/70 hover:bg-cream/80 transition-smooth"
                >
                  Prev
                </button>
                <div className="text-sm text-textdark/80">
                  {DOODLE_PROMPTS[promptIndex]}
                </div>
                <button
                  type="button"
                  onClick={nextPrompt}
                  className="px-2 py-1 text-xs rounded-soft border border-beige/70 text-textdark/70 hover:bg-cream/80 transition-smooth"
                >
                  Next
                </button>
              </div>

              <div className="flex flex-wrap gap-1">
                {MOODS.map((m2) => (
                  <button
                    key={m2.id}
                    type="button"
                    onClick={() =>
                      setSelectedMood((prev) => (prev === m2.id ? null : m2.id))
                    }
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-smooth ${
                      selectedMood === m2.id
                        ? "bg-bluegrey text-white border-bluegrey"
                        : "border-beige/70 text-textdark/80 hover:bg-cream/80"
                    }`}
                  >
                    {m2.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs text-textdark/60">
              Use the prompt if it helps, or ignore it and just scribble what
              needs to leave your system. You can burn / tear / wash the page
              when you&apos;re ready to let go. If you want to keep a record,
              save the doodle into your journal.
            </p>

            {/* Single mode */}
            {doodleMode === "single" && (
              <DoodleCanvas
                mood={selectedMoodLabel}
                onRitual={onRitual}
                onSaveImage={saveSingleDoodle}
              />
            )}

            {/* Pair mode */}
            {doodleMode === "pair" && (
              <div className="space-y-3">
                <p className="text-xs text-textdark/70">
                  Right now you are editing:{" "}
                  <span className="font-semibold">
                    {pairSide === "before"
                      ? "BEFORE (how it feels now)"
                      : "AFTER (how you want to feel)"}
                  </span>
                </p>

                <DoodleCanvas
                  mood={selectedMoodLabel}
                  onRitual={onRitual}
                  onSaveImage={handlePairSnapshot}
                />

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div>
                      BEFORE:{" "}
                      {beforeImage ? "captured ✅" : "not captured yet"}
                    </div>
                    <div>
                      AFTER: {afterImage ? "captured ✅" : "not captured yet"}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={savePairDoodle}
                    className="px-4 py-2 rounded-soft bg-bluegrey text-white hover:bg-bluegrey/90 transition-smooth"
                  >
                    Save Before–After to Journal
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Recent doodles with delete button */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-serif font-semibold text-textdark">
              Recent doodles
            </h2>
            <button
              type="button"
              onClick={loadDoodles}
              className="text-xs text-textdark/70 underline-offset-2 hover:underline"
            >
              {loadingDoodles ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {doodleEntries.length === 0 && !loadingDoodles && (
            <p className="text-xs text-textdark/60">
              Your doodles will appear here after you save them.
            </p>
          )}

          {doodleEntries.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {doodleEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-soft border border-beige/60 bg-white overflow-hidden shadow-subtle relative group"
                >
                  {/* delete pill */}
                  <button
                    type="button"
                    onClick={() => handleDeleteDoodle(entry)}
                    className="absolute top-1 right-1 z-10 px-2 py-[2px] rounded-full bg-black/60 text-[10px] text-white opacity-0 group-hover:opacity-100 transition-smooth"
                  >
                    Delete
                  </button>

                  <div className="aspect-[4/3] bg-cream flex">
                    {entry.entry_type === "doodle-pair" &&
                    entry.doodle_after_image ? (
                      <>
                        <img
                          src={entry.doodle_image || ""}
                          alt="doodle before"
                          className="w-1/2 h-full object-cover border-r border-beige/60"
                        />
                        <img
                          src={entry.doodle_after_image}
                          alt="doodle after"
                          className="w-1/2 h-full object-cover"
                        />
                      </>
                    ) : (
                      <img
                        src={entry.doodle_image || ""}
                        alt="doodle"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="p-2 space-y-1">
                    {entry.doodle_mood && (
                      <div className="text-[10px] uppercase tracking-wide text-textdark/60">
                        {entry.doodle_mood}
                      </div>
                    )}
                    {entry.doodle_prompt && (
                      <div className="text-[11px] text-textdark/80 line-clamp-2">
                        {entry.doodle_prompt}
                      </div>
                    )}
                    <div className="text-[10px] text-textdark/50">
                      Doodle from:{" "}
                      {new Date(entry.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Toast popup */}
      {toast.visible && (
        <div className="fixed bottom-4 right-4 z-50">
          <div
            className={`rounded-soft px-4 py-3 shadow-medium border text-sm
              ${
                toast.type === "success"
                  ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                  : toast.type === "error"
                  ? "bg-red-50 border-red-300 text-red-900"
                  : "bg-blue-50 border-blue-200 text-blue-900"
              }`}
          >
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}
