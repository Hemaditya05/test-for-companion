import { Brain, Sparkles, Wind, Eye, Anchor, BookOpen, Heart } from "lucide-react";

interface WellnessCardProps {
  id: string;
  title: string;
  category: string;
  type: "CBT" | "DBT" | "Mindfulness" | "Grounding" | "Breathing" ;
  description: string;
  steps: string[];
  duration?: number;               // optional timer
  navigateToJournal?: boolean;     // optional redirect
  onStart: () => void;
}

export default function WellnessCard({
  title,
  category,
  type,
  description,
  steps,
  duration,
  navigateToJournal,
  onStart
}: WellnessCardProps) {

  // Select icon based on category/type
  const iconMap: Record<string, any> = {
    CBT: Brain,
    DBT: Sparkles,
    Mindfulness: Wind,
    Grounding: Anchor,
    Journaling: BookOpen,
    Default: Heart,
  };

  const Icon = iconMap[type] || iconMap[category] || iconMap["Default"];

  // Themed colors
  const theme = {
    CBT: {
      bg: "bg-pastelBlue/30",
      text: "text-bluegrey",
      border: "border-pastelBlue/40"
    },
    DBT: {
      bg: "bg-pastelPink/30",
      text: "text-softbrown",
      border: "border-pastelPink/40"
    },
    Mindfulness: {
      bg: "bg-soft-blue/10",
      text: "text-soft-blue",
      border: "border-soft-blue/40"
    },
    Grounding: {
      bg: "bg-calm-green/20",
      text: "text-calm-green",
      border: "border-calm-green/40"
    },
    Breathing:{
    bg: "bg-blue-200/40",
    text: "text-blue-800",
    border: "border-blue-300"}
  }[type] || {
    bg: "bg-gray-100",
    text: "text-gray-600",
    border: "border-gray-300"
  };

  return (
    <div
      className={`rounded-soft border ${theme.border} bg-white/90 p-6 shadow-subtle transition hover:-translate-y-1 hover:shadow-medium`}
    >
      {/* TOP ICON + BADGE */}
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-soft ${theme.bg} ${theme.text}`}>
          <Icon className="h-6 w-6" />
        </div>

        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-beige/40 text-textdark">
          {category}
        </span>
      </div>

      {/* TITLE + DESCRIPTION */}
      <h3 className="text-xl font-serif font-semibold text-textdark mb-2">
        {title}
      </h3>
      <p className="text-textdark/70 mb-4 text-sm leading-relaxed">
        {description}
      </p>

      {/* STEPS PREVIEW */}
      {steps.length > 0 && (
        <div className="mb-4">
          <p className="text-sm font-medium text-textdark mb-2">Steps:</p>
          <ol className="list-decimal list-inside space-y-1 text-sm text-textdark/70">
            {steps.slice(0, 3).map((step, index) => (
              <li key={index}>{step}</li>
            ))}
            {steps.length > 3 && (
              <li className="text-textdark/50">...and more</li>
            )}
          </ol>
        </div>
      )}

      {/* TIMER BADGE (IF PRESENT) */}
      {duration && duration > 0 && (
        <p className="text-xs text-bluegrey/70 mb-3">
          ⏱ {duration}s session
        </p>
      )}

      {/* BUTTON */}
      <button
        onClick={onStart}
        className="w-full px-4 py-3 rounded-soft bg-bluegrey text-white hover:bg-bluegrey/90 transition-smooth shadow-soft font-medium"
      >
        {navigateToJournal ? "Open Journal" : "Start Activity"}
      </button>
    </div>
  );
}
