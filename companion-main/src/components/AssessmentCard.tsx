interface AssessmentQuestion {
  id: number;
  text: string;
}

interface AssessmentCardProps {
  questions: readonly AssessmentQuestion[];
  responses: Record<number, number>;
  onSelect: (questionId: number, value: number) => void;
}

export default function AssessmentCard({
  questions,
  responses,
  onSelect,
}: AssessmentCardProps) {
  const total = questions.length;
  const answered = questions.filter((q) => responses[q.id] !== undefined).length;
  const progress = (answered / total) * 100;
  const scale = [1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="rounded-soft border border-beige/50 bg-white/95 p-6 shadow-subtle md:p-8">
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-textdark/70 mb-2">
          <span>
            Answered {answered} of {total}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-2 bg-beige rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-warm transition-smooth"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* All questions in one scrollable card */}
      <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-1">
        {questions.map((q) => {
          const selected = responses[q.id];

          return (
            <div
              key={q.id}
              className="border-b border-beige/40 pb-4 last:border-b-0"
            >
              <p className="text-sm md:text-base text-textdark mb-3">
                <span className="font-semibold mr-2">{q.id}.</span>
                {q.text}
              </p>

              {/* 7-point agree–disagree scale */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-3">
                  {scale.map((value, idx) => {
                    const isSelected = selected === value;

                    // colors: left 3 = green, middle = grey, right 3 = purple
                    const colorClass =
                      idx <= 2
                        ? "border-green-500 text-green-600"
                        : idx === 3
                        ? "border-gray-400 text-gray-500"
                        : "border-purple-500 text-purple-600";

                    // outer size per index
                    const sizeClass =
                      idx === 0 || idx === 6
                        ? "h-10 w-10"
                        : idx === 1 || idx === 5
                        ? "h-9 w-9"
                        : idx === 2 || idx === 4
                        ? "h-8 w-8"
                        : "h-7 w-7"; // center smallest

                    // inner dot size per index
                    const innerSizeClass =
                      idx === 0 || idx === 6
                        ? "h-5 w-5"
                        : idx === 1 || idx === 5
                        ? "h-4 w-4"
                        : idx === 2 || idx === 4
                        ? "h-3 w-3"
                        : "h-2 w-2";

                    const fillClass = isSelected
                      ? "bg-current"
                      : "bg-transparent";

                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => onSelect(q.id, value)}
                        className={`rounded-full border-2 flex items-center justify-center transition-smooth ${sizeClass} ${colorClass} ${
                          isSelected ? "scale-110 shadow-soft" : "hover:scale-105"
                        }`}
                      >
                        <span
                          className={`rounded-full ${fillClass} ${innerSizeClass}`}
                        />
                      </button>
                    );
                  })}
                </div>
                <div className="flex justify-between text-[11px] text-textdark/60 mt-1">
                  <span>Strongly agree</span>
                  <span>Strongly disagree</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
