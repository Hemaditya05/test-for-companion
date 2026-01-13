"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export type RitualType = "burn" | "tear" | "wash" | "destroy";

type ToolType = "pen" | "eraser" | "label";
type BackgroundType = "blank" | "dots" | "split" | "box";

interface DoodleCanvasProps {
  mood?: string | null;
  onRitual?: (type: RitualType, moodLabel?: string | null) => void;
  onSaveImage?: (image: string) => void;
}

export default function DoodleCanvas({
  mood,
  onRitual,
  onSaveImage,
}: DoodleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawing = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  const [brushColor, setBrushColor] = useState("#111827");
  const [brushSize, setBrushSize] = useState(4);
  const [activeRitual, setActiveRitual] = useState<RitualType | null>(null);
  const [snapshot, setSnapshot] = useState<string | null>(null);

  // NEW: tool + backgrounds
  const [tool, setTool] = useState<ToolType>("pen");
  const [background, setBackground] = useState<BackgroundType>("blank");

  // NEW: eraser size (small / large)
  const [eraserSize, setEraserSize] = useState<"small" | "large">("small");

  // NEW: undo / redo history
  const [history, setHistory] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);

  // initialise blank snapshot once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const blank = canvas.toDataURL("image/png");
    setHistory([blank]);
  }, []);

  const getPos = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ("touches" in e) {
      const touch = (e as React.TouchEvent<HTMLCanvasElement>).touches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    } else {
      const me = e as React.MouseEvent<HTMLCanvasElement>;
      return {
        x: (me.clientX - rect.left) * scaleX,
        y: (me.clientY - rect.top) * scaleY,
      };
    }
  };

  // helper to restore a snapshot onto canvas
  const restoreFromDataURL = (url: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = url;
  };

  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    e.preventDefault();
    if (activeRitual) return;

    // label tool
    if (tool === "label") {
      const text = window.prompt("Add a tiny label (1–2 words):");
      if (!text) return;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const pos = getPos(e);

      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = brushColor;
      ctx.font = "12px system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textBaseline = "top";
      ctx.fillText(text, pos.x, pos.y);
      ctx.restore();

      const dataUrl = canvas.toDataURL("image/png");
      setHistory((prev) => [...prev, dataUrl]);
      setRedoStack([]);
      return;
    }

    const pos = getPos(e);
    isDrawing.current = true;
    lastPoint.current = pos;
  };

  const stopDrawing = () => {
    if (!isDrawing.current) {
      isDrawing.current = false;
      lastPoint.current = null;
      return;
    }

    isDrawing.current = false;
    lastPoint.current = null;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL("image/png");
    setHistory((prev) => [...prev, dataUrl]);
    setRedoStack([]);
  };

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas || !isDrawing.current || activeRitual) return;

    if (tool === "label") {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pos = getPos(e);
    const last = lastPoint.current || pos;

    ctx.lineCap = "round";

    if (tool === "eraser") {
      // ERASER: bigger, with 2 size modes
      ctx.globalCompositeOperation = "destination-out";

      const base = brushSize; // user slider
      const factor = eraserSize === "small" ? 3 : 5; // small vs large
      ctx.lineWidth = base * factor;
      ctx.strokeStyle = "rgba(0,0,0,1)";
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = brushColor;
      ctx.lineWidth = brushSize;
    }

    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();

    ctx.globalCompositeOperation = "source-over";

    lastPoint.current = pos;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const blank = canvas.toDataURL("image/png");
    setHistory([blank]);
    setRedoStack([]);
  };

  const handleSaveClick = () => {
    if (!onSaveImage) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    onSaveImage(dataUrl);
  };

  // undo / redo
  const handleUndo = () => {
    setHistory((prev) => {
      if (prev.length <= 1) return prev;
      const newHistory = [...prev];
      const last = newHistory.pop() as string;
      setRedoStack((redoPrev) => [...redoPrev, last]);
      const previousUrl = newHistory[newHistory.length - 1];
      restoreFromDataURL(previousUrl);
      return newHistory;
    });
  };

  const handleRedo = () => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const newRedo = [...prev];
      const url = newRedo.pop() as string;
      setHistory((histPrev) => [...histPrev, url]);
      restoreFromDataURL(url);
      return newRedo;
    });
  };

  const runRitual = (type: RitualType) => {
    if (activeRitual) return;

    const canvas = canvasRef.current;
    if (canvas) {
      const snap = canvas.toDataURL("image/png");
      setSnapshot(snap);
    }

    setActiveRitual(type);

    setTimeout(() => {
      clearCanvas();
      setTimeout(() => {
        setActiveRitual(null);
        setSnapshot(null);
      }, 400);
    }, 2000);

    if (onRitual) onRitual(type, mood ?? null);
  };

  const canUndo = history.length > 1 && !activeRitual;
  const canRedo = redoStack.length > 0 && !activeRitual;

  const backgroundClasses =
    background === "dots"
      ? "bg-[radial-gradient(circle,_rgba(148,163,184,0.35)_1px,_transparent_1px)] bg-[length:18px_18px] bg-cream"
      : "bg-cream";

  return (
    <div className="space-y-4 w-full">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Colors */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-textdark/80">Color</span>
          <div className="flex gap-1">
            {[
              "#111827",
              "#dc2626",
              "#f97316",
              "#22c55e",
              "#0ea5e9",
              "#6366f1",
            ].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setBrushColor(c)}
                className={`h-6 w-6 rounded-full border ${
                  brushColor === c
                    ? "ring-2 ring-bluegrey"
                    : "border-beige/70"
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        {/* Tool selector (pen / eraser / label) */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-textdark/80">Tool</span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setTool("pen")}
              className={`px-3 py-1 rounded-full text-xs border transition-smooth ${
                tool === "pen"
                  ? "bg-bluegrey text-white border-bluegrey"
                  : "border-beige/70 text-textdark/80 hover:bg-cream/80"
              }`}
            >
              Pen
            </button>
            <button
              type="button"
              onClick={() => setTool("eraser")}
              className={`px-3 py-1 rounded-full text-xs border transition-smooth ${
                tool === "eraser"
                  ? "bg-slate-700 text-white border-slate-700"
                  : "border-beige/70 text-textdark/80 hover:bg-cream/80"
              }`}
            >
              Eraser
            </button>
            <button
              type="button"
              onClick={() => setTool("label")}
              className={`px-3 py-1 rounded-full text-xs border transition-smooth ${
                tool === "label"
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "border-beige/70 text-textdark/80 hover:bg-cream/80"
              }`}
            >
              Label
            </button>
          </div>

          {/* ERASER SIZE TOGGLE – only visible when eraser is active */}
          {/* {tool === "eraser" && (
            <div className="flex items-center gap-1 ml-2">
              <span className="text-[11px] text-textdark/70">Eraser size</span>
              <button
                type="button"
                onClick={() => setEraserSize("small")}
                className={`px-2 py-1 rounded-full text-[11px] border transition-smooth ${
                  eraserSize === "small"
                    ? "bg-white border-bluegrey text-textdark"
                    : "border-beige/70 text-textdark/70 hover:bg-cream/80"
                }`}
              >
                Small
              </button>
              <button
                type="button"
                onClick={() => setEraserSize("large")}
                className={`px-2 py-1 rounded-full text-[11px] border transition-smooth ${
                  eraserSize === "large"
                    ? "bg-white border-bluegrey text-textdark"
                    : "border-beige/70 text-textdark/70 hover:bg-cream/80"
                }`}
              >
                Big
              </button>
            </div>
          )} */}
        </div>

        {/* Brush size */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-textdark/80">Brush</span>
          <input
            type="range"
            min={2}
            max={20}
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="w-32"
          />
        </div>

        {/* Background selector */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-textdark/80">Background</span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setBackground("blank")}
              className={`px-2 py-1 rounded-full text-[11px] border transition-smooth ${
                background === "blank"
                  ? "bg-white text-textdark border-bluegrey"
                  : "border-beige/70 text-textdark/80 hover:bg-cream/80"
              }`}
            >
              Blank
            </button>
            <button
              type="button"
              onClick={() => setBackground("dots")}
              className={`px-2 py-1 rounded-full text-[11px] border transition-smooth ${
                background === "dots"
                  ? "bg-white text-textdark border-bluegrey"
                  : "border-beige/70 text-textdark/80 hover:bg-cream/80"
              }`}
            >
              Dots
            </button>
            <button
              type="button"
              onClick={() => setBackground("split")}
              className={`px-2 py-1 rounded-full text-[11px] border transition-smooth ${
                background === "split"
                  ? "bg-white text-textdark border-bluegrey"
                  : "border-beige/70 text-textdark/80 hover:bg-cream/80"
              }`}
            >
              Thoughts / Feelings
            </button>
            <button
              type="button"
              onClick={() => setBackground("box")}
              className={`px-2 py-1 rounded-full text-[11px] border transition-smooth ${
                background === "box"
                  ? "bg-white text-textdark border-bluegrey"
                  : "border-beige/70 text-textdark/80 hover:bg-cream/80"
              }`}
            >
              Box breath
            </button>
          </div>
        </div>

        {/* Clear / Undo / Redo / Save */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            className="px-3 py-2 rounded-soft border border-beige/70 text-sm text-textdark/80 hover:bg-cream/80 transition-smooth disabled:opacity-50"
            disabled={!canUndo}
          >
            ↺ Undo
          </button>
          <button
            type="button"
            onClick={handleRedo}
            className="px-3 py-2 rounded-soft border border-beige/70 text-sm text-textdark/80 hover:bg-cream/80 transition-smooth disabled:opacity-50"
            disabled={!canRedo}
          >
            ↻ Redo
          </button>
          {/* <button
            type="button"
            onClick={() => {
              const ok = window.confirm(
                "Clear this doodle? This can’t be undone."
              );
              if (ok) clearCanvas();
            }}
            className="px-3 py-2 rounded-soft border border-beige/70 text-sm text-textdark/80 hover:bg-cream/80 transition-smooth disabled:opacity-50"
            disabled={!!activeRitual}
          >
            Clear page
          </button> */}
          {onSaveImage && (
            <button
              type="button"
              onClick={handleSaveClick}
              className="px-3 py-2 rounded-soft bg-bluegrey text-white text-sm hover:bg-bluegrey/90 transition-smooth disabled:opacity-60"
              disabled={!!activeRitual}
            >
              Save snapshot
            </button>
          )}
        </div>
      </div>

      {/* Ritual buttons */}
      <div className="flex flex-wrap gap-2 text-sm">
        <button
          type="button"
          onClick={() => runRitual("burn")}
          className="px-3 py-2 rounded-soft bg-[#fee2e2] text-[#7f1d1d] hover:bg-[#fecaca] transition-smooth disabled:opacity-60"
          disabled={!!activeRitual}
        >
          Burn it
        </button>
        <button
          type="button"
          onClick={() => runRitual("tear")}
          className="px-3 py-2 rounded-soft bg-[#fef9c3] text-[#78350f] hover:bg-[#fef3c7] transition-smooth disabled:opacity-60"
          disabled={!!activeRitual}
        >
          Tear it up
        </button>
        <button
          type="button"
          onClick={() => runRitual("wash")}
          className="px-3 py-2 rounded-soft bg-[#dbeafe] text-[#1d4ed8] hover:bg-[#bfdbfe] transition-smooth disabled:opacity-60"
          disabled={!!activeRitual}
        >
          Wash it away
        </button>
        <button
          type="button"
          onClick={() => runRitual("destroy")}
          className="px-3 py-2 rounded-soft bg-[#e5e7eb] text-[#111827] hover:bg-[#d1d5db] transition-smooth disabled:opacity-60"
          disabled={!!activeRitual}
        >
          Destroy forever
        </button>
      </div>

      {/* Canvas + background overlays + overlay animations */}
      <div
        className={`relative rounded-soft border border-beige/70 overflow-hidden max-w-full ${backgroundClasses}`}
      >
        {/* Background overlays (behind canvas) */}
        {background === "split" && (
          <div className="pointer-events-none absolute inset-0 flex z-0">
            <div className="w-1/2 h-full bg-pastelPink/10 border-r border-beige/60" />
            <div className="w-1/2 h-full bg-pastelBlue/10" />
          </div>
        )}
        {background === "box" && (
          <div className="pointer-events-none absolute inset-6 rounded-[1.75rem] border-2 border-bluegrey/50 z-0" />
        )}

        <canvas
          ref={canvasRef}
          width={900}
          height={500}
          className={`relative z-10 w-full h-[260px] md:h-[420px] touch-none transition-opacity duration-200 ${
            activeRitual ? "opacity-0" : "opacity-100"
          }`}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />

        <AnimatePresence>
          {activeRitual && snapshot && (
            <motion.div
              key={activeRitual}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="pointer-events-none absolute inset-0"
            >
              {/* BURN */}
              {activeRitual === "burn" && (
                <motion.div
                  className="w-full h-full flex items-center justify-center bg-black"
                  initial={{ scale: 1 }}
                  animate={{ scale: 1.03 }}
                  exit={{ scale: 1 }}
                  transition={{ duration: 1.5 }}
                >
                  <motion.div
                    className="relative w-full h-full"
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 1.8 }}
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at top left, rgba(249,115,22,0.95), transparent 65%)",
                    }}
                  >
                    <img
                      src={snapshot}
                      alt="doodle burn"
                      className="w-full h-full object-contain mix-blend-screen"
                    />
                  </motion.div>
                </motion.div>
              )}

              {/* TEAR */}
              {activeRitual === "tear" && (
                <div className="w-full h-full flex bg-cream relative overflow-hidden">
                  <motion.div
                    className="relative w-1/2 h-full overflow-hidden border-r border-beige/80"
                    initial={{ x: 0, y: 0 }}
                    animate={{ x: -40, y: 25, rotate: -5 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.5 }}
                  >
                    <img
                      src={snapshot}
                      alt="doodle tear left"
                      className="absolute inset-0 w-[200%] h-full object-cover"
                      style={{ left: 0 }}
                    />
                  </motion.div>

                  <motion.div
                    className="relative w-1/2 h-full overflow-hidden"
                    initial={{ x: 0, y: 0 }}
                    animate={{ x: 40, y: -25, rotate: 5 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.5 }}
                  >
                    <img
                      src={snapshot}
                      alt="doodle tear right"
                      className="absolute inset-0 w-[200%] h-full object-cover"
                      style={{ left: "-100%" }}
                    />
                  </motion.div>

                  <motion.div
                    className="absolute top-0 bottom-0 w-[2px] bg-beige/90"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    style={{ left: "33%" }}
                  />
                  <motion.div
                    className="absolute top-0 bottom-0 w-[2px] bg-beige/90"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    style={{ left: "66%" }}
                  />
                  <motion.div
                    className="absolute left-0 right-0 h-[2px] bg-beige/90"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    style={{ top: "33%" }}
                  />
                  <motion.div
                    className="absolute left-0 right-0 h-[2px] bg-beige/90"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    style={{ top: "66%" }}
                  />
                </div>
              )}

              {/* WASH */}
              {activeRitual === "wash" && (
                <motion.div
                  className="relative w-full h-full bg-cream overflow-hidden"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <motion.img
                    src={snapshot}
                    alt="doodle wash"
                    className="w-full h-full object-contain"
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 1.2 }}
                  />
                  <motion.div
                    className="absolute inset-x-0 top-0 h-full bg-gradient-to-b from-[#bfdbfe] via-[#e0f2fe] to-transparent"
                    initial={{ y: "-100%" }}
                    animate={{ y: "0%" }}
                    transition={{ duration: 1.2 }}
                  />
                </motion.div>
              )}

              {/* DESTROY */}
              {activeRitual === "destroy" && (
                <motion.div
                  className="w-full h-full flex items-center justify-center bg-black"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.6 }}
                >
                  <motion.div
                    className="text-white text-sm md:text-base px-4 text-center"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    This page is gone for good. You do not owe it any more
                    space.
                  </motion.div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Tiny session tag */}
      <p className="text-[11px] text-textdark/50">
        Doodle from: {new Date().toLocaleDateString()}
        {mood ? ` · Mood: ${mood}` : ""}
      </p>
    </div>
  );
}
